import { expect, test } from 'vitest';
import { kolomBerubah, type IsiForm } from './kolomBerubah';

const AWAL: IsiForm = {
  judul: 'Makalah',
  matkulId: 'etika',
  deadline: new Date(2026, 11, 26, 23, 59),
  link: [{ label: 'Soal', url: 'https://contoh.id/a' }],
  catatan: '',
};

test('isi yang sama tidak menghasilkan perubahan, walaupun objeknya berbeda', () => {
  expect(kolomBerubah(AWAL, structuredClone(AWAL))).toEqual({});
});

test('hanya kolom yang diubah yang ikut ditulis', () => {
  expect(kolomBerubah(AWAL, { ...AWAL, judul: 'Makalah final', deadline: null })).toEqual({
    judul: 'Makalah final',
    deadline: null,
  });
  const link = [...AWAL.link, { label: 'Google Docs', url: 'https://docs.google.com/document/d/1' }];
  expect(kolomBerubah(AWAL, { ...AWAL, link })).toEqual({ link });
});
