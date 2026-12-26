import { describe, expect, test } from 'vitest';
import { WARNA, type Jadwal, type Matkul } from '../../data/tipe';
import { kelasBerikutnya } from '../../data/waktu';
import { kelompokkanSemester, urutkanMatkul, warnaBerikutnya } from './urutan';

// Jumat, 25 Desember 2026, 13.30 di Jakarta.
const SEKARANG = new Date(2026, 11, 25, 13, 30);

const matkul = (nama: string, sisa: Partial<Matkul> = {}): Matkul => ({
  id: nama,
  nama,
  dosen: '',
  warna: 'jambu',
  stiker: null,
  semester: '',
  jadwal: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
  ...sisa,
});
const kelas = (hari: Jadwal['hari'], mulai: string, selesai: string): Jadwal => ({ hari, mulai, selesai, ruang: '' });

describe('urutkanMatkul', () => {
  test('kelas terdekat dulu, yang sudah selesai hari ini mundur seminggu, tanpa jadwal paling akhir', () => {
    const hasil = urutkanMatkul(
      [
        matkul('tanpa jadwal'),
        matkul('tadi pagi', { jadwal: [kelas(5, '08:00', '09:40')] }),
        matkul('Kamis', { jadwal: [kelas(4, '07:00', '08:40')] }),
        matkul('nanti sore', { jadwal: [kelas(5, '16:00', '17:40')] }),
        matkul('besok', { jadwal: [kelas(6, '07:00', '08:40')] }),
        matkul('berlangsung', { jadwal: [kelas(1, '10:00', '11:40'), kelas(5, '13:00', '15:30')] }),
      ],
      SEKARANG,
    );
    expect(hasil.map((satu) => [satu.nama, kelasBerikutnya(satu, SEKARANG)])).toEqual([
      ['berlangsung', 'Hari ini 13.00'],
      ['nanti sore', 'Hari ini 16.00'],
      ['besok', 'Besok 07.00'],
      ['Kamis', 'Kam 07.00'],
      ['tadi pagi', 'Jum 08.00'],
      ['tanpa jadwal', null],
    ]);
  });

  test('matkul dengan beberapa jadwal hanya muncul sekali, di kelas terdekatnya', () => {
    const hasil = urutkanMatkul(
      [
        matkul('a', { jadwal: [kelas(5, '08:00', '09:40'), kelas(1, '10:00', '11:40')] }),
        matkul('b', { jadwal: [kelas(1, '07:30', '09:10'), kelas(2, '07:30', '09:10')] }),
      ],
      SEKARANG,
    );
    expect(hasil.map(({ nama }) => nama)).toEqual(['b', 'a']);
  });
});

describe('kelompokkanSemester', () => {
  const urutan = (...semester: string[]) =>
    kelompokkanSemester(semester.map((satu, nomor) => matkul(String(nomor), { semester: satu }))).map(
      (kelompok) => kelompok.semester,
    );

  test('semester terbaru dulu, tanpa semester paling akhir', () => {
    expect(urutan('', 'Semester 9', 'Semester 10', 'Semester 9')).toEqual(['Semester 10', 'Semester 9', '']);
    expect(urutan('Genap 2026/2027', 'Ganjil 2027/2028', 'Ganjil 2026/2027')).toEqual([
      'Ganjil 2027/2028',
      'Genap 2026/2027',
      'Ganjil 2026/2027',
    ]);
  });

  test('urutan matkul di dalam kelompok dipertahankan', () => {
    const [satu] = kelompokkanSemester([matkul('z', { semester: '5' }), matkul('a', { semester: '5' })]);
    expect(satu?.isi.map(({ nama }) => nama)).toEqual(['z', 'a']);
  });
});

describe('warnaBerikutnya', () => {
  test('warna pertama yang belum dipakai', () => {
    expect(warnaBerikutnya([])).toBe('jambu');
    expect(warnaBerikutnya([matkul('a', { warna: 'jambu' }), matkul('b', { warna: 'nangka' })])).toBe('pepaya');
  });

  test('kalau semuanya sudah dipakai, yang paling jarang', () => {
    const semua = WARNA.map((warna) => matkul(warna, { warna }));
    expect(warnaBerikutnya([...semua, matkul('x', { warna: 'jambu' })])).toBe('pepaya');
  });
});
