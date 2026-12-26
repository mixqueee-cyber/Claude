import { describe, expect, test } from 'vitest';
import type { Matkul, Tugas } from '../../data/tipe';
import { matkulBertugas, saringTugas, urutkanTerkumpul } from './daftar';

const tugas = (id: string, sisa: Partial<Tugas> = {}): Tugas => ({
  id,
  judul: id,
  matkulId: null,
  deadline: null,
  status: 'belum',
  dikumpulkanPada: null, langkah: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
  ...sisa,
});

const idDari = (daftar: { id: string }[]) => daftar.map(({ id }) => id);

const SEMUA = [
  tugas('a', { matkulId: 'etika' }),
  tugas('b', { matkulId: 'etika', status: 'dikerjakan' }),
  tugas('c', { matkulId: 'etika', status: 'dikumpulkan' }),
  tugas('d', { status: 'dikerjakan' }),
];

describe('saringTugas', () => {
  test.each([
    ['aktif', null, ['a', 'b', 'd']],
    ['belum', null, ['a']],
    ['dikerjakan', null, ['b', 'd']],
    ['dikumpulkan', null, ['c']],
    ['aktif', 'etika', ['a', 'b']],
    ['dikerjakan', 'etika', ['b']],
    ['aktif', 'hukum', []],
  ] as const)('status %s, matkul %s', (status, matkulId, hasil) => {
    expect(idDari(saringTugas(SEMUA, status, matkulId))).toEqual(hasil);
  });
});

test('matkulBertugas hanya berisi matkul yang punya tugas, termasuk yang semuanya sudah dikumpulkan', () => {
  const matkul = ['etika', 'hukum', 'kalkulus'].map((id) => ({ id }) as Matkul);
  expect(idDari(matkulBertugas(matkul, [...SEMUA, tugas('e', { matkulId: 'kalkulus', status: 'dikumpulkan' })]))).toEqual([
    'etika',
    'kalkulus',
  ]);
});

test('yang sudah dikumpulkan diurutkan dari deadline terbaru, tanpa deadline paling akhir', () => {
  const pada = (hari: number) => new Date(2026, 11, hari, 23, 59);
  const daftar = [
    tugas('tanpa 2'),
    tugas('lama', { deadline: pada(2) }),
    tugas('tanpa 1'),
    tugas('baru', { deadline: pada(20) }),
  ];
  expect(idDari(urutkanTerkumpul(daftar))).toEqual(['baru', 'lama', 'tanpa 1', 'tanpa 2']);
});
