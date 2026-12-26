import type { Page } from '@playwright/test';
import { pasangHpTiruan } from './hpTiruan';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { CLOUD, expect, isiFormMasuk, masuk, test, type Akun } from './uji';

// Keadaan yang jarang terjadi tetapi bisa menghilangkan data atau membuat aplikasi tidak bisa dipakai.

async function siapkan(page: Page, akun: Akun) {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);
}

const LAIN = { label: 'Dari laptop', url: 'https://contoh.id/dari-laptop' };

test('link yang masuk dari perangkat lain tidak hilang saat form disimpan', async ({ page, akun }) => {
  await siapkan(page, akun);
  for (const [jalur, koleksi, id] of [
    ['tugas/makalah/ubah', 'tugas', 'makalah'],
    ['matkul/etika/ubah', 'matkul', 'etika'],
  ] as const) {
    await page.goto(`/#/${jalur}`);
    await page.getByLabel('Tambah link').fill('https://contoh.id/dari-hp');
    const asal = SEMESTER[koleksi]![id]!;
    await isiAkun(akun.uid, { [koleksi]: { [id]: { ...asal, link: [...asal.link!, LAIN] } } });
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /^Simpan/ }).click();
    const isi = async () => JSON.stringify(await bacaDokumen(akun.uid, `${koleksi}/${id}`));
    await expect.poll(isi).toContain('dari-hp');
    expect(await isi()).toContain('dari-laptop');
  }
});

test('catatan yang diubah di dua perangkat disimpan kedua versinya', async ({ page, akun }) => {
  await siapkan(page, akun);
  await page.goto('/#/matkul/etika?tab=catatan');
  await page.getByRole('button', { name: 'Ubah catatan' }).click();
  await page.getByRole('textbox', { name: 'Catatan' }).fill('Versi dari HP');
  await isiAkun(akun.uid, { matkul: { etika: { ...SEMESTER.matkul!.etika!, catatan: 'UAS pindah ke R. 210' } } });
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Simpan catatan' }).click();
  await expect(page.getByText('Versi dari HP')).toBeVisible();
  await expect(page.getByText('UAS pindah ke R. 210')).toBeVisible();
});

test('link dari menu Bagikan tidak membuang isian yang sedang diketik', async ({ page, akun, isMobile }) => {
  test.skip(!isMobile, 'Menu Bagikan hanya ada di HP.');
  const hp = await pasangHpTiruan(page);
  await siapkan(page, akun);
  await page.goto('/#/tugas/baru');
  await page.getByLabel('Judul').fill('Tugas setengah jadi');
  await hp.kirim('shareReceived', { title: '', texts: ['https://contoh.id/dibagikan'] });
  await expect(page.getByText('Link disimpan ke Kotak Masuk.')).toBeVisible();
  await expect(page.getByLabel('Judul')).toHaveValue('Tugas setengah jadi');
  await hp.kirim('localNotificationActionPerformed', { notification: { id: 1, extra: { tujuan: '#/tugas/regresi' } } });
  await expect(page.getByRole('button', { name: 'Buka tugasnya' })).toBeVisible();
  await expect(page.getByLabel('Judul')).toHaveValue('Tugas setengah jadi');
});

test('deadline yang belum lengkap tidak hilang diam-diam', async ({ page, akun }) => {
  await siapkan(page, akun);
  await page.goto('/#/tugas/baru');
  await page.getByLabel('Judul').fill('Kuis');
  await page.getByLabel('Jam').fill('10:00');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByText('Pilih tanggalnya juga, atau kosongkan jamnya.')).toBeVisible();
  await page.getByLabel('Jam').fill('');
  await page.getByLabel('Deadline').pressSequentially('12');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByText('Tanggal atau jamnya belum lengkap.')).toBeVisible();
});

test('link tetap di Kotak Masuk kalau dibuang dari tugas barunya', async ({ page, akun }) => {
  await siapkan(page, akun);
  await page.goto('/#/tugas/baru?dari=form');
  await page.getByLabel('Judul').fill('Tanpa link');
  await page.getByRole('button', { name: /^Buang link/ }).click();
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(page.getByText('Tugas tersimpan.')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/form')).not.toBeNull();
});

test('matkul tetap terhapus walaupun salah satu tugasnya sudah dihapus di perangkat lain', async ({ page, context, akun }) => {
  await siapkan(page, akun);
  await page.goto('/#/hari-ini');
  await page.getByRole('link', { name: /Etika Bisnis/ }).first().click();
  await page.getByRole('link', { name: 'Ubah matkul' }).click();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Hapus matkul' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus matkul' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mata Kuliah' })).toBeVisible();
  await fetch(
    `http://127.0.0.1:${process.env.VITE_PORT_FIRESTORE ?? '8080'}/v1/projects/demo-caridut/databases/(default)/documents/users/${akun.uid}/tugas/esai`,
    { method: 'DELETE', headers: { Authorization: 'Bearer owner' } },
  );
  await context.setOffline(false);
  await expect.poll(() => bacaDokumen(akun.uid, 'matkul/etika'), { timeout: 10_000 }).toBeNull();
  await expect.poll(async () => JSON.stringify(await bacaDokumen(akun.uid, 'tugas/makalah'))).toContain('"matkulId":{"nullValue"');
  expect(await bacaDokumen(akun.uid, 'tugas/esai')).toBeNull();

  await page.goBack();
  await expect(page.getByText('Matkul tidak ditemukan')).toHaveCount(0);
});

test('link di catatan memakai aturan yang sama dengan link lain', async ({ page, akun }) => {
  await siapkan(page, akun);
  const catatan = '[Materi](drive.google.com/abc) dan [surat](mailto:a@b.id) dan [jahat](javascript:alert(1))';
  await isiAkun(akun.uid, { tugas: { makalah: { ...SEMESTER.tugas!.makalah!, catatan } } });
  await page.goto('/#/tugas/makalah');
  await expect(page.getByRole('link', { name: 'Materi' })).toHaveAttribute('href', 'https://drive.google.com/abc');
  await expect(page.getByText(/surat dan jahat/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'surat' })).toHaveCount(0);
});

test('nama panjang tidak pernah melebarkan halaman, dan menu selalu terlihat', async ({ page, akun, isMobile }) => {
  test.skip(!isMobile, 'Ukuran HP saja.');
  await page.setViewportSize({ width: 360, height: 740 });
  const nama = 'Perencanaan-Pembangunan-Wilayah-dan-Kota-Berkelanjutan-Lanjutan-Semester-Genap';
  await siapkan(page, akun);
  await isiAkun(akun.uid, { matkul: { etika: { ...SEMESTER.matkul!.etika!, nama } } });
  for (const jalur of ['hari-ini', 'jadwal', 'jadwal?tab=kalender&tanggal=2026-12-26', 'tugas', 'tugas/makalah', 'tugas/makalah/ubah', 'matkul', 'matkul/etika', 'matkul/etika?tab=jadwal', 'matkul/etika/ubah', 'hari-ini?tab=pantauan', 'harian', 'harian?tab=kandang', 'harian/baru', 'harian/atur', 'kotak-masuk', 'cari?q=perencanaan', 'pengaturan']) {
    await page.goto(`/#/${jalur}`);
    await page.waitForTimeout(150);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), jalur).toBe(360);
    const menu = (await page.getByRole('navigation', { name: 'Utama' }).boundingBox())!;
    expect(Math.round(menu.y + menu.height), jalur).toBe(740);
  }
});

test('kalau data ditolak aturan akses, sebabnya disebut dan masih bisa keluar', async ({ page, akun }) => {
  // Aplikasi dibuat meminta data milik orang lain, jadi aturan akses yang sebenarnya menolaknya.
  await page.route(CLOUD, (rute) => {
    const isi = rute.request().postData();
    return isi?.includes(akun.uid) ? rute.continue({ postData: isi.replaceAll(akun.uid, 'orang-lain') }) : rute.continue();
  });
  await page.goto('/');
  await isiFormMasuk(page, akun);
  await expect(page.getByRole('heading', { name: 'Datamu belum bisa dibuka' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('aturan aksesnya belum dipasang');
  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(page.getByLabel('Email')).toBeVisible();
});
