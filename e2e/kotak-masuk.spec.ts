import type { Page } from '@playwright/test';
import { expect, masuk, test } from './uji';

const CLOUD = /127\.0\.0\.1:(8080|9099)/;

async function simpan(page: Page, isi: string) {
  await page.getByRole('textbox', { name: 'Link' }).fill(isi);
  await page.getByRole('button', { name: 'Simpan' }).click();
}

const daftar = (page: Page) => page.getByRole('list', { name: 'Link tersimpan' }).getByRole('listitem');

test('simpan, buka, hapus, dan urungkan', async ({ page, akun }) => {
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await expect(page.getByText('Kotak Masuk kosong')).toBeVisible();

  await simpan(page, 'https://classroom.google.com/c/abc');
  await expect(daftar(page)).toHaveCount(1);
  await expect(page.getByRole('textbox', { name: 'Link' })).toHaveValue('');
  await expect(daftar(page).locator('time')).toHaveText(/\d{2}[.:]\d{2}/);

  const tautan = daftar(page).getByRole('link');
  await expect(tautan).toHaveAttribute('href', 'https://classroom.google.com/c/abc');
  await expect(tautan).toHaveAttribute('target', '_blank');

  await simpan(page, 'docs.google.com/document/d/1');
  await expect(daftar(page).first()).toContainText('docs.google.com');

  await daftar(page).first().getByRole('button', { name: /Hapus/ }).click();
  await expect(daftar(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(daftar(page).first()).toContainText('docs.google.com');

  // Begitu hilang dari layar, penghapusan sudah tertulis di perangkat dan harus bertahan.
  await daftar(page).first().getByRole('button', { name: /Hapus/ }).click();
  await expect(daftar(page)).toHaveCount(1);
  await page.reload();
  await expect(daftar(page)).toHaveCount(1);
  await expect(daftar(page)).toContainText('classroom.google.com');
});

test('selain http dan https ditolak dengan pesan', async ({ page, akun }) => {
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await simpan(page, 'javascript:alert(1)');
  await expect(page.getByRole('alert')).toHaveText('Hanya link http dan https yang bisa disimpan.');
  await expect(page.getByRole('textbox', { name: 'Link' })).toHaveValue('javascript:alert(1)');
  await expect(daftar(page)).toHaveCount(0);
});

test('disimpan offline, bertahan setelah ditutup, lalu muncul di perangkat lain', async ({
  page,
  context,
  browser,
  akun,
}) => {
  const laptop = await (await browser.newContext()).newPage();
  await masuk(laptop, akun);
  await laptop.goto('/#/kotak-masuk');
  await expect(laptop.getByText('Kotak Masuk kosong')).toBeVisible();

  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await expect(page.getByText('Kotak Masuk kosong')).toBeVisible();
  await context.setOffline(true);
  await simpan(page, 'https://drive.google.com/makalah');
  await expect(daftar(page)).toContainText('Menunggu internet');

  // Aplikasi ditutup dan dibuka lagi. File aplikasinya ada di perangkat, tetapi cloud tetap terputus.
  await context.route(CLOUD, (rute) => rute.abort());
  await page.close();
  await context.setOffline(false);
  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/#/kotak-masuk');
  await expect(daftar(dibukaLagi)).toContainText('drive.google.com');
  await expect(daftar(dibukaLagi)).toContainText('Menunggu internet');
  await expect(laptop.getByText('Kotak Masuk kosong')).toBeVisible();

  await context.setOffline(true);
  await context.unroute(CLOUD);
  await context.setOffline(false);
  await expect(daftar(laptop)).toContainText('drive.google.com', { timeout: 10_000 });
  await expect(daftar(dibukaLagi)).not.toContainText('Menunggu internet');
});
