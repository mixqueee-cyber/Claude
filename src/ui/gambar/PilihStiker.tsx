import { useId } from 'react';
import { Stiker, type NamaStiker } from './Stiker';

const NAMA: Record<NamaStiker, string> = {
  buku: 'Buku',
  grafik: 'Grafik',
  kalkulator: 'Kalkulator',
  timbangan: 'Timbangan',
  obrolan: 'Obrolan',
  lampu: 'Lampu',
  labu: 'Labu kimia',
  atom: 'Atom',
  laptop: 'Laptop',
  palet: 'Palet',
  globe: 'Globe',
  hati: 'Hati',
  air: 'Air minum',
  apel: 'Apel',
  barbel: 'Barbel',
  sepatu: 'Sepatu',
  bulan: 'Bulan',
  pensil: 'Pensil',
  sapu: 'Sapu',
  daun: 'Daun',
  hp: 'HP disimpan',
  bebek: 'Bebek mandi',
};

type Isi<T extends NamaStiker> = { pilihan: readonly T[]; nilai: T; ubah: (stiker: T) => void };

/** Memilih gambar tempel. Bungkus dengan `gayaWarna` untuk warna kotaknya. */
export function PilihStiker<T extends NamaStiker>({ pilihan, nilai, ubah }: Isi<T>) {
  const nama = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-semibold">Stiker</legend>
      <div className="grid grid-cols-6 gap-2 md:grid-cols-12">
        {pilihan.map((satu) => (
          <label
            key={satu}
            title={NAMA[satu]}
            className={`grid aspect-square cursor-pointer place-items-center tombol warna rounded-sedang p-1 outline-offset-2 has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta ${
              satu === nilai ? 'masuk terpilih' : ''
            }`}
          >
            <input
              type="radio"
              name={nama}
              checked={satu === nilai}
              onChange={() => ubah(satu)}
              aria-label={NAMA[satu]}
              className="sr-only"
            />
            <Stiker nama={satu} className="size-10" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
