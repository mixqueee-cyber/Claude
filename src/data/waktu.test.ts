import { describe, expect, test } from 'vitest';
import type { Jadwal, Matkul, Tugas } from './tipe';
import {
  hariKe,
  jadwalPada,
  keadaanKelas,
  kelasBerikutnya,
  kelompokkanTugas,
  labelDeadline,
  selisihHari,
} from './waktu';

// Jumat, 25 Desember 2026, 13.30 di Jakarta.
const SEKARANG = new Date(2026, 11, 25, 13, 30);
const pada = (hari: number, jam = 23, menit = 59) => new Date(2026, 11, hari, jam, menit);

const tugas = (id: string, deadline: Date | null, sisa: Partial<Tugas> = {}): Tugas => ({
  id,
  judul: id,
  matkulId: null,
  deadline,
  status: 'belum',
  dikumpulkanPada: null, langkah: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
  ...sisa,
});

const matkul = (nama: string, jadwal: Partial<Jadwal>[]): Matkul => ({
  id: nama,
  nama,
  dosen: '',
  warna: 'langit',
  stiker: null,
  semester: '',
  link: [],
  catatan: '',
  belumTerkirim: false,
  jadwal: jadwal.map((satu) => ({ hari: 5, mulai: '08:00', selesai: '09:40', ruang: '', ...satu })),
});

describe('hari', () => {
  test('Senin adalah 1 dan Minggu adalah 7', () => {
    expect(hariKe(new Date(2026, 11, 21))).toBe(1);
    expect(hariKe(new Date(2026, 11, 27))).toBe(7);
  });

  test('selisih dihitung per tanggal, bukan per 24 jam', () => {
    expect(selisihHari(new Date(2026, 11, 25, 23, 59), new Date(2026, 11, 26, 0, 1))).toBe(1);
    expect(selisihHari(new Date(2026, 11, 31), new Date(2027, 0, 1))).toBe(1);
  });
});

describe('labelDeadline', () => {
  test.each([
    [pada(25), 'Hari ini', '23.59'],
    [pada(26, 0, 0), 'Besok', '00.00'],
    [pada(28, 8, 0), 'Senin', '08.00'],
    [pada(31), 'Kamis', '23.59'],
    [new Date(2027, 0, 1, 10, 0), '1 Jan 2027', '10.00'],
    [new Date(2027, 0, 12, 23, 59), '12 Jan 2027', '23.59'],
  ])('%s', (deadline, utama, rinci) => {
    expect(labelDeadline(deadline, SEKARANG)).toEqual({ utama, rinci, terlambat: false });
  });

  test('tahun hanya ditulis kalau berbeda', () => {
    expect(labelDeadline(new Date(2026, 11, 28), new Date(2026, 10, 1)).utama).toBe('28 Des');
  });

  test.each([
    [pada(25, 13, 10), 'Telat 20 menit', 'Jum 13.10'],
    [pada(25, 8, 0), 'Telat 5 jam', 'Jum 08.00'],
    [pada(24, 23, 59), 'Telat 13 jam', 'Kam 23.59'],
    [pada(23, 23, 59), 'Telat 2 hari', 'Rab 23.59'],
    [pada(10, 23, 59), 'Telat 15 hari', '10 Des 23.59'],
  ])('terlambat: %s', (deadline, utama, rinci) => {
    expect(labelDeadline(deadline, SEKARANG)).toEqual({ utama, rinci, terlambat: true });
  });
});

describe('kelompokkanTugas', () => {
  test('terlambat dulu, lalu yang terdekat, tanpa deadline paling bawah', () => {
    const hasil = kelompokkanTugas(
      [
        tugas('tanpa', null),
        tugas('jauh', new Date(2027, 0, 12)),
        tugas('besok', pada(26)),
        tugas('telat', pada(23)),
        tugas('malam ini', pada(25)),
        tugas('senin', pada(28)),
        tugas('minggu depan', new Date(2027, 0, 1, 23, 59)),
      ],
      SEKARANG,
    );
    expect(hasil.map(({ judul, isi }) => [judul, isi.map(({ id }) => id)])).toEqual([
      ['Terlambat', ['telat']],
      ['Hari ini', ['malam ini']],
      ['Besok', ['besok']],
      ['7 hari ke depan', ['senin', 'minggu depan']],
      ['Nanti', ['jauh']],
      ['Tanpa deadline', ['tanpa']],
    ]);
  });

  test('deadline yang sama diurutkan menurut judul', () => {
    const [satu] = kelompokkanTugas([tugas('b', pada(26)), tugas('a', pada(26))], SEKARANG);
    expect(satu?.isi.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});

describe('jadwal kuliah', () => {
  const statistika = matkul('Statistika', [{ hari: 5, mulai: '13:00', selesai: '15:30' }, { hari: 1 }]);
  const etika = matkul('Etika', [{ hari: 5, mulai: '08:00', selesai: '09:40' }]);

  test('kuliah hari ini diurutkan menurut jam', () => {
    expect(jadwalPada([statistika, etika], 5).map(({ matkul: { nama } }) => nama)).toEqual(['Etika', 'Statistika']);
    expect(jadwalPada([statistika, etika], 1).map(({ matkul: { nama } }) => nama)).toEqual(['Statistika']);
  });

  test('keadaan kelas mengikuti jam sekarang', () => {
    const kelas = (mulai: string, selesai: string) => ({ hari: 5, mulai, selesai, ruang: '' }) as Jadwal;
    expect(keadaanKelas(kelas('08:00', '09:40'), SEKARANG)).toBe('selesai');
    expect(keadaanKelas(kelas('13:00', '15:30'), SEKARANG)).toBe('berlangsung');
    expect(keadaanKelas(kelas('13:30', '15:30'), SEKARANG)).toBe('berlangsung');
    expect(keadaanKelas(kelas('16:00', '17:40'), SEKARANG)).toBe('nanti');
  });

  test('kelas berikutnya: hari ini kalau belum selesai, kalau sudah pindah ke pertemuan berikutnya', () => {
    expect(kelasBerikutnya(statistika, SEKARANG)).toBe('Hari ini 13.00');
    expect(kelasBerikutnya(etika, SEKARANG)).toBe('Jum 08.00');
    expect(kelasBerikutnya(statistika, new Date(2026, 11, 25, 16, 0))).toBe('Sen 08.00');
    expect(kelasBerikutnya(matkul('Besok', [{ hari: 6 }]), SEKARANG)).toBe('Besok 08.00');
    expect(kelasBerikutnya(matkul('Tanpa jadwal', []), SEKARANG)).toBeNull();
  });
});
