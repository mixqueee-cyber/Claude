import { describe, expect, test } from 'vitest';
import type { Jadwal, Matkul, Tugas } from '../../data/tipe';
import { kuliahBerikutnya, perluDikerjakan, ringkasHari } from './pilih';

// Jumat, 25 Desember 2026.
const jumat = (jam: number, menit = 0) => new Date(2026, 11, 25, jam, menit);
const SABTU = new Date(2026, 11, 26, 0, 0);

const tugas = (id: string, deadline: Date | null, status: Tugas['status'] = 'belum'): Tugas => ({
  id,
  judul: id,
  matkulId: null,
  deadline,
  status,
  dikumpulkanPada: null, langkah: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
});

const matkul = (id: string, ...jadwal: [Jadwal['hari'], string][]): Matkul => ({
  id,
  nama: id,
  dosen: '',
  warna: 'langit',
  stiker: null,
  semester: '',
  link: [],
  catatan: '',
  belumTerkirim: false,
  jadwal: jadwal.map(([hari, mulai]) => ({ hari, mulai, selesai: '23:00', ruang: '' })),
});

describe('perluDikerjakan', () => {
  const id = (daftar: Tugas[], sekarang: Date) => perluDikerjakan(daftar, sekarang).map((satu) => satu.id);

  test('terlambat dulu, lalu yang terdekat, tanpa yang masih jauh atau tidak punya deadline', () => {
    const daftar = [
      tugas('tanpa', null),
      tugas('jauh', new Date(2027, 0, 12)),
      tugas('besok', new Date(2026, 11, 26, 23, 59)),
      tugas('telat', new Date(2026, 11, 10)),
      tugas('nanti malam', jumat(23, 59)),
    ];
    expect(id(daftar, jumat(13, 30))).toEqual(['telat', 'nanti malam', 'besok']);
  });

  test('yang sudah dikumpulkan tidak ikut, walaupun deadline-nya sudah lewat', () => {
    const daftar = [tugas('beres', new Date(2026, 11, 20), 'dikumpulkan'), tugas('setengah', jumat(20), 'dikerjakan')];
    expect(id(daftar, jumat(13, 30))).toEqual(['setengah']);
  });

  test('batas 7 hari ikut bergeser saat hari berganti', () => {
    const daftar = [tugas('jumat depan', new Date(2027, 0, 1, 23, 59)), tugas('sabtu depan', new Date(2027, 0, 2, 8, 0))];
    expect(id(daftar, jumat(23, 59))).toEqual(['jumat depan']);
    expect(id(daftar, SABTU)).toEqual(['jumat depan', 'sabtu depan']);
  });

  test('tetap tampil setelah lewat tengah malam, sekarang sebagai yang terlambat', () => {
    expect(id([tugas('besok', new Date(2026, 11, 26, 9)), tugas('malam ini', jumat(23, 59))], SABTU)).toEqual([
      'malam ini',
      'besok',
    ]);
  });
});

describe('kuliahBerikutnya', () => {
  const ringkas = (daftar: Matkul[], sekarang: Date) => {
    const hasil = kuliahBerikutnya(daftar, sekarang);
    return hasil && [hasil.matkul.id, hasil.jadwal.hari, hasil.jarak];
  };

  test('melewati akhir pekan ke minggu berikutnya', () => {
    const daftar = [matkul('siang', [1, '13:00']), matkul('pagi', [1, '07:30'], [3, '07:00'])];
    expect(ringkas(daftar, SABTU)).toEqual(['pagi', 1, 2]);
    expect(ringkas(daftar, new Date(2026, 11, 27, 23, 59))).toEqual(['pagi', 1, 1]);
    expect(ringkas(daftar, new Date(2026, 11, 28, 0, 0))).toEqual(['pagi', 3, 2]);
  });

  test('kuliah seminggu sekali kembali di hari yang sama', () => {
    expect(ringkas([matkul('etika', [5, '08:00'])], jumat(6))).toEqual(['etika', 5, 7]);
  });

  test('tidak ada kalau belum ada jadwal', () => {
    expect(ringkas([matkul('hukum')], SABTU)).toBeUndefined();
  });
});

describe('ringkasHari', () => {
  const kuliah = [matkul('pagi', [5, '08:00']), matkul('sore', [5, '16:00'])].map((satu) => ({
    ...satu,
    jadwal: satu.jadwal.map((jadwal) => ({ ...jadwal, selesai: jadwal.mulai === '08:00' ? '09:40' : '17:40' })),
  }));

  test('menyebut kuliah yang tersisa dan tugas yang paling mendesak', () => {
    expect(ringkasHari(kuliah, [tugas('a', jumat(7)), tugas('b', jumat(23, 59))], jumat(13))).toBe('1 kuliah lagi, 1 tugas telat');
    expect(ringkasHari(kuliah, [tugas('b', jumat(23, 59))], jumat(7))).toBe('2 kuliah lagi, 1 deadline hari ini');
  });

  test('hari yang kosong disebut santai, yang sudah dikumpulkan tidak dihitung', () => {
    expect(ringkasHari(kuliah, [tugas('a', jumat(7), 'dikumpulkan')], jumat(20))).toBe('Hari ini santai');
  });
});
