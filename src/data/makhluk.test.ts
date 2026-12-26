import { describe, expect, test } from 'vitest';
import { BADAN, benihBaru, ciri, HIASAN_KEPALA, namaJenis, pertumbuhan, racik } from './makhluk';

const BANYAK = Array.from({ length: 4000 }, (_, i) => racik(`benih-${i}`));
const bagian = (syarat: (w: (typeof BANYAK)[number]) => boolean) => BANYAK.filter(syarat).length / BANYAK.length;

describe('racik', () => {
  test('benih yang sama selalu menjadi makhluk yang sama', () => {
    expect(racik('abc')).toEqual(racik('abc'));
    expect(racik('abc')).not.toEqual(racik('abd'));
  });

  test('semua badan dan hiasan kepala bisa muncul, naga paling sering', () => {
    for (const badan of BADAN) expect(bagian((w) => w.badan === badan)).toBeGreaterThan(0.03);
    for (const kepala of HIASAN_KEPALA) expect(bagian((w) => w.kepala === kepala)).toBeGreaterThan(0.03);
    expect(bagian((w) => w.badan === 'naga' || w.kepala === 'naga')).toBeGreaterThan(0.4);
  });

  test('peluang langka dan ajaib sesuai yang ditulis di aplikasi', () => {
    expect(bagian((w) => w.kelangkaan === 'ajaib')).toBeCloseTo(0.07, 1);
    expect(bagian((w) => w.kelangkaan === 'langka')).toBeCloseTo(0.25, 1);
    expect(BANYAK.every((w) => w.kelangkaan === 'biasa' || w.sayap !== 'tanpa')).toBe(true);
  });

  test('nama dan cirinya terbaca', () => {
    const wujud = { ...racik('x'), badan: 'siput', kepala: 'naga', sayap: 'roket', ekor: 'tanpa', mata: 'satu', pegangan: 'boba' } as const;
    expect(namaJenis(wujud)).toBe('Sipunaga');
    expect(ciri(wujud)).toBe('Badan siput, tanduk naga, ransel roket, satu mata, selalu bawa boba.');
  });
});

describe('benihBaru', () => {
  const urut = () => {
    let i = 0;
    return () => `benih-${i++}`;
  };
  const biasa = BANYAK.map((w, i) => ({ w, benih: `benih-${i}` })).filter(({ w }) => w.kelangkaan === 'biasa');

  test('setelah empat telur biasa, yang kelima dijamin istimewa', () => {
    const lama = biasa.slice(0, 4).map(({ benih }) => benih);
    expect(racik(benihBaru(lama, urut())).kelangkaan).not.toBe('biasa');
  });

  test('jenis yang belum dimiliki didahulukan', () => {
    const lama = biasa.slice(0, 3).map(({ benih }) => benih);
    const jenis = lama.map((satu) => namaJenis(racik(satu)));
    expect(jenis).not.toContain(namaJenis(racik(benihBaru(lama, urut()))));
  });

  test('tidak mencari selamanya', () => {
    expect(benihBaru(['a', 'a', 'a', 'a'], () => biasa[0]!.benih)).toBe(biasa[0]!.benih);
  });
});

describe('pertumbuhan', () => {
  test('level dan tahap naik sesuai makanannya', () => {
    expect(pertumbuhan(0)).toEqual({ level: 1, tahap: 'telur', terisi: 0, butuh: 60 });
    expect(pertumbuhan(59).level).toBe(1);
    expect(pertumbuhan(60)).toEqual({ level: 2, tahap: 'bayi', terisi: 0, butuh: 80 });
    expect(pertumbuhan(360)).toMatchObject({ level: 5, tahap: 'remaja' });
    expect(pertumbuhan(1260)).toMatchObject({ level: 10, tahap: 'dewasa' });
    expect(pertumbuhan(4560)).toMatchObject({ level: 20, tahap: 'bermahkota' });
  });
});
