import { expect, test } from 'vitest';
import { linkUntukDitawarkan } from './tawaran';

const URL = 'https://forms.gle/abc';

test('link yang baru disalin ditawarkan, juga kalau bercampur kalimat', () => {
  expect(linkUntukDitawarkan(URL, [], null)).toBe(URL);
  expect(linkUntukDitawarkan('Isi forms.gle/abc sebelum Jumat', [], null)).toBe(URL);
});

test('yang sudah dijawab tidak ditawarkan lagi, link berikutnya tetap', () => {
  expect(linkUntukDitawarkan(URL, [], URL)).toBeNull();
  expect(linkUntukDitawarkan('https://forms.gle/lain', [], URL)).toBe('https://forms.gle/lain');
});

test('yang sudah tersimpan tidak ditawarkan, walaupun cara menulisnya berbeda', () => {
  expect(linkUntukDitawarkan('forms.gle/abc', ['https://contoh.id/', URL], null)).toBeNull();
  expect(linkUntukDitawarkan('Https://Forms.gle/abc', [URL], null)).toBeNull();
});

test.each([null, '', 'rahasia123', 'halo.ini', 'dosen@kampus.ac.id', 'content://media/1'])(
  'selain link diabaikan: %j',
  (tersalin) => {
    expect(linkUntukDitawarkan(tersalin, [], null)).toBeNull();
  },
);
