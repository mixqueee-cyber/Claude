import { describe, expect, test } from 'vitest';
import type { Jadwal } from '../../data/tipe';
import { galatJadwal, rentangJam, urutkanJadwal } from './jadwal';

const jadwal = (mulai: string, selesai: string, hari: Jadwal['hari'] = 1): Jadwal => ({ hari, mulai, selesai, ruang: '' });

describe('galatJadwal', () => {
  test('jam selesai harus setelah jam mulai', () => {
    expect(galatJadwal(jadwal('10:00', '11:40'))).toBeUndefined();
    expect(galatJadwal(jadwal('09:59', '10:00'))).toBeUndefined();
    expect(galatJadwal(jadwal('10:00', '10:00'))).toContain('setelah jam mulai');
    expect(galatJadwal(jadwal('13:00', '09:40'))).toContain('setelah jam mulai');
  });

  test('kedua jam wajib diisi', () => {
    expect(galatJadwal(jadwal('', '11:40'))).toContain('Isi jam mulai');
    expect(galatJadwal(jadwal('10:00', ''))).toContain('Isi jam mulai');
  });
});

test('jadwal diurutkan menurut hari, lalu jam mulai', () => {
  const hasil = urutkanJadwal([jadwal('13:00', '15:30', 5), jadwal('10:00', '11:40', 1), jadwal('07:30', '09:10', 1)]);
  expect(hasil.map(rentangJam)).toEqual(['07.30–09.10', '10.00–11.40', '13.00–15.30']);
});
