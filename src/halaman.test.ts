import { expect, test } from 'vitest';
import { halamanDariHash } from './halaman';

test('hash memilih halaman yang sesuai', () => {
  expect(halamanDariHash('#/kotak-masuk').judul).toBe('Kotak Masuk');
});

test('hash kosong atau tidak dikenal kembali ke Hari Ini', () => {
  expect(halamanDariHash('').judul).toBe('Hari Ini');
  expect(halamanDariHash('#/tidak-ada').judul).toBe('Hari Ini');
});
