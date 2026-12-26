import { expect, test } from 'vitest';
import { stikerDari } from './stiker';

test.each([
  ['Statistika Bisnis', 'grafik'],
  ['Pengantar Akuntansi', 'kalkulator'],
  ['Etika Bisnis', 'timbangan'],
  ['Bahasa Inggris Bisnis', 'obrolan'],
  ['Kewirausahaan', 'lampu'],
  ['Kimia Dasar', 'labu'],
  ['Kapita Selekta', 'buku'],
] as const)('%s mendapat stiker %s', (nama, stiker) => {
  expect(stikerDari({ nama, stiker: null })).toBe(stiker);
});

test('pilihan sendiri selalu menang', () => {
  expect(stikerDari({ nama: 'Statistika', stiker: 'hati' })).toBe('hati');
});
