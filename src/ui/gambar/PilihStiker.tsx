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
      <div className="grid grid-cols-6 gap-1.5 md:grid-cols-12">
        {pilihan.map((satu) => (
          <label
            key={satu}
            title={NAMA[satu]}
            className={`grid aspect-square cursor-pointer place-items-center rounded-sedang bg-(--w) p-1 outline-offset-2 transition-[scale] has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta active:scale-90 ${
              satu === nilai ? 'inset-ring-[2.5px] inset-ring-tinta' : ''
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
