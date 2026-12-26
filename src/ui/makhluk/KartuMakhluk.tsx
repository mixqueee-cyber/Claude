import { useRef, type CSSProperties, type PointerEvent } from 'react';
import { wujudDari } from '../../data/harian';
import { NAMA_TAHAP, namaJenis, sifat, type Tahap } from '../../data/makhluk';
import type { Makhluk } from '../../data/tipe';
import { SvgMakhluk } from './Makhluk';

type Isi = { makhluk: Pick<Makhluk, 'benih' | 'hiasan'>; nama: string; level: number; tahap: Exclude<Tahap, 'telur'>; className?: string };

const MIRING_PALING_JAUH = 16;

/** Nomor seri yang selalu sama untuk makhluk yang sama. */
const nomorSeri = (benih: string) => String([...benih].reduce((n, huruf) => (n * 31 + huruf.codePointAt(0)!) % 9973, 7) + 1).padStart(4, '0');

/**
 * Kartu koleksi. Mengikuti jari atau kursor, dan kilaunya bergeser seperti kartu hologram: yang biasa hanya mengilap,
 * yang langka berkilau perak, yang ajaib berkilau pelangi.
 */
export function KartuMakhluk({ makhluk, nama, level, tahap, className = '' }: Isi) {
  const ref = useRef<HTMLDivElement>(null);
  const wujud = wujudDari(makhluk);
  const kartu = {
    '--rona': wujud.rona,
    '--rona2': wujud.ronaDua,
  } as CSSProperties;

  function miringkan({ clientX, clientY, currentTarget }: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - left) / width));
    const y = Math.min(1, Math.max(0, (clientY - top) / height));
    const gaya = ref.current!.style;
    gaya.setProperty('--x', `${x * 100}%`);
    gaya.setProperty('--y', `${y * 100}%`);
    gaya.setProperty('--miring-y', `${(x - 0.5) * 2 * MIRING_PALING_JAUH}deg`);
    gaya.setProperty('--miring-x', `${(0.5 - y) * 2 * MIRING_PALING_JAUH}deg`);
    ref.current!.dataset.disentuh = '';
  }
  function lepaskan() {
    const gaya = ref.current!.style;
    for (const satu of ['--x', '--y', '--miring-x', '--miring-y']) gaya.removeProperty(satu);
    delete ref.current!.dataset.disentuh;
  }

  return (
    <div className={`kartu-ruang touch-pan-y select-none ${className}`} onPointerMove={miringkan} onPointerLeave={lepaskan} onPointerCancel={lepaskan}>
      <div ref={ref} className="kartu-holo" data-kelangkaan={wujud.kelangkaan} style={kartu}>
        <div className="kartu-isi">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <span className="min-w-0 truncate text-besar font-extrabold font-stretch-[112%]">{nama}</span>
            <span className="shrink-0 text-kecil font-bold tabular-nums">Lv {level}</span>
          </div>
          <div className="kartu-gambar mt-1.5">
            <SvgMakhluk makhluk={makhluk} tahap={tahap} className="mx-auto w-[74%] pt-7 pb-2" />
          </div>
          <p className="mt-2 flex justify-between gap-2 px-1 text-kecil font-semibold">
            <span>
              {namaJenis(wujud)}, {NAMA_TAHAP[tahap].toLowerCase()}
            </span>
            <span className="capitalize">{wujud.kelangkaan}</span>
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 px-1 text-[0.75rem]/none">
            {sifat(makhluk.benih).map((satu) => (
              <div key={satu.nama} className="flex items-center gap-1.5">
                <dt className="w-9 font-medium">{satu.nama}</dt>
                <dd className="flex-1">
                  <span className="sr-only">{satu.nilai} dari 10</span>
                  <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-tinta/14">
                    <span className="block h-full rounded-full bg-tinta" style={{ width: `${satu.nilai * 10}%` }} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2.5 px-1 text-right text-[0.75rem]/none font-medium text-tinta/75 tabular-nums">#{nomorSeri(makhluk.benih)}</p>
        </div>
        <span aria-hidden="true" className="kartu-foil" />
        <span aria-hidden="true" className="kartu-silau" />
      </div>
    </div>
  );
}
