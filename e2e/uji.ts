import { randomUUID } from 'node:crypto';
import { test as dasar, type Page } from '@playwright/test';
import { buatAkunUji } from '../scripts/akun-uji.mjs';

export { expect } from '@playwright/test';

/** Semua alamat cloud tiruan. Dipakai untuk memutus aplikasi dari cloud tanpa memutus file aplikasinya. */
export const CLOUD = new RegExp(
  `127\\.0\\.0\\.1:(${process.env.VITE_PORT_FIRESTORE ?? '8080'}|${process.env.VITE_PORT_AUTH ?? '9099'})`,
);

export type Akun = { uid: string; email: string; password: string };

// Setiap tes memakai akun baru, jadi datanya tidak bercampur.
export const test = dasar.extend<{ akun: Akun }>({
  akun: async ({}, use) => {
    const email = `${randomUUID()}@caridut.test`;
    const password = 'rahasia123';
    await use({ uid: await buatAkunUji(email, password), email, password });
  },
});

export async function isiFormMasuk(page: Page, { email, password }: Omit<Akun, 'uid'>) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk' }).click();
}

export async function masuk(page: Page, akun: Akun) {
  await page.goto('/');
  await isiFormMasuk(page, akun);
  await page.getByRole('navigation', { name: 'Utama' }).waitFor();
}
