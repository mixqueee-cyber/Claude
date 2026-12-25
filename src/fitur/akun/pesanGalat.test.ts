import { expect, test } from 'vitest';
import { pesanGalatMasuk } from './pesanGalat';

test('akun tidak ada dan password salah memberi pesan yang sama', () => {
  // Pesan yang berbeda akan membocorkan email mana yang terdaftar.
  expect(pesanGalatMasuk({ code: 'auth/user-not-found' })).toBe(
    pesanGalatMasuk({ code: 'auth/wrong-password' }),
  );
});

test('galat tak dikenal tetap memberi pesan yang bisa dibaca', () => {
  expect(pesanGalatMasuk(new Error('x'))).toMatch(/Coba lagi/);
  expect(pesanGalatMasuk(undefined)).toMatch(/Coba lagi/);
});
