import { expect, test } from 'vitest';
import { uraiHash } from './halaman';

test('hash diurai menjadi halaman, bagian, dan parameter', () => {
  const rute = uraiHash('#/tugas/abc/ubah?matkul=x%20y');
  expect(rute.halaman).toBe('tugas');
  expect(rute.bagian).toEqual(['abc', 'ubah']);
  expect(rute.param.get('matkul')).toBe('x y');
});

test('halaman di luar menu tetap dikenal', () => {
  expect(uraiHash('#/pengaturan').halaman).toBe('pengaturan');
});

test('hash kosong atau tidak dikenal kembali ke Hari Ini', () => {
  expect(uraiHash('').halaman).toBe('hari-ini');
  expect(uraiHash('#/tidak-ada/abc')).toMatchObject({ halaman: 'hari-ini', bagian: [] });
});
