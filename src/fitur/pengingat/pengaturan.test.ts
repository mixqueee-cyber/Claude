import { beforeEach, expect, test, vi } from 'vitest';
import { bacaPengaturan, simpanPengaturan } from './pengaturan';

const BAWAAN = { aktif: true, ringkasanPagi: true, jamRingkasan: '06:30' };
const KUNCI = 'caridut.pengingat';

let isi: Map<string, string>;

beforeEach(() => {
  isi = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (kunci: string) => isi.get(kunci) ?? null,
    setItem: (kunci: string, nilai: string) => void isi.set(kunci, nilai),
  });
});

test('bawaannya menyala, ringkasan pukul 06.30', () => {
  expect(bacaPengaturan()).toEqual(BAWAAN);
});

test('perubahan disimpan tanpa mengubah pengaturan lain', () => {
  simpanPengaturan({ jamRingkasan: '07:15' });
  simpanPengaturan({ aktif: false });
  expect(bacaPengaturan()).toEqual({ aktif: false, ringkasanPagi: true, jamRingkasan: '07:15' });
  expect(JSON.parse(isi.get(KUNCI)!)).toEqual(bacaPengaturan());
});

test.each(['', 'bukan json', 'null', '5', '[]', '"teks"'])('simpanan rusak %j kembali ke bawaan', (rusak) => {
  isi.set(KUNCI, rusak);
  expect(bacaPengaturan()).toEqual(BAWAAN);
});

test('hanya bagian yang rusak yang kembali ke bawaan', () => {
  isi.set(KUNCI, JSON.stringify({ aktif: 'ya', ringkasanPagi: false, jamRingkasan: '25:00' }));
  expect(bacaPengaturan()).toEqual({ aktif: true, ringkasanPagi: false, jamRingkasan: '06:30' });
});

test('jam yang tidak sah tidak menggantikan jam yang tersimpan', () => {
  simpanPengaturan({ jamRingkasan: '07:15' });
  simpanPengaturan({ jamRingkasan: '' });
  expect(bacaPengaturan().jamRingkasan).toBe('07:15');
});

test('objeknya sama selama isinya belum berubah, supaya React tidak menggambar ulang', () => {
  const semula = bacaPengaturan();
  expect(bacaPengaturan()).toBe(semula);
  simpanPengaturan({ ringkasanPagi: false });
  expect(bacaPengaturan()).not.toBe(semula);
});
