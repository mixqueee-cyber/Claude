import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { wujudDari } from '../../data/harian';
import { namaJenis } from '../../data/makhluk';
import type { Makhluk } from '../../data/tipe';
import { getar } from '../../perangkat/getar';
import { KartuMakhluk } from '../../ui/makhluk/KartuMakhluk';
import { SvgMakhluk } from '../../ui/makhluk/Makhluk';
import { Tombol } from '../../ui/Tombol';

const KETUKAN = 3;
const LAMA_PECAH = 650;

const AJAKAN = ['Ketuk telurnya!', 'Lagi!', 'Sekali lagi!'];

const SERPIHAN = Array.from({ length: 16 }, (_, i) => {
  const sudut = (i / 16) * Math.PI * 2 + (i % 3) * 0.2;
  const jauh = 130 + ((i * 53) % 110);
  return {
    '--x': `${Math.round(Math.cos(sudut) * jauh)}px`,
    '--y': `${Math.round(Math.sin(sudut) * jauh)}px`,
    '--putar': `${(i * 131) % 720}deg`,
  } as CSSProperties;
});

type Isi = { makhluk: Makhluk; level: number; menetas: () => void; selesai: () => void };

/** Layar penuh saat telur menetas: diketuk tiga kali, pecah, lalu kartunya muncul. */
export function Penetasan({ makhluk, level, menetas, selesai }: Isi) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ketukan, setKetukan] = useState(0);
  const [terbuka, setTerbuka] = useState(makhluk.menetas);
  const wujud = wujudDari(makhluk);
  const pecah = ketukan >= KETUKAN;

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  useEffect(() => {
    if (!pecah || terbuka) return;
    menetas();
    getar([30, 40, 90]);
    const pewaktu = setTimeout(() => setTerbuka(true), LAMA_PECAH);
    return () => clearTimeout(pewaktu);
  }, [pecah]);

  return (
    <dialog
      ref={ref}
      aria-label="Menetaskan telur"
      onClose={selesai}
      className="penetasan m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden text-kertas"
      data-kelangkaan={terbuka ? wujud.kelangkaan : undefined}
      style={{ '--rona': wujud.rona, '--rona2': wujud.ronaDua } as CSSProperties}
    >
      <span aria-hidden="true" className={`sinar ${pecah ? 'terang' : ''}`} />
      {pecah && <span aria-hidden="true" className="kilat" />}
      <div className="relative flex h-full flex-col items-center justify-center gap-7 px-6 pb-[env(safe-area-inset-bottom)]">
        {terbuka ? (
          <>
            <p role="status" className="muncul text-center text-besar font-bold">
              {namaJenis(wujud)} menetas!
              {wujud.kelangkaan !== 'biasa' && <span className="block text-judul font-extrabold uppercase font-stretch-[122%]">{wujud.kelangkaan}</span>}
            </p>
            <KartuMakhluk makhluk={makhluk} nama={namaJenis(wujud)} level={level} tahap="bayi" className="kartu-datang w-64 text-tinta" />
            <Tombol className="muncul min-w-40" onClick={() => ref.current?.close()}>
              Rawat dia
            </Tombol>
          </>
        ) : (
          <>
            <p role="status" className="text-center text-judul font-extrabold font-stretch-[118%]">
              {pecah ? 'Krak!' : AJAKAN[ketukan]}
            </p>
            <button
              type="button"
              autoFocus
              aria-label={`Ketuk telur, ${ketukan} dari ${KETUKAN}`}
              disabled={pecah}
              onClick={() => {
                getar(18 + ketukan * 14);
                setKetukan(ketukan + 1);
              }}
              className="relative w-64 rounded-full outline-none"
            >
              <span key={ketukan} className={`block ${pecah ? 'telur-pecah' : ketukan > 0 ? 'telur-diketuk' : 'gambar-halaman'}`}>
                <SvgMakhluk makhluk={makhluk} tahap="telur" retak={ketukan === 0 ? 0 : ketukan === 1 ? 1 : 2} className="w-full" />
              </span>
              {pecah &&
                SERPIHAN.map((gaya, i) => <span key={i} aria-hidden="true" className="serpihan-telur" style={gaya} />)}
            </button>
            <span aria-hidden="true" className="flex gap-2.5">
              {Array.from({ length: KETUKAN }, (_, i) => (
                <span key={i} className={`size-3 rounded-full transition-[scale,background-color] ${i < ketukan ? 'scale-125 bg-kertas' : 'bg-kertas/30'}`} />
              ))}
            </span>
          </>
        )}
      </div>
    </dialog>
  );
}
