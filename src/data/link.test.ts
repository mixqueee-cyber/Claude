import { describe, expect, test } from 'vitest';
import { bacaLink, cariLink } from './link';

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

describe('mencari link di dalam teks', () => {
  test.each([
    ['link saja', 'https://forms.gle/abc', 'https://forms.gle/abc'],
    ['di tengah kalimat', 'Isi presensi di https://forms.gle/abc ya, paling lambat besok', 'https://forms.gle/abc'],
    ['di baris sendiri', 'Tugas minggu 12:\nhttps://classroom.google.com/c/abc\nTerima kasih', 'https://classroom.google.com/c/abc'],
    ['menempel pada kata', 'Link:https://zoom.us/j/123?pwd=x', 'https://zoom.us/j/123?pwd=x'],
    ['huruf besar dari papan ketik HP', 'Https://forms.gle/AbC', 'https://forms.gle/AbC'],
    ['karakter tak terlihat', '\u200ehttps://forms.gle/abc\u200b lihat', 'https://forms.gle/abc'],
    ['yang pertama dari beberapa', 'Materi drive.google.com/a dan https://forms.gle/b', 'https://drive.google.com/a'],
    ['yang pertama rusak', 'https:// forms.gle/abc', 'https://forms.gle/abc'],
  ])('%s', (_kasus, teks, url) => {
    expect(cariLink(teks)).toBe(url);
  });

  test.each([
    ['titik', 'Kumpulkan di https://forms.gle/abc.', 'https://forms.gle/abc'],
    ['tanda tanya', 'Sudah buka https://forms.gle/abc?', 'https://forms.gle/abc'],
    ['elipsis', 'https://forms.gle/abc... nanti', 'https://forms.gle/abc'],
    ['kutip', '"https://forms.gle/abc"', 'https://forms.gle/abc'],
    ['kurung', '(https://forms.gle/abc)', 'https://forms.gle/abc'],
    ['kurung lalu koma', 'Form (https://forms.gle/abc), diisi besok', 'https://forms.gle/abc'],
    ['kurung siku Markdown', '[https://forms.gle/abc](https://forms.gle/abc)', 'https://forms.gle/abc'],
    ['kurung sudut', '<https://forms.gle/abc>', 'https://forms.gle/abc'],
    ['emoji', 'https://forms.gle/abc\u{1F64F}\u{1F3FB}', 'https://forms.gle/abc'],
    ['tebal WhatsApp', '*Link: https://forms.gle/abc*', 'https://forms.gle/abc'],
    ['miring WhatsApp', '_Link: https://forms.gle/abc_', 'https://forms.gle/abc'],
  ])('%s di ujungnya tidak ikut', (_kasus, teks, url) => {
    expect(cariLink(teks)).toBe(url);
  });

  test.each([
    'https://id.wikipedia.org/wiki/Etika_(filsafat)',
    'https://youtu.be/abcdefghij_',
    'https://youtu.be/abcdefghij-',
    'https://www.tiktok.com/@kampus/video/1',
    'https://contoh.id/cari?a[]=1&b=2,3',
  ])('%s tetap utuh', (url) => {
    expect(cariLink(`Lihat ${url} ya`)).toBe(url);
    expect(cariLink(url)).toBe(url);
  });

  test('garis bawah di ujung link tidak dianggap penutup huruf miring di tempat lain', () => {
    const url = 'https://drive.google.com/open?id=1a2b_';
    expect(cariLink(`_Deadline: Jumat_\n${url}`)).toBe(url);
    expect(cariLink(`_Materi:_ ${url}`)).toBe(url);
  });

  test.each([
    ['Isi forms.gle/abc sebelum Jumat', 'https://forms.gle/abc'],
    ['presensi: bit.ly/uas-bisnis', 'https://bit.ly/uas-bisnis'],
    ['S.id/uasbisnis', 'https://s.id/uasbisnis'],
    ['BIT.LY/UAS', 'https://bit.ly/UAS'],
    ['Daftar di siakad.kampus.ac.id.', 'https://siakad.kampus.ac.id/'],
    ['(www.contoh.com)', 'https://www.contoh.com/'],
    ['tiktok.com/@kampus', 'https://tiktok.com/@kampus'],
    ['_siakad.kampus.ac.id_', 'https://siakad.kampus.ac.id/'],
    ['contoh.id:8080/a', 'https://contoh.id:8080/a'],
  ])('domain tanpa https: %s', (teks, url) => {
    expect(cariLink(teks)).toBe(url);
  });

  test.each([
    'halo.ini tugasnya',
    'Besok dikumpulkan.Jangan telat',
    'kelasnya besok.info lengkap menyusul',
    'kumpul.ke dosen langsung',
    'bisa.ga papa',
    'Link zoom.ID meeting 812 345',
    'Budi Santoso, S.Si., M.Si., M.Com.',
    'No.HP/WA 0812 3456 7890',
    'No.ID/NIM kelompok',
    'atau.ini/itu',
    'makalah.pdf dan catatan.md',
    'pukul 23.59, Rp50.000, versi 2.0/3',
    'budi.id@gmail.com',
    'dosen@uin-suka.ac.id',
    'mailto:dosen@kampus.ac.id',
    'ftp://contoh.id/berkas',
    'javascript:alert(1)',
    'https://',
    '',
  ])('bukan link: %s', (teks) => {
    expect(cariLink(teks)).toBeNull();
  });
});
