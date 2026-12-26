import {
  ambilTelurHadiah,
  beliTelur,
  HARGA_TELUR,
  makhlukAktif,
  punyaTelurHadiah,
  saldoKoin,
  tumbuh,
  wujudDari,
} from '../../data/harian';
import { NAMA_TAHAP } from '../../data/makhluk';
import { useData } from '../../data/PenyediaData';
import { Bagian } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { PotretMakhluk } from '../../ui/makhluk/Makhluk';
import { Tombol } from '../../ui/Tombol';
import { namaMakhluk } from './Panggung';

/** Semua makhluk yang sudah dimiliki, dan tempat mendapatkan telur baru. */
export function Kandang() {
  const { harian, makhluk } = useData();
  const aktif = makhlukAktif(makhluk);

  return (
    <>
      <Bagian judul="Makhlukmu">
        <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {makhluk.map((satu) => {
            const { level, tahap, siapMenetas } = tumbuh(satu, harian);
            return (
              <li key={satu.id} className="muncul">
                <a
                  href={`#/harian/makhluk/${satu.id}`}
                  className={`liat bingkai-langka block h-full rounded-besar px-3 pt-4 pb-4 text-center transition-[translate] hover:-translate-y-1.5 active:translate-y-0.5 [--w:var(--color-telang)] [--wp:var(--pekat-telang)] ${satu.id === aktif?.id ? 'outline-[2.5px] outline-offset-2 outline-tinta' : ''}`}
                  data-kelangkaan={satu.menetas ? wujudDari(satu).kelangkaan : undefined}
                >
                  <PotretMakhluk makhluk={satu} harian={harian} className="mx-auto mb-2 w-4/5 max-w-32" />
                  <span className="block leading-tight font-bold">{namaMakhluk(satu)}</span>
                  <span className="mt-0.5 block text-kecil">
                    {siapMenetas ? 'Siap menetas' : satu.menetas ? `Level ${level}, ${NAMA_TAHAP[tahap].toLowerCase()}` : 'Telur'}
                  </span>
                  {satu.id === aktif?.id && <span className="mt-1 block text-kecil font-semibold">Sedang diberi makan</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </Bagian>
      <TelurBaru />
    </>
  );
}

function TelurBaru() {
  const { uid, harian, makhluk, hiasan } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const kurang = HARGA_TELUR - saldoKoin(harian, makhluk, hiasan);
  const pemberi = makhluk.filter((satu) => punyaTelurHadiah(satu, makhluk, harian));

  return (
    <Bagian judul="Telur baru">
      <ul className="kartu max-w-xl px-4">
        {pemberi.map((satu) => (
          <li key={satu.id} className="muncul flex items-center gap-4 border-b border-garis py-3">
            <TelurTanya />
            <p className="min-w-0 flex-1">
              <strong className="font-semibold">{namaMakhluk(satu)}</strong> sudah dewasa dan meninggalkan sebutir telur untukmu.
            </p>
            <Tombol
              ragam="utama"
              onClick={() => {
                tulis(ambilTelurHadiah(uid, satu, makhluk));
                kabari({ teks: 'Telurnya sudah di kandang.', rayakan: true });
              }}
            >
              Ambil
            </Tombol>
          </li>
        ))}
        <li className="flex items-center gap-4 py-3">
          <TelurTanya />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Telur misterius, {HARGA_TELUR} koin</p>
            <p className="text-kecil text-redup">
              {kurang > 0
                ? `Kurang ${kurang} koin lagi. Koin didapat dari kebiasaan dan tugas.`
                : 'Isinya acak: 68% biasa, 25% langka, 7% ajaib. Setelah empat yang biasa, berikutnya pasti istimewa.'}
            </p>
          </div>
          <Tombol
            disabled={kurang > 0}
            onClick={() => {
              tulis(beliTelur(uid, makhluk));
              kabari({ teks: 'Telur baru sudah di kandang. Ketuk telurnya untuk mulai memberinya makan.', rayakan: true });
            }}
          >
            Beli
          </Tombol>
        </li>
      </ul>
    </Bagian>
  );
}

const TelurTanya = () => (
  <svg aria-hidden="true" viewBox="28 30 84 106" className="makhluk w-14 shrink-0">
    <g className="telur">
      <path className="fill-telang" d="M70 34c22 0 38 32 38 58 0 25-16 40-38 40s-38-15-38-40c0-26 16-58 38-58z" />
      <path className="fill-kertas/60" d="M52 54c-6 9-10 20-11 31 6-2 9-19 17-31 3-6-3-6-6 0z" />
      <path className="fill-none stroke-tinta stroke-[7] [stroke-linecap:round]" d="M59 80c0-15 23-14 22 0 0 9-11 9-11 18M70 112v.1" />
    </g>
  </svg>
);
