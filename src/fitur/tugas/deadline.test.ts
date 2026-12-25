import { describe, expect, test } from 'vitest';
import type { Tugas } from '../../data/tipe';
import { dariIsian, deadlineLengkap, deadlineSingkat, keIsian } from './deadline';

// Jumat, 25 Desember 2026, 13.30 di Jakarta.
const SEKARANG = new Date(2026, 11, 25, 13, 30);

describe('tanggal dan jam di form', () => {
  test('dibaca sebagai waktu setempat, bukan UTC', () => {
    expect(dariIsian('2026-12-26', '23:59')).toEqual(new Date('2026-12-26T23:59:00+07:00'));
    expect(dariIsian('2027-01-01', '00:00')).toEqual(new Date('2027-01-01T00:00:00+07:00'));
  });

  test('tanpa jam menjadi 23.59, tanpa tanggal berarti tanpa deadline', () => {
    expect(dariIsian('2026-12-26', '')).toEqual(new Date(2026, 11, 26, 23, 59));
    expect(dariIsian('', '08:00')).toBeNull();
    expect(keIsian(null)).toEqual({ tanggal: '', jam: '' });
  });

  test.each([new Date(2026, 11, 26, 23, 59), new Date(2027, 0, 5, 0, 0), new Date(2028, 1, 29, 8, 5)])(
    '%s tidak berubah setelah bolak-balik',
    (deadline) => {
      const { tanggal, jam } = keIsian(deadline);
      expect(dariIsian(tanggal, jam)).toEqual(deadline);
    },
  );
});

test('deadlineLengkap menulis hari, tanggal, dan jam', () => {
  expect(deadlineLengkap(new Date(2026, 11, 26, 23, 59))).toBe('Sabtu, 26 Desember 2026, 23.59');
  expect(deadlineLengkap(new Date(2027, 0, 5, 8, 0))).toBe('Selasa, 5 Januari 2027, 08.00');
});

describe('deadlineSingkat', () => {
  const singkat = (deadline: Date | null, status: Tugas['status'] = 'belum') =>
    deadlineSingkat({ deadline, status } as Tugas, SEKARANG);

  test.each([
    [null, 'Tanpa deadline', false],
    [new Date(2026, 11, 26, 23, 59), 'Besok, 23.59', false],
    [new Date(2027, 0, 12, 23, 59), '12 Jan 2027, 23.59', false],
    [new Date(2026, 11, 23, 23, 59), 'Telat 2 hari', true],
  ])('%s', (deadline, teks, terlambat) => {
    expect(singkat(deadline)).toEqual({ teks, terlambat });
  });

  test('yang sudah dikumpulkan tidak disebut telat', () => {
    expect(singkat(new Date(2026, 11, 18, 10, 0), 'dikumpulkan')).toEqual({
      teks: 'Deadline 18 Des, 10.00',
      terlambat: false,
    });
  });
});
