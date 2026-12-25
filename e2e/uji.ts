import { randomUUID } from 'node:crypto';
import { test as dasar, type Page } from '@playwright/test';
import { buatAkunUji } from '../scripts/akun-uji.mjs';

export { expect } from '@playwright/test';

type Akun = { email: string; password: string };

// Setiap tes memakai akun baru, jadi datanya tidak bercampur.
export const test = dasar.extend<{ akun: Akun }>({
  akun: async ({}, use) => {
    const akun = { email: `${randomUUID()}@kuliahku.test`, password: 'rahasia123' };
    await buatAkunUji(akun.email, akun.password);
    await use(akun);
  },
});

export async function isiFormMasuk(page: Page, { email, password }: Akun) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk' }).click();
}

export async function masuk(page: Page, akun: Akun) {
  await page.goto('/');
  await isiFormMasuk(page, akun);
  await page.getByRole('navigation', { name: 'Utama' }).waitFor();
}
