import { describe, expect, test } from 'vitest';
import { bandingkan, gabungCatatan } from './bandingkan';

const SOAL = { label: 'Soal', url: 'https://contoh.id/soal' };
const DOCS = { label: 'Docs', url: 'https://contoh.id/docs' };
const DRIVE = { label: 'Drive', url: 'https://contoh.id/drive' };
const AWAL = { judul: 'Makalah', deadline: new Date(2026, 11, 26), link: [SOAL, DOCS], catatan: '' };

describe('bandingkan', () => {
  test('isi yang sama tidak menghasilkan perubahan, walaupun objeknya berbeda', () => {
    expect(bandingkan(AWAL, structuredClone(AWAL))).toEqual({ kolom: {}, daftar: {} });
  });

  test('kolom biasa ditulis utuh, hanya yang berubah', () => {
    expect(bandingkan(AWAL, { ...AWAL, judul: 'Makalah final' })).toEqual({
      kolom: { judul: 'Makalah final' },
      daftar: {},
    });
  });

  test('daftar hanya menghasilkan yang dibuang dan yang ditambah', () => {
    const baru = { ...AWAL, link: [{ ...SOAL, label: 'Soal UTS' }, DOCS, DRIVE] };
    expect(bandingkan(AWAL, baru).daftar).toEqual({
      link: { buang: [SOAL], tambah: [{ ...SOAL, label: 'Soal UTS' }, DRIVE] },
    });
  });
});

describe('gabungCatatan', () => {
  test('memakai ketikan sendiri kalau catatannya tidak berubah di tempat lain', () => {
    expect(gabungCatatan('lama', 'baru', 'lama')).toBe('baru');
    expect(gabungCatatan('lama', 'sama', 'sama')).toBe('sama');
  });

  test('menyimpan kedua versi kalau berubah di dua tempat', () => {
    const hasil = gabungCatatan('lama', 'dari HP', 'dari laptop');
    expect(hasil).toContain('dari HP');
    expect(hasil).toContain('dari laptop');
  });

  test('tidak mengulang isi yang sudah ada di ketikan', () => {
    expect(gabungCatatan('a', 'a\nb\nc', 'a\nb')).toBe('a\nb\nc');
  });
});
