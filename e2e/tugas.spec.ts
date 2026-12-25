import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { CLOUD, expect, masuk, test, type Akun } from './uji';

async function bukaTugas(page: Page, akun: Akun, isi = SEMESTER) {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, isi);
  await masuk(page, akun);
  await page.goto('/#/tugas');
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas' })).toBeVisible();
}

const tab = (page: Page, nama: string | RegExp) => page.getByRole('tab', { name: nama });
const baris = (page: Page, judul: string) => page.getByRole('listitem').filter({ hasText: judul });
const bagian = (page: Page, judul: string) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: judul, exact: true }) });

test('buat tugas tanpa deadline, hanya judul yang wajib', async ({ page, akun }) => {
  await bukaTugas(page, akun, {});
  await expect(page.getByText('Belum ada tugas.')).toBeVisible();

  await page.getByRole('link', { name: 'Tugas', exact: true }).last().click();
  await expect(page.getByLabel('Judul')).toBeFocused();
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByRole('alert')).toContainText('Isi judulnya dulu');

  await page.getByLabel('Judul').fill('  Baca bab 2  ');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Simpan tugas' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Tugas', exact: true })).toBeVisible();
  await expect(bagian(page, 'Tanpa deadline').getByRole('listitem')).toContainText('Baca bab 2');
  await page.getByRole('button', { name: 'Lihat' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Baca bab 2' })).toBeVisible();
  await expect(page.getByText('Tanpa deadline')).toBeVisible();
});

test('buat tugas dengan matkul, deadline, dan link', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await page.goto('/#/tugas/baru?matkul=etika');
  await expect(page.getByRole('radio', { name: 'Etika Bisnis', exact: true })).toBeChecked();

  await page.getByLabel('Judul').fill('Presentasi kasus');
  await page.getByLabel('Deadline').fill('2026-12-26');
  await expect(page.getByLabel('Jam')).toHaveValue('23:59');
  await page.getByLabel('Jam').fill('09:30');
  // Tanggal yang sedang diketik ulang sempat kosong. Jam yang sudah dipilih tidak boleh ikut hilang.
  await page.getByLabel('Deadline').fill('');
  await page.getByLabel('Deadline').fill('2026-12-28');
  await expect(page.getByText('Senin, 28 Desember 2026, 09.30')).toBeVisible();

  // Link yang ditempel tanpa menekan "Tambah": yang salah menahan form, yang benar ikut tersimpan.
  await page.getByLabel('Tambah link').fill('bukan link');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByRole('alert')).toContainText('belum berupa link');
  await page.getByLabel('Tambah link').fill('https://drive.google.com/kasus');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();

  const baru = bagian(page, '7 hari ke depan').getByRole('listitem').filter({ hasText: 'Presentasi kasus' });
  await expect(baru).toContainText('Etika Bisnis');
  await expect(baru).toContainText('Senin09.30');
  await baru.getByRole('link').click();
  await expect(page.getByRole('link', { name: 'Google Drive' })).toHaveAttribute('href', 'https://drive.google.com/kasus');
});

test('mengubah tugas tidak menimpa perubahan dari perangkat lain', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await baris(page, 'Makalah Etika Bisnis').getByRole('link').click();
  await page.getByRole('link', { name: 'Ubah tugas' }).click();
  await page.getByLabel('Judul').fill('Makalah final');

  // Selagi form terbuka, statusnya diganti dan satu link ditambah dari perangkat lain.
  const makalah = SEMESTER.tugas!.makalah!;
  const link = [...makalah.link!, { label: 'Contoh', url: 'https://contoh.id/makalah' }];
  await isiAkun(akun.uid, {
    tugas: { makalah: { ...makalah, status: 'dikumpulkan', link } },
    matkul: { etika: { ...SEMESTER.matkul!.etika!, nama: 'Etika Bisnis B' } },
  });
  await expect(page.getByRole('radio', { name: 'Etika Bisnis B' })).toBeChecked();
  await expect(page.getByLabel('Judul')).toHaveValue('Makalah final');

  await page.getByLabel('Deadline').fill('');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Makalah final' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Dikumpulkan' })).toBeChecked();
  await expect(page.getByRole('link', { name: 'Contoh' })).toBeVisible();
  await expect(page.getByText('Tanpa deadline')).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas', exact: true })).toBeVisible();
});

test('form yang dibuka langsung tetap berakhir di rincian', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await page.goto('/#/tugas/regresi/ubah');
  await page.getByLabel('Catatan').fill('Pakai **SPSS**');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Laporan praktikum regresi' })).toBeVisible();
  await expect(page.getByText('SPSS')).toHaveCSS('font-weight', '700');
});

test('tugas yang dihapus di tempat lain selagi formnya terbuka tetap bisa disimpan', async ({ page, context, akun }) => {
  await bukaTugas(page, akun);
  await page.goto('/#/tugas/pitch/ubah');
  await page.getByLabel('Judul').fill('Pitch deck final');

  const lain = await context.newPage();
  await lain.goto('/#/tugas');
  await baris(lain, 'Pitch deck kelompok 4').getByRole('link').click();
  await lain.getByRole('button', { name: 'Hapus tugas' }).click();
  await expect.poll(() => bacaDokumen(akun.uid, 'tugas/pitch')).toBeNull();

  await expect(page.getByLabel('Judul')).toHaveValue('Pitch deck final');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pitch deck final' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Dikerjakan' })).toBeChecked();
  await expect(page.getByRole('link', { name: 'Canva' })).toBeVisible();
});

test('status diganti dengan satu ketukan dari daftar, dan bisa diurungkan', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await expect(tab(page, /Aktif/)).toHaveText('Aktif6');
  await baris(page, 'Laporan praktikum regresi').getByRole('button').click();
  await expect(baris(page, 'Laporan praktikum regresi').getByRole('button')).toHaveAccessibleName(/: dikerjakan/);

  await baris(page, 'Makalah Etika Bisnis').getByRole('button').click();
  await expect(baris(page, 'Makalah Etika Bisnis')).toHaveCount(0);
  await expect(tab(page, /Aktif/)).toHaveText('Aktif5');
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(baris(page, 'Makalah Etika Bisnis').getByRole('button')).toHaveAccessibleName(/: dikerjakan/);

  await baris(page, 'Makalah Etika Bisnis').getByRole('link').click();
  await page.getByText('Dikumpulkan', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Dikumpulkan' })).toBeChecked();
  await expect.poll(() => bacaDokumen(akun.uid, 'tugas/makalah')).toMatchObject({ status: { stringValue: 'dikumpulkan' } });
});

test('saringan dan urutan daftar, tetap sama setelah pindah halaman', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Terlambat',
    'Besok',
    '7 hari ke depan',
    'Nanti',
    'Tanpa deadline',
  ]);
  await expect(baris(page, 'Resume jurnal inovasi')).toContainText('Telat 2 hari');

  const saring = page.getByRole('group', { name: 'Saring menurut matkul' });
  await expect(saring.getByRole('button', { name: 'Hukum Dagang' })).toHaveCount(0);
  await saring.getByRole('button', { name: 'Statistika II' }).click();
  await expect(page.getByRole('listitem').filter({ has: page.getByRole('button') })).toHaveCount(1);
  await tab(page, 'Dikerjakan').click();
  await expect(page.getByText('Tidak ada tugas Statistika II yang sedang dikerjakan.')).toBeVisible();
  await tab(page, 'Dikumpulkan').click();
  await expect(baris(page, 'Kuis bab 3')).toBeVisible();

  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Kotak Masuk' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Kotak Masuk' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Tugas' }).click();
  await expect(tab(page, 'Dikumpulkan')).toHaveAttribute('aria-selected', 'true');
  await expect(saring.getByRole('button', { name: 'Statistika II' })).toHaveAttribute('aria-pressed', 'true');
  await expect(baris(page, 'Kuis bab 3')).toBeVisible();
  await expect(baris(page, 'Esai refleksi')).toHaveCount(0);
});

test('hapus dari rincian, lalu urungkan', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await baris(page, 'Pitch deck kelompok 4').getByRole('link').click();
  await page.getByRole('button', { name: 'Hapus tugas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas', exact: true })).toBeVisible();
  await expect(baris(page, 'Pitch deck kelompok 4')).toHaveCount(0);

  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas tidak ditemukan' })).toBeVisible();
  await page.getByRole('link', { name: 'Lihat semua tugas' }).click();

  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(baris(page, 'Pitch deck kelompok 4')).toContainText('1 link');
  await expect(baris(page, 'Pitch deck kelompok 4').getByRole('button')).toHaveAccessibleName(/: dikerjakan/);
});

test('menambah satu link dari rincian', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await baris(page, 'Laporan praktikum regresi').getByRole('link').click();
  const pembuka = page.getByRole('button', { name: 'Tambah link' });
  await pembuka.click();
  const dialog = page.getByRole('dialog', { name: 'Tambah link' });
  await expect(dialog.getByLabel('Link', { exact: true })).toBeFocused();
  await dialog.getByLabel('Link', { exact: true }).fill('javascript:alert(1)');
  await dialog.getByRole('button', { name: 'Simpan link' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Hanya link http dan https');

  await dialog.getByLabel('Link', { exact: true }).fill('classroom.google.com/c/1');
  await dialog.getByLabel('Nama').fill('Soal');
  await dialog.getByRole('button', { name: 'Simpan link' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Soal' })).toHaveAttribute('href', 'https://classroom.google.com/c/1');
  await expect(pembuka).toBeFocused();
});

test('link di Kotak Masuk menjadi tugas dan hilang dari Kotak Masuk', async ({ page, akun }) => {
  await bukaTugas(page, akun);
  await page.goto('/#/kotak-masuk');
  await expect(page.getByText('forms.gle')).toBeVisible();
  await page.goto('/#/tugas/baru?dari=form');
  await expect(page.getByLabel('Nama link forms.gle')).toHaveValue('Google Form');
  await page.getByLabel('Judul').fill('Isi survei');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Kotak Masuk' })).toBeVisible();
  await expect(page.getByText('forms.gle')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lihat' }).click();
  await expect(page.getByRole('link', { name: 'Google Form' })).toHaveAttribute('href', 'https://forms.gle/k3aBcD');

  const id = page.url().split('/').at(-1)!;
  await expect.poll(() => bacaDokumen(akun.uid, 'kotakMasuk/form')).toBeNull();
  expect(JSON.stringify(await bacaDokumen(akun.uid, `tugas/${id}`))).toContain('https://forms.gle/k3aBcD');

  await page.goto('/#/tugas/baru?dari=form');
  await expect(page.getByLabel('Judul')).toBeVisible();
  await expect(page.getByLabel(/^Nama link/)).toHaveCount(0);
});

test('tugas yang dibuat offline bertahan setelah aplikasi dibuka ulang', async ({ page, context, akun }) => {
  await bukaTugas(page, akun);
  await expect(baris(page, 'Resume jurnal inovasi')).toBeVisible();
  await context.setOffline(true);
  await page.goto('/#/tugas/baru?matkul=statistika');
  await page.getByLabel('Judul').fill('Latihan ANOVA');
  await page.getByLabel('Deadline').fill('2026-12-25');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(bagian(page, 'Hari ini')).toContainText('Latihan ANOVA');

  // File aplikasinya ada di perangkat, tetapi cloud tetap terputus.
  await context.route(CLOUD, (rute) => rute.abort());
  await page.close();
  await context.setOffline(false);
  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/#/tugas');
  await expect(bagian(dibukaLagi, 'Hari ini')).toContainText('Latihan ANOVA');
  await expect(bagian(dibukaLagi, 'Hari ini')).toContainText('Hari ini23.59');
});

test('di layar 360 px keempat tab muat dan tidak ada yang melewati tepi', async ({ page, akun }, info) => {
  test.skip(info.project.name !== 'hp');
  await page.setViewportSize({ width: 360, height: 740 });
  await bukaTugas(page, akun);
  const terakhir = (await tab(page, 'Dikumpulkan').boundingBox())!;
  expect(terakhir.x + terakhir.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await page.goto('/#/tugas/baru?dari=drive');
  const namaLink = (await page.getByLabel(/^Nama link/).boundingBox())!;
  expect(namaLink.x + namaLink.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
