import { expect, test } from 'vitest';
import { penggal } from './suku';

test.each([
  ['Akuntansi', 'Akun-tan-si'],
  ['Manajemen', 'Ma-na-je-men'],
  ['Statistika II', 'Sta-tis-ti-ka II'],
  ['Pembangunan', 'Pem-ba-ngu-nan'],
  ['Penyelenggaraan', 'Pe-nye-leng-ga-raan'],
  ['Hukum Dagang', 'Hukum Dagang'],
  ['Bahasa Inggris', 'Bahasa Inggris'],
])('%s dipenggal menjadi %s', (kata, hasil) => {
  expect(penggal(kata).replaceAll('\u00AD', '-')).toBe(hasil);
});

test('tulisannya tidak berubah selain tanda hubung lunak', () => {
  const nama = 'Kewirausahaan & Inovasi (R. 210), Etika-Bisnis 2026';
  expect(penggal(nama).replaceAll('\u00AD', '')).toBe(nama);
});
