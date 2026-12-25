import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { expect, isiFormMasuk, masuk, test } from './uji';

test('tanpa login hanya form masuk yang terlihat', async ({ page }) => {
  await page.goto('/#/kotak-masuk');
  await expect(page.getByRole('heading', { name: 'Masuk' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Utama' })).toHaveCount(0);
});

test('password salah ditolak dengan pesan yang jelas', async ({ page, akun }) => {
  await page.goto('/');
  await isiFormMasuk(page, { ...akun, password: 'bukan-ini' });
  await expect(page.getByRole('alert')).toHaveText('Email atau password salah.');
  await expect(page.getByLabel('Email')).toHaveValue(akun.email);
});

test('masuk tanpa internet memberi tahu penyebabnya', async ({ page, context, akun }) => {
  await page.goto('/');
  await expect(page.getByLabel('Email')).toBeVisible();
  await context.setOffline(true);
  await isiFormMasuk(page, akun);
  await expect(page.getByRole('alert')).toContainText('internet');
});

test('tetap masuk setelah aplikasi ditutup, dan bisa keluar', async ({ page, context, akun }) => {
  await masuk(page, akun);
  await page.close();

  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/');
  await expect(dibukaLagi.getByRole('heading', { level: 1, name: 'Hari Ini' })).toBeVisible();

  await dibukaLagi.getByRole('link', { name: 'Pengaturan' }).click();
  await dibukaLagi.getByRole('button', { name: 'Keluar' }).click();
  await expect(dibukaLagi.getByRole('heading', { name: 'Masuk' })).toBeVisible();
  await dibukaLagi.reload();
  await expect(dibukaLagi.getByRole('heading', { name: 'Masuk' })).toBeVisible();
});

test('keluar dengan perubahan yang belum terkirim bertanya dulu, lalu terkirim saat masuk lagi', async ({
  page,
  context,
  akun,
}) => {
  await isiAkun(akun.uid, SEMESTER);
  await page.clock.setFixedTime(SEKARANG);
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  const baris = page.getByRole('list', { name: 'Link tersimpan' }).getByRole('listitem');
  await expect(baris).toHaveCount(3);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Pitch deck/ }).click();
  await expect(baris).toHaveCount(2);

  await page.getByRole('link', { name: 'Pengaturan' }).click();
  await page.getByRole('button', { name: 'Keluar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Keluar sekarang?' });
  await expect(dialog).toContainText('1 perubahan belum terkirim');
  await dialog.getByRole('button', { name: 'Batal' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: 'Pengaturan' })).toBeVisible();

  await page.getByRole('button', { name: 'Keluar' }).click();
  await dialog.getByRole('button', { name: 'Tetap keluar' }).click();
  await expect(page.getByRole('heading', { name: 'Masuk' })).toBeVisible();

  // Tersambung lagi tanpa masuk: tidak ada yang terkirim. Begitu akunnya masuk lagi, perubahannya menyusul.
  await context.setOffline(false);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).not.toBeNull();
  await isiFormMasuk(page, akun);
  await expect.poll(() => bacaDokumen(akun.uid, 'kotakMasuk/drive'), { timeout: 10_000 }).toBeNull();
  expect(JSON.stringify(await bacaDokumen(akun.uid, 'tugas/pitch'))).toContain('Materi minggu 12');
});
