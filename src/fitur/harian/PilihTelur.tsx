import { useState } from 'react';
import { ambilTelur, ID_AWAL } from '../../data/harian';
import { benihBaru } from '../../data/makhluk';
import { useData } from '../../data/PenyediaData';
import { langitSekarang } from '../../ui/gambar/Pemandangan';
import { Halaman } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { SvgMakhluk } from '../../ui/makhluk/Makhluk';

/** Layar pertama di Harian: tiga telur, pilih satu. */
export function PilihTelur() {
  const { uid } = useData();
  const tulis = useTulis();
  const [telur] = useState(() => {
    const semua: string[] = [];
    for (let i = 0; i < 3; i++) semua.push(benihBaru(semua));
    return semua;
  });

  return (
    <Halaman judul="Harian" warna="telang" pemandangan={langitSekarang(new Date())} keterangan="Pilih satu telur untuk dirawat">
      <div className="muncul max-w-xl">
        <p className="mb-5">
          Di dalamnya ada makhluk aneh, tidak ada yang tahu bentuknya. Ia makan dari kebiasaan yang kamu kerjakan setiap hari,
          juga dari tugas kuliah yang kamu selesaikan.
        </p>
        <ul className="grid grid-cols-3 gap-2.5 md:gap-4">
          {telur.map((benih, nomor) => (
            <li key={benih} className="muncul">
              <button
                type="button"
                onClick={() => tulis(ambilTelur(uid, ID_AWAL, benih, 0, true))}
                className="tombol warna block w-full rounded-besar px-1 pt-2 pb-3.5 [--w:var(--color-telang)] [--wp:var(--pekat-telang)]"
              >
                <SvgMakhluk makhluk={{ benih, hiasan: null }} tahap="telur" className="w-full" />
                <span className="font-semibold">Telur {nomor + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Halaman>
  );
}
