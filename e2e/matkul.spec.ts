import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER, type IsiAkun } from './isi';
import { CLOUD, expect, masuk, test, type Akun } from './uji';

const judul = (page: Page, nama: string) => page.getByRole('heading', { level: 1, name: nama, exact: true });
const map = (page: Page) => page.getByRole('main').getByRole('listitem').getByRole('link');
const simpan = (page: Page) => page.getByRole('button', { name: 'Simpan matkul' }).click();

async function buka(page: Page, akun: Akun, hash: string, isi: IsiAkun = SEMESTER) {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, isi);
  await masuk(page, akun);
  await page.goto(`/#${hash}`);
}

test('daftar: kelas terdekat dulu, jumlah tugas, dan semester', async ({ page, akun }) => {
  await buka(page, akun, '/matkul');
  await expect(map(page)).toHaveText([
    /Hari ini 13\.00.*Statistika II.*1 tugas/,
    /Hari ini 16\.00.*Kewirausahaan.*2 tugas/,
    /Sen 07\.30.*Pengantar Akuntansi Manajemen Lanjutan.*1 tugas/,
    /Rab 10\.00.*Bahasa Inggris Bisnis.*Tidak ada tugas/,
    /Jum 08\.00.*Etika Bisnis.*1 tugas/,
    /Tanpa jadwal.*Hukum Dagang.*Tidak ada tugas/,
  ]);
  await expect(page.getByRole('banner')).toContainText('Semester 5');

  await isiAkun(akun.uid, { matkul: { lama: { nama: 'Makroekonomi', semester: 'Semester 4' } } });
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Semester 5', 'Semester 4']);

  // Di samping kuping, yang terlihat adalah map sebelumnya. Mengetuknya harus membuka map itu.
  const kewirausahaan = (await map(page).filter({ hasText: 'Kewirausahaan' }).boundingBox())!;
  await page.mouse.click(kewirausahaan.x + 20, kewirausahaan.y - 12);
  await expect(judul(page, 'Statistika II')).toBeVisible();
});

test('tambah: hanya nama yang wajib, dan tombol kembali tidak membuka form lagi', async ({ page, akun }) => {
  await masuk(page, akun);
  await page.goto('/#/matkul');
  await expect(page.getByText('Belum ada matkul')).toBeVisible();

  await page.getByRole('link', { name: 'Matkul', exact: true }).click();
  await simpan(page);
  await expect(page.getByRole('alert')).toHaveText('Tulis dulu nama matkulnya.');
  await expect(page.getByLabel('Nama')).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Jambu' })).toBeChecked();

  await page.getByLabel('Nama').fill('  Etika Bisnis ');
  await page.getByLabel('Semester').fill('Semester 3');
  await simpan(page);
  await expect(judul(page, 'Etika Bisnis')).toBeVisible();
  const id = new URL(page.url()).hash.split('/')[2];
  await expect.poll(() => bacaDokumen(akun.uid, `matkul/${id}`)).toMatchObject({ nama: { stringValue: 'Etika Bisnis' } });

  await page.goBack();
  await expect(judul(page, 'Mata Kuliah')).toBeVisible();
  await expect(map(page)).toHaveText([/Tanpa jadwal.*Etika Bisnis/]);

  await page.getByRole('link', { name: 'Matkul', exact: true }).click();
  await expect(page.getByLabel('Semester')).toHaveValue('Semester 3');
  await expect(page.getByRole('radio', { name: 'Pepaya' })).toBeChecked();
  await page.getByRole('radio', { name: 'Pepaya' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Nangka' })).toBeChecked();
});

test('ubah: jadwal diperiksa, beberapa jadwal tersimpan, lalu kembali cukup sekali', async ({ page, akun }) => {
  await buka(page, akun, '/matkul');
  await map(page).filter({ hasText: 'Statistika II' }).click();
  await page.getByRole('link', { name: 'Ubah matkul' }).click();

  await page.getByRole('button', { name: 'Tambah jadwal' }).click();
  const baru = page.getByRole('group', { name: 'Jadwal 3' });
  await baru.getByLabel('Hari').selectOption('Rabu');
  await simpan(page);
  await expect(baru.getByRole('alert')).toContainText('Isi jam mulai dan jam selesai');
  await expect(baru.getByLabel('Mulai')).toBeFocused();
  await baru.getByLabel('Mulai').fill('10:00');
  await baru.getByLabel('Selesai').fill('09:40');
  await expect(baru.getByRole('alert')).toHaveText('Jam selesai harus setelah jam mulai.');
  await baru.getByLabel('Selesai').fill('11:40');
  await expect(baru.getByRole('alert')).toHaveCount(0);
  await baru.getByLabel('Ruang').fill('R. 512');
  await page.getByRole('button', { name: 'Buang jadwal 1' }).click();
  await page.getByLabel('Nama', { exact: true }).fill('Statistika Lanjut');
  await simpan(page);

  await expect(judul(page, 'Statistika Lanjut')).toBeVisible();
  await page.getByRole('tab', { name: 'Jadwal dan link' }).click();
  await expect(page.getByRole('tabpanel').getByRole('listitem')).toHaveText([
    /Rabu.*10\.00–11\.40.*R\. 512/,
    /Jumat.*13\.00–15\.30.*Lab Komputer 2/,
  ]);
  await page.goBack();
  await expect(judul(page, 'Mata Kuliah')).toBeVisible();
});

test('hapus: bertanya dulu, dan tugasnya tetap ada tanpa matkul', async ({ page, akun }) => {
  await buka(page, akun, '/matkul');
  await map(page).filter({ hasText: 'Etika Bisnis' }).click();
  await page.getByRole('link', { name: 'Ubah matkul' }).click();
  await page.getByRole('button', { name: 'Hapus matkul' }).click();
  const dialog = page.getByRole('dialog', { name: 'Hapus Etika Bisnis?' });
  await expect(dialog).toContainText('2 tugasnya tetap tersimpan');
  await dialog.getByRole('button', { name: 'Batal' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(judul(page, 'Ubah matkul')).toBeVisible();

  await page.getByRole('button', { name: 'Hapus matkul' }).click();
  await dialog.getByRole('button', { name: 'Hapus matkul' }).click();
  await expect(judul(page, 'Mata Kuliah')).toBeVisible();
  await expect(map(page)).toHaveCount(5);
  await expect(map(page).filter({ hasText: 'Etika' })).toHaveCount(0);
  await expect.poll(() => bacaDokumen(akun.uid, 'matkul/etika')).toBeNull();
  for (const id of ['makalah', 'esai']) {
    expect(await bacaDokumen(akun.uid, `tugas/${id}`)).toMatchObject({ matkulId: { nullValue: null } });
  }
});

test('rincian: tugas, tab di alamat, dan matkul yang tidak ada', async ({ page, akun }) => {
  await buka(page, akun, '/matkul/etika');
  await expect(page.getByText('Ratna Wulandari, M.M. · Semester 5')).toBeVisible();
  await expect(page.getByRole('tabpanel').getByRole('listitem')).toHaveText([/Makalah Etika Bisnis/, /Esai refleksi/]);
  await expect(page.getByRole('heading', { name: 'Sudah dikumpulkan' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tugas', exact: true }).last()).toHaveAttribute('href', '#/tugas/baru?matkul=etika');

  const riwayat = await page.evaluate(() => history.length);
  await page.getByRole('tab', { name: /^Tugas/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Jadwal dan link' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Catatan' })).toBeFocused();
  await expect(page).toHaveURL(/tab=catatan/);
  expect(await page.evaluate(() => history.length)).toBe(riwayat);
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Catatan' })).toHaveAttribute('aria-selected', 'true');

  await page.goto('/#/matkul/tidak-ada');
  await expect(judul(page, 'Matkul tidak ditemukan')).toBeVisible();
  await page.getByRole('link', { name: 'Lihat semua matkul' }).click();
  await expect(judul(page, 'Mata Kuliah')).toBeVisible();
});

test('link: tambah cepat dari rincian, dan yang lupa ditambahkan di form tetap tersimpan', async ({ page, akun }) => {
  await buka(page, akun, '/matkul/hukum?tab=jadwal');
  await page.getByRole('button', { name: 'Tambah link' }).click();
  const dialog = page.getByRole('dialog', { name: 'Tambah link' });
  await expect(dialog.getByLabel('Link', { exact: true })).toBeFocused();
  await dialog.getByLabel('Link', { exact: true }).fill('javascript:alert(1)');
  await dialog.getByRole('button', { name: 'Simpan link' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Hanya link http dan https yang bisa disimpan.');
  await dialog.getByLabel('Link', { exact: true }).fill('drive.google.com/slide');
  await dialog.getByLabel('Nama').fill('Slide minggu 3');
  await dialog.getByRole('button', { name: 'Simpan link' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tambah link' })).toBeFocused();
  const tautan = page.getByRole('tabpanel').getByRole('link', { name: 'Slide minggu 3' });
  await expect(tautan).toHaveAttribute('href', 'https://drive.google.com/slide');
  await expect(tautan).toHaveAttribute('target', '_blank');

  await page.goto('/#/matkul/hukum/ubah');
  await page.getByLabel('Tambah link').fill('bukan link');
  await simpan(page);
  await expect(page.getByRole('alert')).toContainText('Ini belum berupa link');
  await page.getByLabel('Tambah link').fill('https://classroom.google.com/c/1');
  await simpan(page);
  await expect(judul(page, 'Hukum Dagang')).toBeVisible();
  await page.getByRole('tab', { name: 'Jadwal dan link' }).click();
  await expect(page.getByRole('tabpanel').getByRole('listitem')).toHaveText([/Slide minggu 3/, /Google Classroom/]);
});

test('catatan: Markdown ditampilkan, HTML tidak pernah dijalankan', async ({ page, akun }) => {
  await buka(page, akun, '/matkul/hukum?tab=catatan');
  await page.getByRole('button', { name: 'Tulis catatan' }).click();
  await page
    .getByRole('textbox', { name: 'Catatan' })
    .fill('UTS **30%**\n\n<img src="x" onerror="window.kena = true"><script>window.kena = true</script>');

  // Ketikan bertahan saat melihat tab lain dan saat ada data baru dari perangkat lain.
  await page.getByRole('tab', { name: /^Tugas/ }).click();
  await isiAkun(akun.uid, { matkul: { hukum: { ...SEMESTER.matkul!.hukum, dosen: 'Rini Astuti' } } });
  await expect(page.getByText('Rini Astuti')).toBeVisible();
  await page.getByRole('tab', { name: 'Catatan' }).click();
  await page.getByRole('button', { name: 'Simpan catatan' }).click();

  const panel = page.getByRole('tabpanel');
  await expect(panel.locator('strong')).toHaveText('30%');
  await expect(panel).toContainText('<img src="x" onerror="window.kena = true">');
  await expect(panel.locator('img, script')).toHaveCount(0);
  expect(await page.evaluate(() => 'kena' in window)).toBe(false);

  await page.getByRole('button', { name: 'Ubah catatan' }).click();
  await page.getByRole('textbox', { name: 'Catatan' }).fill('batal');
  await page.getByRole('button', { name: 'Batal' }).click();
  await expect(panel.locator('strong')).toHaveText('30%');
  expect(await bacaDokumen(akun.uid, 'matkul/hukum')).toMatchObject({ dosen: { stringValue: 'Rini Astuti' } });
});

test('form yang terbuka tidak kehilangan ketikan dan tidak menimpa perubahan dari perangkat lain', async ({ page, akun }) => {
  await buka(page, akun, '/matkul/hukum/ubah');
  await page.getByLabel('Nama', { exact: true }).fill('Hukum Dagang dan Bisnis');
  await isiAkun(akun.uid, {
    matkul: { hukum: { ...SEMESTER.matkul!.hukum, warna: 'melon', catatan: 'Ditulis dari laptop' } },
  });
  await page.waitForTimeout(500);
  await expect(page.getByLabel('Nama', { exact: true })).toHaveValue('Hukum Dagang dan Bisnis');
  await simpan(page);
  await expect(judul(page, 'Hukum Dagang dan Bisnis')).toBeVisible();
  await expect.poll(() => bacaDokumen(akun.uid, 'matkul/hukum')).toMatchObject({
    nama: { stringValue: 'Hukum Dagang dan Bisnis' },
    warna: { stringValue: 'melon' },
    catatan: { stringValue: 'Ditulis dari laptop' },
  });
});

test('matkul yang dihapus dari perangkat lain: ketikan yang belum disimpan tetap ada dan bisa disimpan', async ({
  page,
  browser,
  akun,
}) => {
  await buka(page, akun, '/matkul/hukum?tab=catatan');
  await page.getByRole('button', { name: 'Tulis catatan' }).click();
  await page.getByRole('textbox', { name: 'Catatan' }).fill('Belum disimpan');

  const laptop = await (await browser.newContext()).newPage();
  await masuk(laptop, akun);
  await laptop.goto('/#/matkul/hukum/ubah');
  await laptop.getByRole('button', { name: 'Hapus matkul' }).click();
  await laptop.getByRole('dialog').getByRole('button', { name: 'Hapus matkul' }).click();
  await expect.poll(() => bacaDokumen(akun.uid, 'matkul/hukum')).toBeNull();
  await page.waitForTimeout(500);

  await expect(page.getByRole('textbox', { name: 'Catatan' })).toHaveValue('Belum disimpan');
  await page.getByRole('button', { name: 'Simpan catatan' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Belum disimpan');
  await expect.poll(() => bacaDokumen(akun.uid, 'matkul/hukum')).toMatchObject({
    nama: { stringValue: 'Hukum Dagang' },
    catatan: { stringValue: 'Belum disimpan' },
  });
});

test('diubah offline: bertahan setelah dibuka ulang, lalu bergabung dengan perubahan perangkat lain', async ({
  page,
  context,
  browser,
  akun,
}) => {
  await buka(page, akun, '/matkul/etika?tab=jadwal');
  const laptop = await (await browser.newContext()).newPage();
  await masuk(laptop, akun);
  await laptop.goto('/#/matkul/etika?tab=catatan');

  await context.setOffline(true);
  await page.getByRole('button', { name: 'Tambah link' }).click();
  await page.getByRole('dialog').getByLabel('Link', { exact: true }).fill('https://zoom.us/j/1');
  await page.getByRole('button', { name: 'Simpan link' }).click();
  await page.getByRole('link', { name: 'Ubah matkul' }).click();
  await page.getByLabel('Dosen').fill('Bu Ratna');
  await simpan(page);
  await expect(page.getByText('Bu Ratna · Semester 5')).toBeVisible();

  // Aplikasi ditutup dan dibuka lagi. File aplikasinya ada di perangkat, tetapi cloud tetap terputus.
  await context.route(CLOUD, (rute) => rute.abort());
  await page.close();
  await context.setOffline(false);
  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/#/matkul/etika?tab=jadwal');
  await expect(dibukaLagi.getByText('Bu Ratna · Semester 5')).toBeVisible();
  await expect(dibukaLagi.getByRole('tabpanel').getByRole('link', { name: 'Zoom' })).toBeVisible();

  await laptop.getByRole('button', { name: 'Ubah catatan' }).click();
  await laptop.getByRole('textbox', { name: 'Catatan' }).fill('Ditulis dari laptop');
  await laptop.getByRole('button', { name: 'Simpan catatan' }).click();
  await expect.poll(async () => (await bacaDokumen(akun.uid, 'matkul/etika'))?.catatan).toEqual({ stringValue: 'Ditulis dari laptop' });

  await context.setOffline(true);
  await context.unroute(CLOUD);
  await context.setOffline(false);
  await expect(laptop.getByText('Bu Ratna · Semester 5')).toBeVisible({ timeout: 15_000 });
  await expect(laptop.getByText('Ditulis dari laptop')).toBeVisible();
  await laptop.getByRole('tab', { name: 'Jadwal dan link' }).click();
  await expect(laptop.getByRole('tabpanel').getByRole('link')).toHaveText([/Google Classroom/, /Zoom/]);
});
