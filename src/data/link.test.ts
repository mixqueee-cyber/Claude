import { describe, expect, test } from 'vitest';
import { bacaLink } from './link';

describe('link yang diterima', () => {
  test.each([
    ['https://classroom.google.com/c/abc?x=1#y', 'https://classroom.google.com/c/abc?x=1#y'],
    ['  http://siakad.kampus.ac.id/tugas  ', 'http://siakad.kampus.ac.id/tugas'],
    ['HTTPS://Contoh.ID/Makalah', 'https://contoh.id/Makalah'],
    ['docs.google.com/document/d/1', 'https://docs.google.com/document/d/1'],
    ['contoh.id:8080/a', 'https://contoh.id:8080/a'],
  ])('%s', (masukan, url) => {
    expect(bacaLink(masukan)).toEqual({ url });
  });
});

describe('yang ditolak', () => {
  test.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'file:///etc/passwd',
    'ftp://contoh.id/berkas',
    'mailto:dosen@kampus.ac.id',
  ])('%s, karena bukan http atau https', (masukan) => {
    expect(bacaLink(masukan)).toEqual({ galat: 'Hanya link http dan https yang bisa disimpan.' });
  });

  test.each(['halo', 'dosen@kampus.ac.id', 'https://', 'lihat https://contoh.id ya', 'java\nscript:alert(1)'])(
    '%j, karena belum berupa link',
    (masukan) => {
      expect(bacaLink(masukan)).toEqual({
        galat: 'Ini belum berupa link. Contoh: https://classroom.google.com',
      });
    },
  );

  test('isian kosong', () => {
    expect(bacaLink('   ')).toEqual({ galat: 'Tempel link dulu.' });
  });
});
