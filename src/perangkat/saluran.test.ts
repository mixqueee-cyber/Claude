import { expect, test, vi } from 'vitest';
import { buatSaluran } from './saluran';

function siapkan() {
  let kirim: (isi: string) => void = () => {};
  const pasang = vi.fn((teruskan: (isi: string) => void) => void (kirim = teruskan));
  return { pasang, dengarkan: buatSaluran(pasang), kirim: (isi: string) => kirim(isi) };
}

test('peristiwa sampai ke penerima, dan berhenti setelah dilepas', () => {
  const { dengarkan, kirim } = siapkan();
  const terima = vi.fn();
  const lepas = dengarkan(terima);
  kirim('a');
  lepas();
  kirim('b');
  expect(terima.mock.calls).toEqual([['a']]);
});

test('peristiwa yang datang saat komponen dipasang ulang menunggu, lalu diterima sekali', () => {
  const { dengarkan, kirim, pasang } = siapkan();
  const pertama = vi.fn();
  const kedua = vi.fn();
  dengarkan(pertama)();
  kirim('a');
  const lepas = dengarkan(kedua);
  lepas();
  dengarkan(kedua);
  expect(pertama).not.toHaveBeenCalled();
  expect(kedua.mock.calls).toEqual([['a']]);
  expect(pasang).toHaveBeenCalledTimes(1);
});

test('pelepasan yang terlambat tidak memutus penerima yang baru', () => {
  const { dengarkan, kirim } = siapkan();
  const baru = vi.fn();
  const lepasLama = dengarkan(vi.fn());
  dengarkan(baru);
  lepasLama();
  kirim('a');
  expect(baru).toHaveBeenCalledWith('a');
});
