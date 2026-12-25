import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { expect, masuk, test } from './uji';

const bagian = (page: Page, judul: string) =>
  page.getByRole('main').locator('section', { has: page.getByRole('heading', { level: 2, name: judul }) });
const kuliah = (page: Page) => bagian(page, 'Kuliah').getByRole('listitem');
const perluDikerjakan = (page: Page) => bagian(page, 'Perlu dikerjakan').getByRole('listitem');

test('satu hari: kuliah, tugas mendesak, dan isi Kotak Masuk', async ({ page, akun }) => {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);

  await expect(page.getByRole('heading', { level: 1, name: 'Jumat' })).toBeVisible();
  await expect(page.getByText('25 Desember 2026')).toBeVisible();

  await expect(kuliah(page)).toHaveText([
    /08\.00.*09\.40.*Etika Bisnis.*Selesai.*R\. 304.*Ratna Wulandari/,
    /13\.00.*15\.30.*Statistika II.*Lab Komputer 2.*Sedang berlangsung sampai 15\.30/,
    /16\.00.*17\.40.*Kewirausahaan.*Aula Barat/,
  ]);
  await expect(perluDikerjakan(page)).toContainText([
    'Resume jurnal inovasi',
    'Makalah Etika Bisnis',
    'Laporan praktikum regresi',
    'Pitch deck kelompok 4',
  ]);
  await expect(perluDikerjakan(page)).toHaveCount(4);
  await expect(perluDikerjakan(page).first()).toContainText('Telat 2 hari');

  await expect(kuliah(page).nth(1).getByRole('link')).toHaveAttribute('href', '#/matkul/statistika');
  await page.getByRole('link', { name: '3 link di Kotak Masuk belum dirapikan' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Kotak Masuk' })).toBeVisible();
});

test('status diganti dari sini dan bisa diurungkan', async ({ page, akun }) => {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);
  const status = async () => (await bacaDokumen(akun.uid, 'tugas/makalah'))?.status;

  await page.getByRole('button', { name: 'Laporan praktikum regresi: belum. Tandai dikerjakan' }).click();
  await expect(page.getByRole('button', { name: 'Laporan praktikum regresi: dikerjakan' })).toBeVisible();

  await page.getByRole('button', { name: 'Makalah Etika Bisnis: dikerjakan. Tandai dikumpulkan' }).click();
  await expect(perluDikerjakan(page)).toHaveCount(3);
  await expect.poll(status).toEqual({ stringValue: 'dikumpulkan' });

  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(perluDikerjakan(page).nth(1)).toContainText('Makalah Etika Bisnis');
  await expect.poll(status).toEqual({ stringValue: 'dikerjakan' });
});

test('hari tanpa kuliah menyebut kuliah berikutnya', async ({ page, akun }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T09:00:00+07:00'));
  await isiAkun(akun.uid, { matkul: SEMESTER.matkul });
  await masuk(page, akun);

  await expect(page.getByRole('heading', { level: 1, name: 'Sabtu' })).toBeVisible();
  await expect(page.getByText('Tidak ada kuliah hari ini. Berikutnya hari Senin:')).toBeVisible();
  await expect(kuliah(page)).toHaveText([/07\.30.*Pengantar Akuntansi Manajemen Lanjutan/]);

  await expect(page.getByText('tidak ada deadline dalam 7 hari ke depan')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Lihat semua tugas' })).toHaveAttribute('href', '#/tugas');
  await expect(page.getByText('belum dirapikan')).toHaveCount(0);
});

test('pertama kali dipakai: langkah awal, bukan bagian yang kosong', async ({ page, akun }) => {
  await masuk(page, akun);
  await expect(page.getByRole('link', { name: 'Tambah mata kuliah' })).toHaveAttribute('href', '#/matkul/baru');
  await expect(page.getByRole('link', { name: 'Simpan link pertama' })).toHaveAttribute('href', '#/kotak-masuk');
  await expect(page.getByRole('heading', { name: 'Perlu dikerjakan' })).toHaveCount(0);
});

test('jam dan hari terus bergerak tanpa memuat ulang', async ({ page, akun }) => {
  await page.clock.install({ time: SEKARANG });
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);
  const statistika = kuliah(page).filter({ hasText: 'Statistika II' });
  const wirausaha = kuliah(page).filter({ hasText: 'Kewirausahaan' });
  await expect(statistika).toContainText('Sedang berlangsung sampai 15.30');
  await expect(wirausaha).not.toContainText('Sedang berlangsung');

  await page.clock.fastForward('02:40:00');
  await expect(statistika).toContainText('Selesai');
  await expect(statistika).not.toContainText('Sedang berlangsung');
  await expect(wirausaha).toContainText('Sedang berlangsung sampai 17.40');

  await page.clock.fastForward('10:00:00');
  await expect(page.getByRole('heading', { level: 1, name: 'Sabtu' })).toBeVisible();
  await expect(page.getByText('26 Desember 2026')).toBeVisible();
  await expect(page.getByText('Tidak ada kuliah hari ini.')).toBeVisible();
});
