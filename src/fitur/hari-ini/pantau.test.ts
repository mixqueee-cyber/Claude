import { describe, expect, test } from 'vitest';
import type { CatatanHarian, Matkul, Rutinitas, Tugas } from '../../data/tipe';
import { bebanKeDepan, petaKebiasaan, ringkasMatkul, simpulanBeban, simpulanKebiasaan, simpulanTugas, tugasPerMinggu } from './pantau';

// Rabu, 30 Desember 2026, siang.
const KINI = new Date(2026, 11, 30, 13, 0);
const pada = (tanggal: number, jam = 12, bulan = 11) => new Date(2026, bulan, tanggal, jam);

const tugas = (id: string, lain: Partial<Tugas>) =>
  ({ id, judul: id, matkulId: null, deadline: null, status: 'belum', dikumpulkanPada: null, langkah: [], link: [], catatan: '', belumTerkirim: false, ...lain }) as Tugas;
const beres = (id: string, dikumpulkanPada: Date | null, deadline: Date | null = null) => tugas(id, { status: 'dikumpulkan', dikumpulkanPada, deadline });

describe('tugas per minggu', () => {
  test('dibagi per Senin, dengan yang telat dipisah', () => {
    const hasil = tugasPerMinggu(
      [beres('a', pada(28), pada(29)), beres('b', pada(29), pada(28)), beres('c', pada(27)), beres('lama', pada(1, 12, 9)), tugas('belum', {})],
      KINI,
      2,
    );
    expect(hasil.map(({ mulai, tepat, telat }) => [mulai.getDate(), tepat, telat])).toEqual([[21, 1, 0], [28, 1, 1]]);
    expect(simpulanTugas(hasil)).toBe('2 dari 3 tugas dikumpulkan tepat waktu.');
  });

  test('tugas lama yang waktunya tidak tercatat tidak ditebak', () => {
    expect(simpulanTugas(tugasPerMinggu([beres('a', null, pada(29))], KINI))).toBe('Belum ada tugas yang tercatat dikumpulkan.');
    expect(simpulanTugas(tugasPerMinggu([beres('a', pada(28))], KINI))).toBe('Semua 1 tugas dikumpulkan tepat waktu.');
  });
});

describe('beban ke depan', () => {
  const sibuk = [tugas('a', { deadline: pada(31, 8) }), tugas('b', { deadline: pada(31, 23) }), tugas('c', { deadline: pada(30, 23) })];

  test('hanya yang belum dikumpulkan dan belum lewat', () => {
    const hasil = bebanKeDepan([...sibuk, tugas('lewat', { deadline: pada(30, 9) }), beres('d', pada(29), pada(31))], KINI);
    expect(hasil).toHaveLength(14);
    expect(hasil.map((satu) => satu.tugas.length).slice(0, 3)).toEqual([1, 2, 0]);
  });

  test('kesimpulannya menyebut hari yang paling padat', () => {
    expect(simpulanBeban(bebanKeDepan(sibuk, KINI), KINI)).toBe('Besok paling padat: 2 deadline.');
    expect(simpulanBeban(bebanKeDepan(sibuk.slice(1), KINI), KINI)).toBe('2 deadline, tidak ada yang menumpuk di hari yang sama.');
    expect(simpulanBeban(bebanKeDepan([], KINI), KINI)).toBe('Belum ada deadline dalam dua minggu ke depan.');
    const jauh = [1, 2].map((n) => tugas(`j${n}`, { deadline: new Date(2027, 0, 4, 10 + n) }));
    expect(simpulanBeban(bebanKeDepan(jauh, KINI), KINI)).toBe('Senin, 4 Jan 2027, paling padat: 2 deadline.');
  });
});

describe('peta kebiasaan', () => {
  const rutinitas = (id: string, lain: Partial<Rutinitas> = {}) =>
    ({ id, nama: id, hari: [1, 2, 3, 4, 5, 6, 7], target: 1, arsip: false, pengingat: null, ...lain }) as Rutinitas;
  const catatan = (tanggal: string, ...id: string[]) =>
    ({ id: tanggal, isi: Object.fromEntries(id.map((satu) => [satu, { jumlah: 1, makanan: 0, koin: 0, untuk: '' }])), bonus: {} }) as CatatanHarian;
  const sel = (peta: ReturnType<typeof petaKebiasaan>, tanggal: number) => {
    const { selesai, semua, keadaan } = peta.flat().find((satu) => satu.tanggal.getDate() === tanggal)!;
    return [keadaan, selesai, semua];
  };

  test('kebiasaan baru tidak merusak hari sebelum ia ada', () => {
    const harian = [catatan('2026-12-28', 'lama'), catatan('2026-12-29', 'lama', 'baru')];
    const peta = petaKebiasaan([rutinitas('lama'), rutinitas('baru')], harian, KINI, 1);
    expect(peta.flat()).toHaveLength(7);
    expect(sel(peta, 28)).toEqual(['ada', 1, 1]);
    expect(sel(peta, 29)).toEqual(['ada', 2, 2]);
    expect(sel(peta, 30)).toEqual(['ada', 0, 2]);
    expect(sel(peta, 31)).toEqual(['nanti', 0, 0]);
  });

  test('yang sudah dihentikan hanya muncul di hari ia dikerjakan', () => {
    const peta = petaKebiasaan([rutinitas('a', { arsip: true })], [catatan('2026-12-28', 'a')], KINI, 1);
    expect(sel(peta, 28)).toEqual(['ada', 1, 1]);
    expect(sel(peta, 29)).toEqual(['kosong', 0, 0]);
  });

  test('kesimpulan menunggu data yang cukup dan tidak menilai hari ini', () => {
    const satu = [rutinitas('a')];
    expect(simpulanKebiasaan(petaKebiasaan(satu, [catatan('2026-12-29', 'a')], KINI))).toContain('Catat beberapa hari dulu');
    const harian = ['26', '27', '29'].map((t) => catatan(`2026-12-${t}`, 'a'));
    expect(simpulanKebiasaan(petaKebiasaan(satu, harian, KINI))).toBe('75% kebiasaan tercapai, dan 3 hari beres semuanya.');
  });
});

test('ringkasan matkul diurutkan dari tugas terbanyak, yang kosong tidak ikut', () => {
  const matkul = ['a', 'b', 'c'].map((id) => ({ id, nama: id }) as Matkul);
  const langkah = [true, false].map((selesai, i) => ({ id: `${i}`, teks: 'x', selesai, urutan: i }));
  const hasil = ringkasMatkul(matkul, [tugas('1', { matkulId: 'a' }), tugas('2', { matkulId: 'b', langkah }), tugas('3', { matkulId: 'b' }), { ...beres('4', pada(28)), matkulId: 'c' }]);
  expect(hasil.map((satu) => [satu.matkul.id, satu.aktif, satu.selesai, satu.semua])).toEqual([['b', 2, 1, 2], ['a', 1, 0, 0]]);
});
