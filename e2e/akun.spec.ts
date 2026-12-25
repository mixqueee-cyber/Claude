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
