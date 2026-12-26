import { useEffect, useRef, useState } from 'react';
import { makananUntuk, makhlukAktif, saldoKoin, tumbuh, ubahMakhluk, wujudDari } from '../../data/harian';
import { NAMA_TAHAP, namaJenis } from '../../data/makhluk';
import { useData } from '../../data/PenyediaData';
import type { Makhluk } from '../../data/tipe';
import { getar } from '../../perangkat/getar';
import { GambarKoin, GambarMakanan, Pulau } from '../../ui/gambar/Benda';
import { useKabar, useTulis } from '../../ui/Kabar';
import { PotretMakhluk } from '../../ui/makhluk/Makhluk';
import { useSekarang } from '../../data/waktu';
import { langitSekarang, Surya } from '../../ui/gambar/Pemandangan';
import { Tombol } from '../../ui/Tombol';
import { bandingkanLevel } from './levelTerakhir';
import { Penetasan } from './Penetasan';

export const namaMakhluk = (makhluk: Makhluk) =>
  makhluk.nama || (makhluk.menetas ? namaJenis(wujudDari(makhluk)) : 'Telur misterius');

/** Makhluk yang sedang diberi makan, berdiri di pita halaman Harian. */
export function Panggung() {
  const { uid, harian, makhluk, hiasan } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const aktif = makhlukAktif(makhluk)!;
  const { level, tahap, terisi, butuh, siapMenetas } = tumbuh(aktif, harian);
  const [menetaskan, setMenetaskan] = useState(false);
  const langit = langitSekarang(useSekarang());
  const tambahan = useTambahan(aktif.id, makananUntuk(harian, aktif.id));
  const [sentuhan, setSentuhan] = useState(0);
  // Mengunyah hanya untuk makanan yang baru masuk, bukan diulang setiap kali makhluknya disentuh.
  const [sentuhanTerakhir, setSentuhanTerakhir] = useState(0);

  useEffect(() => {
    if (!aktif.menetas || !bandingkanLevel(aktif.id, level)) return;
    kabari({ teks: `${namaMakhluk(aktif)} naik ke level ${level}! Sekarang ${NAMA_TAHAP[tahap].toLowerCase()}.`, rayakan: true });
  }, [aktif, level, tahap, kabari]);

  return (
    <div className="mt-1 mb-3 flex max-w-xl items-end gap-3 md:gap-8">
      <div className="mengapung relative -ml-2 w-42 shrink-0 pb-9 md:ml-0 md:w-52">
        <Surya nama={langit} className="absolute -top-1 -left-[2%] w-[72%]" />
        <Pulau className="absolute bottom-0 -left-[7%] w-[114%]" />
        <div
          key={`${aktif.menetas}-${tambahan.nomor}-${sentuhan}`}
          className={`relative ${tambahan.nomor > sentuhanTerakhir ? 'kunyah' : sentuhan > 0 ? 'senang' : 'gambar-halaman'}`}
          onClick={() => {
            setSentuhanTerakhir(tambahan.nomor);
            setSentuhan(sentuhan + 1);
            getar(10);
          }}
        >
          <PotretMakhluk makhluk={aktif} harian={harian} className="block w-full" />
        </div>
        {tambahan.jumlah > 0 && (
          <span key={tambahan.nomor} aria-hidden="true" className="pointer-events-none">
            <GambarMakanan className="jatuh-makan absolute top-0 left-1/2 -ml-6 size-12" />
            <span className="naik-hilang absolute top-3 right-0 rounded-full bg-kertas px-2.5 py-0.5 font-extrabold text-tinta shadow-[0_4px_10px_rgb(34_38_80/0.3)]">
              +{tambahan.jumlah}
            </span>
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 pb-3">
        <h2 className="text-besar font-extrabold font-stretch-[112%]">
          <a href={`#/harian/makhluk/${aktif.id}`} className="inline-block min-h-6 hover:underline">
            {namaMakhluk(aktif)}
          </a>
        </h2>
        <p className="mt-0.5">{aktif.menetas ? `Level ${level}, ${NAMA_TAHAP[tahap].toLowerCase()}` : 'Belum menetas'}</p>
        {siapMenetas ? (
          <Tombol ragam="utama" className="denyut mt-3" onClick={() => setMenetaskan(true)}>
            Tetaskan!
          </Tombol>
        ) : (
          <BatangMakanan terisi={terisi} butuh={butuh} menuju={aktif.menetas ? `level ${level + 1}` : 'menetas'} />
        )}
        <p className="mt-2 flex items-center gap-1.5 font-bold tabular-nums">
          <GambarKoin className="size-6" />
          {saldoKoin(harian, makhluk, hiasan)} koin
        </p>
      </div>
      {menetaskan && (
        <Penetasan
          makhluk={aktif}
          level={level}
          menetas={() => {
            bandingkanLevel(aktif.id, level);
            tulis(ubahMakhluk(uid, aktif.id, { menetas: true }));
          }}
          selesai={() => setMenetaskan(false)}
        />
      )}
    </div>
  );
}

function BatangMakanan({ terisi, butuh, menuju }: { terisi: number; butuh: number; menuju: string }) {
  return (
    <div className="mt-2">
      <div aria-hidden="true" className="lubang h-4.5 overflow-hidden rounded-full p-0.75">
        <div
          className="batang-makanan h-full rounded-full transition-[width] duration-700 ease-out"
          style={{ width: `${Math.max(9, (100 * terisi) / butuh)}%` }}
        />
      </div>
      <p className="mt-1 text-kecil tabular-nums">
        {butuh - terisi} makanan lagi untuk {menuju}
      </p>
    </div>
  );
}

/** Berapa makanan yang baru saja masuk, untuk ditampilkan sekejap di atas makhluknya. */
function useTambahan(id: string, makanan: number): { jumlah: number; nomor: number } {
  const ref = useRef({ id, makanan });
  const [tambahan, setTambahan] = useState({ jumlah: 0, nomor: 0 });
  useEffect(() => {
    const lama = ref.current;
    ref.current = { id, makanan };
    if (lama.id === id && makanan > lama.makanan) {
      setTambahan(({ nomor }) => ({ jumlah: makanan - lama.makanan, nomor: nomor + 1 }));
    }
  }, [id, makanan]);
  return tambahan;
}
