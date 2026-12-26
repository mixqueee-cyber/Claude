import { useId } from 'react';
import type { Matkul } from '../data/tipe';
import { gayaWarna } from './Halaman';

/** Nama matkul di atas warnanya. Dipakai untuk menandai milik siapa sebuah tugas atau link. */
export function LabelMatkul({ matkul }: { matkul: Matkul }) {
  return (
    <span
      style={gayaWarna(matkul.warna)}
      className="inline-block max-w-full truncate rounded-kecil bg-linear-to-b from-(--w) to-(--wp) px-1.5 align-bottom text-kecil/[1.35] font-medium text-tinta"
    >
      {matkul.nama}
    </span>
  );
}

const CHIP =
  'tombol warna [--dalam:3px] inline-flex min-h-11 items-center gap-1.5 rounded-sedang px-3.5 text-left font-semibold whitespace-nowrap outline-offset-2';
export const chip = (dipilih: boolean) => `${CHIP} ${dipilih ? 'masuk terpilih' : ''}`;

type Isi = {
  label: string;
  matkul: Matkul[];
  nilai: string | null;
  ubah: (id: string | null) => void;
  /** Tulisan untuk pilihan tanpa matkul. */
  tanpa?: string;
};

/** Memilih satu matkul dengan mengetuk warnanya. */
export function PilihMatkul({ label, matkul, nilai, ubah, tanpa = 'Tanpa matkul' }: Isi) {
  const nama = useId();
  const pilihan = [{ id: null, nama: tanpa, warna: undefined }, ...matkul];
  return (
    // Tanpa min-w-0, nama matkul yang panjang melebarkan fieldset melewati tepi layar.
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {pilihan.map((satu) => (
          <label
            key={satu.id ?? ''}
            style={gayaWarna(satu.warna)}
            className={`${chip(satu.id === nilai)} max-w-full cursor-pointer has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta`}
          >
            <input
              type="radio"
              name={nama}
              checked={satu.id === nilai}
              onChange={() => ubah(satu.id)}
              className="sr-only"
            />
            <span className="truncate">{satu.nama}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
