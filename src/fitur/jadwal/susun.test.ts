import { describe, expect, test } from 'vitest';
import { kunciTanggal } from '../../data/tanggal';
import type { Jadwal, Matkul, Tugas } from '../../data/tipe';
import { bacaTanggal, hariTampil, kisiBulan, mingguDari, rentangKisi, susunHari, tugasPerTanggal } from './susun';

const matkul = (id: string, ...jadwal: [Jadwal['hari'], string, string][]) =>
  ({ id, nama: id, jadwal: jadwal.map(([hari, mulai, selesai]) => ({ hari, mulai, selesai, ruang: '' })) }) as Matkul;

describe('jadwal seminggu', () => {
  test('akhir pekan hanya tampil kalau ada kuliahnya', () => {
    expect(hariTampil([matkul('a', [1, '08:00', '09:00'])])).toEqual([1, 2, 3, 4, 5]);
    expect(hariTampil([matkul('a', [6, '08:00', '09:00'])])).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test('kisinya mulai dan selesai di jam penuh', () => {
    expect(rentangKisi([matkul('a', [1, '07:30', '09:10'], [2, '16:00', '17:40'])])).toEqual({ mulai: 7, selesai: 18 });
    expect(rentangKisi([matkul('a', [1, '08:00', '09:00'])])).toEqual({ mulai: 8, selesai: 15 });
    expect(rentangKisi([])).toEqual({ mulai: 8, selesai: 16 });
    expect(rentangKisi([matkul('a', [1, '20:00', '23:30'])]).selesai).toBe(24);
  });

  test('letak dan tinggi dihitung dari jamnya', () => {
    expect(susunHari([matkul('a', [1, '08:30', '10:00'])], 1, 7)).toMatchObject([{ atas: 1.5, tinggi: 1.5, lajur: 0, jumlahLajur: 1 }]);
  });

  test('kelas yang bertabrakan berdampingan, yang berurutan tidak', () => {
    const semua = [matkul('a', [1, '08:00', '10:00']), matkul('b', [1, '09:00', '11:00']), matkul('c', [1, '11:00', '12:00'])];
    expect(susunHari(semua, 1, 8).map(({ lajur, jumlahLajur }) => [lajur, jumlahLajur])).toEqual([[0, 2], [1, 2], [0, 1]]);
  });

  test('lajur yang sudah kosong dipakai lagi', () => {
    const semua = [matkul('a', [1, '08:00', '12:00']), matkul('b', [1, '08:00', '09:00']), matkul('c', [1, '09:00', '10:00'])];
    expect(susunHari(semua, 1, 8).map(({ lajur, jumlahLajur }) => [lajur, jumlahLajur])).toEqual([[0, 2], [1, 2], [1, 2]]);
  });
});

describe('kalender', () => {
  test('lembar bulan dimulai Senin dan menutup semua tanggalnya', () => {
    const minggu = kisiBulan(new Date(2026, 11, 15));
    expect(minggu).toHaveLength(5);
    expect(kunciTanggal(minggu[0]![0]!)).toBe('2026-11-30');
    expect(kunciTanggal(minggu.at(-1)!.at(-1)!)).toBe('2027-01-03');
    expect(kisiBulan(new Date(2027, 1, 1))).toHaveLength(4);
    expect(kisiBulan(new Date(2026, 7, 1))).toHaveLength(6);
  });

  test('hari Minggu termasuk minggu yang sedang selesai', () => {
    expect(mingguDari(new Date(2026, 11, 27)).map(kunciTanggal)).toEqual([
      '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27',
    ]);
  });

  test('tanggal dari alamat yang tidak masuk akal diabaikan', () => {
    expect(kunciTanggal(bacaTanggal('2026-12-30')!)).toBe('2026-12-30');
    for (const salah of [null, '', '2026-02-31', '30-12-2026', 'besok']) expect(bacaTanggal(salah)).toBeNull();
  });

  test('tugas dikelompokkan menurut tanggal deadline, yang tanpa deadline tidak ikut', () => {
    const tugas = [
      { id: 'malam', judul: 'm', deadline: new Date(2026, 11, 30, 23, 59) },
      { id: 'pagi', judul: 'p', deadline: new Date(2026, 11, 30, 8, 0) },
      { id: 'bebas', judul: 'b', deadline: null },
    ] as Tugas[];
    const hasil = tugasPerTanggal(tugas);
    expect([...hasil.keys()]).toEqual(['2026-12-30']);
    expect(hasil.get('2026-12-30')!.map(({ id }) => id)).toEqual(['pagi', 'malam']);
  });
});
