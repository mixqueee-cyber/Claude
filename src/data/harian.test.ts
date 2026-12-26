import { describe, expect, test, vi } from 'vitest';
import type { CatatanHarian, Makhluk, Rutinitas } from './tipe';

vi.mock('./firebase', () => ({ db: {} }));
const { berlakuPada, hadiahTugas, hariHarian, kemajuanHari, makananUntuk, makhlukAktif, punyaTelurHadiah, rentetan, saldoKoin, tumbuh } =
  await import('./harian');
const { kunciTanggal } = await import('./tanggal');

const rutinitas = (id: string, lain: Partial<Rutinitas> = {}): Rutinitas => ({
  id, nama: id, stiker: 'air', hari: [1, 2, 3, 4, 5, 6, 7], waktu: 'bebas', bobot: 'sedang', target: 1, arsip: false, pengingat: null, urutan: 1,
  belumTerkirim: false, ...lain,
});
const makhluk = (id: string, lain: Partial<Makhluk> = {}): Makhluk => ({
  id, benih: id, nama: '', menetas: true, didapat: new Date(0), dipilihPada: new Date(0), harga: 0, hiasan: null, belumTerkirim: false, ...lain,
});
const catatan = (id: string, isi: Record<string, number>, untuk = 'awal'): CatatanHarian => ({
  id,
  isi: Object.fromEntries(Object.entries(isi).map(([k, jumlah]) => [k, { jumlah, makanan: jumlah > 0 ? 10 : 0, koin: jumlah > 0 ? 4 : 0, untuk }])),
  bonus: {},
});

// Rabu, 30 Desember 2026.
const RABU = new Date(2026, 11, 30);

test('harinya berganti pukul 03.00, bukan tengah malam', () => {
  expect(kunciTanggal(hariHarian(new Date(2026, 11, 31, 2, 59)))).toBe('2026-12-30');
  expect(kunciTanggal(hariHarian(new Date(2026, 11, 31, 3, 0)))).toBe('2026-12-31');
  expect(kunciTanggal(hariHarian(new Date(2027, 0, 1, 1, 0)))).toBe('2026-12-31');
});

test('makanan dihitung per makhluk, termasuk bonus dari tugas', () => {
  const harian = [catatan('2026-12-29', { a: 1, b: 1 }), { ...catatan('2026-12-30', { a: 1 }, 'lain'), bonus: { tugas_x: { makanan: 30, koin: 10, untuk: 'awal' } } }];
  expect(makananUntuk(harian, 'awal')).toBe(50);
  expect(makananUntuk(harian, 'lain')).toBe(10);
});

test('koin dikurangi belanja dan tidak pernah tampil di bawah nol', () => {
  const harian = [catatan('2026-12-29', { a: 1, b: 1 })];
  expect(saldoKoin(harian, [makhluk('awal')], [])).toBe(8);
  expect(saldoKoin(harian, [makhluk('awal', { harga: 5 })], [{ id: 'pita', harga: 2 }])).toBe(1);
  expect(saldoKoin(harian, [makhluk('awal', { harga: 100 })], [])).toBe(0);
});

test('telur menunggu ditetaskan walaupun makanannya sudah cukup', () => {
  const kenyang = Array.from({ length: 6 }, (_, i) => catatan(`2026-12-2${i}`, { a: 1 }));
  expect(tumbuh(makhluk('awal', { menetas: false }), kenyang)).toMatchObject({ level: 2, tahap: 'telur', siapMenetas: true });
  expect(tumbuh(makhluk('awal', { menetas: false }), kenyang.slice(1))).toMatchObject({ level: 1, siapMenetas: false });
  expect(tumbuh(makhluk('awal'), kenyang)).toMatchObject({ level: 2, tahap: 'bayi', siapMenetas: false });
});

test('telur hadiah hanya sekali untuk setiap makhluk dewasa', () => {
  const banyak: CatatanHarian[] = [{ id: '2026-12-01', isi: { a: { jumlah: 1, makanan: 1260, koin: 0, untuk: 'awal' } }, bonus: {} }];
  expect(punyaTelurHadiah(makhluk('awal'), [makhluk('awal')], banyak)).toBe(true);
  expect(punyaTelurHadiah(makhluk('awal'), [makhluk('awal'), makhluk('hadiah-awal')], banyak)).toBe(false);
  expect(punyaTelurHadiah(makhluk('awal'), [makhluk('awal')], [])).toBe(false);
});

test('yang diberi makan adalah yang terakhir dipilih', () => {
  expect(makhlukAktif([])).toBeUndefined();
  expect(makhlukAktif([makhluk('a', { dipilihPada: new Date(5) }), makhluk('b', { dipilihPada: new Date(9) }), makhluk('c')])?.id).toBe('b');
});

test('tugas yang dikumpulkan tepat waktu memberi lebih banyak', () => {
  const tepat = hadiahTugas({ deadline: new Date(2026, 11, 31) }, RABU).makanan;
  expect(tepat).toBeGreaterThan(hadiahTugas({ deadline: new Date(2026, 11, 29) }, RABU).makanan);
  expect(hadiahTugas({ deadline: null }, RABU).makanan).toBe(tepat);
});

test('kemajuan hanya menghitung kebiasaan yang berlaku hari itu', () => {
  const semua = [rutinitas('a'), rutinitas('b', { target: 8 }), rutinitas('senin', { hari: [1] }), rutinitas('lama', { arsip: true })];
  expect(kemajuanHari(semua, [catatan('2026-12-30', { a: 1, b: 5 })], RABU)).toEqual({ selesai: 1, semua: 2 });
  expect(kemajuanHari(semua, [], RABU)).toEqual({ selesai: 0, semua: 2 });
  expect(berlakuPada(semua[2]!, RABU)).toBe(false);
});

describe('rentetan', () => {
  const hari = (...tanggal: number[]) => tanggal.map((satu) => catatan(`2026-12-${String(satu).padStart(2, '0')}`, { a: 1 }));

  test('hari ini yang belum dikerjakan belum memutus', () => {
    expect(rentetan(rutinitas('a'), hari(27, 28, 29), RABU)).toBe(3);
    expect(rentetan(rutinitas('a'), hari(27, 28, 29, 30), RABU)).toBe(4);
  });

  test('satu hari bolong dimaafkan, dua hari berturut-turut tidak', () => {
    expect(rentetan(rutinitas('a'), hari(26, 27, 29, 30), RABU)).toBe(4);
    expect(rentetan(rutinitas('a'), hari(25, 26, 29, 30), RABU)).toBe(2);
  });

  test('bolong kedua di minggu yang sama memutus', () => {
    expect(rentetan(rutinitas('a'), hari(24, 25, 27, 29, 30), RABU)).toBe(3);
    // Tanggal 21 dan 28 berjarak tujuh hari, jadi keduanya dimaafkan.
    expect(rentetan(rutinitas('a'), hari(19, 20, 22, 23, 24, 25, 26, 27, 29, 30), RABU)).toBe(10);
  });

  test('hari yang bukan jadwalnya dilewati', () => {
    // Senin dan Rabu saja: 28 dan 30 Desember, lalu 21 dan 23.
    expect(rentetan(rutinitas('a', { hari: [1, 3] }), hari(21, 23, 28, 30), RABU)).toBe(4);
  });
});
