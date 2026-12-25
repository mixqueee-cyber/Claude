import { expect, test } from 'vitest';
import { hostRapi, namaLink } from './namaLink';

test.each([
  ['https://classroom.google.com/c/abc', 'Google Classroom'],
  ['https://docs.google.com/document/d/1', 'Google Docs'],
  ['https://docs.google.com/spreadsheets/d/1', 'Google Sheets'],
  ['https://docs.google.com/presentation/d/1', 'Google Slides'],
  ['https://docs.google.com/forms/d/1', 'Google Form'],
  ['https://forms.gle/abc', 'Google Form'],
  ['https://drive.google.com/drive/folders/1', 'Google Drive'],
  ['https://us02web.zoom.us/j/1', 'Zoom'],
  ['https://youtu.be/abc', 'YouTube'],
  ['https://www.siakad.kampus.ac.id/tugas', 'siakad.kampus.ac.id'],
  ['https://bukanzoom.us/j/1', 'bukanzoom.us'],
])('%s', (url, nama) => {
  expect(namaLink(url)).toBe(nama);
});

test('hostRapi membuang www', () => {
  expect(hostRapi('https://www.contoh.id/a')).toBe('contoh.id');
});
