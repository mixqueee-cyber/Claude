import type { Page } from '@playwright/test';
import { isiAkun, SEKARANG, SEMESTER } from './isi';
import { CLOUD, expect, masuk, test, type Akun } from './uji';

const isian = (page: Page) => page.getByRole('searchbox', { name: 'Mau cari apa?' });
const jumlah = (page: Page) => page.getByRole('search').locator('~ [role=status]');
const hasil = (page: Page, judul: string) =>
  page
    .getByRole('main')
    .locator('section', { has: page.getByRole('heading', { level: 2, name: judul, exact: true }) })
    .getByRole('listitem');

async function siapkan(page: Page, akun: Akun) {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);
  await page.getByRole('link', { name: 'Cari' }).click();
  await expect(isian(page)).toBeFocused();
}

test('mencari tugas, matkul, dan link sambil mengetik', async ({ page, akun }) => {
  await siapkan(page, akun);
  await expect(page.getByText('Yang dicari:')).toBeVisible();

  // Diketik satu per satu: fokus dan urutan huruf tidak boleh terganggu oleh alamat yang ikut berganti.
  await page.keyboard.type('Makalah  etika');
  await expect(isian(page)).toBeFocused();
  await expect(isian(page)).toHaveValue('Makalah  etika');
  await expect(hasil(page, 'Tugas')).toHaveText([/Makalah Etika Bisnis/]);
  await expect(hasil(page, 'Tugas').locator('mark')).toHaveText(['Makalah', 'Etika']);
  await expect(hasil(page, 'Mata kuliah')).toHaveText([/Etika Bisnis.*Catatan: Format semua makalah APA/]);

  await isian(page).fill('canva');
  await expect(jumlah(page)).toHaveText('2 hasil');
  await expect(hasil(page, 'Tugas')).toHaveText([/Pitch deck kelompok 4.*Link: Canva/]);
  const link = hasil(page, 'Link').getByRole('link');
  await expect(link).toHaveText(/Canva.*canva\.com\/design\/abc.*Tugas: Pitch deck kelompok 4/);
  await expect(link).toHaveAttribute('href', 'https://www.canva.com/design/abc');
  await expect(link).toHaveAttribute('target', '_blank');

  await isian(page).fill('materi minggu 12');
  await expect(hasil(page, 'Link')).toHaveText([/Google Drive.*Teks asli: Materi minggu 12.*Kotak Masuk/]);

  await isian(page).fill('hendra');
  await expect(hasil(page, 'Mata kuliah')).toHaveText([/Statistika II.*Dosen: Hendra Saputra/]);
  await hasil(page, 'Mata kuliah').getByRole('link').click();
  await expect(page).toHaveURL(/#\/matkul\/statistika$/);
});

test('kata pencarian bertahan saat kembali dan dimuat ulang, tanpa memenuhi riwayat', async ({ page, akun }) => {
  await siapkan(page, akun);
  await page.keyboard.type('kuis & bab?');
  await expect(jumlah(page)).toHaveText('Tidak ada yang cocok dengan “kuis & bab?”.');
  await isian(page).fill('kuis');
  await expect(hasil(page, 'Tugas')).toHaveCount(1);

  await hasil(page, 'Tugas').getByRole('link').click();
  await expect(page).toHaveURL(/#\/tugas\/kuis$/);
  await page.goBack();
  await expect(isian(page)).toHaveValue('kuis');
  await expect(hasil(page, 'Tugas')).toHaveCount(1);
  // Daftarnya sedang dibaca, jadi keyboard HP tidak boleh muncul lagi.
  await expect(isian(page)).not.toBeFocused();

  await page.reload();
  await expect(isian(page)).toHaveValue('kuis');
  await expect(hasil(page, 'Tugas')).toHaveCount(1);

  await page.getByRole('button', { name: 'Kembali' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Jumat' })).toBeVisible();
});

test('tanpa hasil ada saran, dan ketikan bisa dihapus sekali ketuk', async ({ page, akun }) => {
  await siapkan(page, akun);
  await page.keyboard.type('fisika');
  await expect(jumlah(page)).toHaveText('Tidak ada yang cocok dengan “fisika”.');
  await expect(page.getByText('Coba potongan katanya saja')).toBeVisible();
  await isian(page).fill('makalah regresi');
  await expect(page.getByText('Coba hapus salah satu katanya.')).toBeVisible();

  await page.getByRole('button', { name: 'Hapus ketikan' }).click();
  await expect(isian(page)).toHaveValue('');
  await expect(isian(page)).toBeFocused();
  await expect(page).toHaveURL(/#\/cari$/);
});

test('tetap mencari setelah aplikasi dibuka ulang tanpa internet', async ({ page, context, akun }) => {
  await siapkan(page, akun);

  await context.route(CLOUD, (rute) => rute.abort());
  await page.close();
  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/#/cari');
  await isian(dibukaLagi).fill('whistleblowing');
  await expect(hasil(dibukaLagi, 'Tugas')).toHaveText([/Makalah Etika Bisnis.*Catatan: Topik: whistleblowing/]);
});
