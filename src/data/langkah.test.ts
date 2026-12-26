import { expect, test, vi } from 'vitest';
import { bacaTugas } from './baca';
import type { IsiTugas } from './tipe';

vi.mock('./firebase', () => ({ db: {} }));
vi.mock('./koleksi', () => ({ idBaru: () => 'id', dokumen: () => ({}) }));
const { hitungLangkah, keDokumenTugas, langkahBaru, pecahLangkah } = await import('./langkah');

const LANGKAH = [
  { id: 'a', teks: 'Cari jurnal', selesai: true, urutan: 1 },
  { id: 'b', teks: 'Tulis bab 1', selesai: false, urutan: 2 },
];

test('langkah kembali sama setelah disimpan dan dibaca', () => {
  const isi = { judul: 'Makalah', langkah: LANGKAH } as IsiTugas;
  expect(bacaTugas('x', keDokumenTugas(isi)).langkah).toEqual(LANGKAH);
});

test('langkah yang rusak atau tinggal sebagian dilewati', () => {
  const langkah = { b: { teks: 'Kedua', selesai: true, urutan: 2 }, a: { teks: 'Pertama', urutan: 1 }, c: { selesai: true }, d: null };
  expect(bacaTugas('x', { judul: 'T', langkah }).langkah.map(({ teks, selesai }) => [teks, selesai])).toEqual([
    ['Pertama', false],
    ['Kedua', true],
  ]);
  expect(bacaTugas('x', { judul: 'Tugas versi lama' }).langkah).toEqual([]);
});

test('beberapa baris yang ditempel menjadi beberapa langkah', () => {
  expect(pecahLangkah('- Cari jurnal\n\n2. Tulis bab 1\n• [ ] Revisi\n  3 paragraf penutup ')).toEqual([
    'Cari jurnal',
    'Tulis bab 1',
    'Revisi',
    '3 paragraf penutup',
  ]);
});

test('langkah baru selalu di urutan terakhir', () => {
  expect(langkahBaru('u', 'Revisi\nKumpulkan', LANGKAH).map(({ teks, urutan }) => [teks, urutan])).toEqual([
    ['Revisi', 3],
    ['Kumpulkan', 4],
  ]);
  expect(langkahBaru('u', '   ', LANGKAH)).toEqual([]);
});

test('kemajuan dihitung dari yang sudah dicentang', () => {
  expect(hitungLangkah({ langkah: LANGKAH })).toEqual({ selesai: 1, semua: 2 });
});
