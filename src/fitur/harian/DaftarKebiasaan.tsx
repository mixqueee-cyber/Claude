import { useState } from 'react';
import {
  berlakuPada,
  catatRutinitas,
  hadiahRutinitas,
  ID_AWAL,
  kemajuanHari,
  makhlukAktif,
  rentetan,
  simpanRutinitas,
} from '../../data/harian';
import { idBaru } from '../../data/koleksi';
import { useData } from '../../data/PenyediaData';
import { kunciTanggal } from '../../data/tanggal';
import { WAKTU, type IsiRutinitas, type Rutinitas, type Waktu } from '../../data/tipe';
import { Adegan } from '../../ui/gambar/Adegan';
import { Stiker } from '../../ui/gambar/Stiker';
import { Bagian } from '../../ui/Halaman';
import { Ikon } from '../../ui/Ikon';
import { useTulis } from '../../ui/Kabar';
import { TautanTombol, Tombol, TombolIkon } from '../../ui/Tombol';

export const NAMA_WAKTU: Record<Waktu, string> = { pagi: 'Pagi', siang: 'Siang', malam: 'Malam', bebas: 'Kapan saja' };

const SETIAP_HARI: IsiRutinitas['hari'] = [1, 2, 3, 4, 5, 6, 7];
const USULAN: Omit<IsiRutinitas, 'hari' | 'arsip' | 'urutan'>[] = [
  { nama: 'Minum 8 gelas air', stiker: 'air', waktu: 'bebas', bobot: 'ringan', target: 8 },
  { nama: 'Baca 10 menit', stiker: 'buku', waktu: 'malam', bobot: 'sedang', target: 1 },
  { nama: 'Olahraga', stiker: 'barbel', waktu: 'pagi', bobot: 'berat', target: 1 },
  { nama: 'Rapikan catatan kuliah', stiker: 'pensil', waktu: 'siang', bobot: 'sedang', target: 1 },
  { nama: 'Rapikan kamar', stiker: 'sapu', waktu: 'pagi', bobot: 'ringan', target: 1 },
  { nama: 'Tidur sebelum 23.00', stiker: 'bulan', waktu: 'malam', bobot: 'sedang', target: 1 },
];

export const urutanBerikutnya = (rutinitas: Rutinitas[]) => Math.max(0, ...rutinitas.map(({ urutan }) => urutan)) + 1;

export function DaftarKebiasaan({ hari }: { hari: Date }) {
  const { rutinitas, harian } = useData();
  const berlaku = rutinitas.filter((satu) => berlakuPada(satu, hari));
  const { selesai, semua } = kemajuanHari(rutinitas, harian, hari);

  if (rutinitas.every(({ arsip }) => arsip)) return <Usulan />;

  return (
    <>
      {semua > 0 && selesai === semua && (
        <div className="muncul mb-6 flex max-w-md items-center gap-4 rounded-besar bg-abu py-2 pr-4 pl-2">
          <Adegan nama="beres" className="w-28 shrink-0" />
          <p className="font-semibold">Semua kebiasaan hari ini beres. Makhlukmu kenyang!</p>
        </div>
      )}
      {berlaku.length === 0 && (
        <p className="mb-6 text-redup">Tidak ada kebiasaan yang dijadwalkan hari ini. Waktunya istirahat.</p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-2">
        {WAKTU.map((waktu) => {
          const isi = berlaku.filter((satu) => satu.waktu === waktu);
          return (
            isi.length > 0 && (
              <Bagian key={waktu} judul={NAMA_WAKTU[waktu]}>
                <ul>
                  {isi.map((satu) => (
                    <BarisKebiasaan key={satu.id} rutinitas={satu} hari={hari} />
                  ))}
                </ul>
              </Bagian>
            )
          );
        })}
      </div>
      {/* Di dalam daftar, bukan mengambang: tombol mengambang menutupi tombol centang di kanan. */}
      <div className="flex flex-wrap gap-2">
        <TautanTombol ikon="tambah" href="#/harian/baru">
          Tambah kebiasaan
        </TautanTombol>
        <TautanTombol ikon="ubah" href="#/harian/atur">
          Atur
        </TautanTombol>
      </div>
    </>
  );
}

function BarisKebiasaan({ rutinitas, hari }: { rutinitas: Rutinitas; hari: Date }) {
  const { uid, harian, makhluk } = useData();
  const tulis = useTulis();
  const { id, nama, stiker, target, bobot } = rutinitas;
  const jumlah = harian.find((satu) => satu.id === kunciTanggal(hari))?.isi[id]?.jumlah ?? 0;
  const tercapai = jumlah >= target;
  const beruntun = rentetan(rutinitas, harian, hari);
  const { makanan } = hadiahRutinitas[bobot];

  const catat = (baru: number) => tulis(catatRutinitas(uid, hari, rutinitas, baru, makhlukAktif(makhluk)?.id ?? ID_AWAL));

  return (
    <li className="muncul flex items-center gap-3 border-b border-garis py-2 last:border-0">
      <span className={`grid size-13 shrink-0 place-items-center rounded-besar bg-abu ${tercapai ? '' : 'opacity-90'}`}>
        <Stiker nama={stiker} className="size-11" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block leading-snug font-semibold ${tercapai ? 'text-redup' : ''}`}>{nama}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-kecil text-redup tabular-nums">
          <span className="inline-flex items-center gap-0.5">
            +{makanan} <Ikon nama="makanan" className="size-4" />
            <span className="sr-only">makanan</span>
          </span>
          {beruntun > 1 && <span className="font-semibold text-tinta">{beruntun} hari beruntun</span>}
        </span>
      </span>
      {target > 1 && jumlah > 0 && (
        <TombolIkon ikon="kurang" nama={`Kurangi ${nama}`} onClick={() => catat(jumlah - 1)} />
      )}
      {target > 1 ? (
        <TombolHitung nama={nama} jumlah={jumlah} target={target} tambah={() => catat(jumlah + 1)} />
      ) : (
        <TombolCentang nama={nama} tercapai={tercapai} ganti={() => catat(tercapai ? 0 : 1)} />
      )}
    </li>
  );
}

const BULAT = 'grid size-13 shrink-0 place-items-center rounded-full transition-[scale,background-color] active:scale-85';

function TombolCentang({ nama, tercapai, ganti }: { nama: string; tercapai: boolean; ganti: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={tercapai}
      aria-label={nama}
      onClick={ganti}
      className={`${BULAT} border-[2.5px] border-tinta ${tercapai ? 'bg-tinta text-kertas' : 'bg-kertas text-garis hover:bg-abu'}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" key={String(tercapai)} className={`size-7 fill-none stroke-current stroke-3 [stroke-linecap:round] [stroke-linejoin:round] ${tercapai ? 'pantul' : ''}`}>
        <path d="M5.5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </button>
  );
}

const KELILING = 2 * Math.PI * 22;

function TombolHitung({ nama, jumlah, target, tambah }: { nama: string; jumlah: number; target: number; tambah: () => void }) {
  const tercapai = jumlah >= target;
  return (
    <button
      type="button"
      aria-label={`${nama}: ${jumlah}/${target}. Tambah satu`}
      onClick={tambah}
      className={`${BULAT} relative font-bold tabular-nums ${tercapai ? 'bg-tinta text-kertas' : 'bg-kertas hover:bg-abu'}`}
    >
      <svg aria-hidden="true" viewBox="0 0 52 52" className="absolute inset-0 -rotate-90">
        <circle cx="26" cy="26" r="22" className="fill-none stroke-garis stroke-[4]" />
        <circle
          cx="26"
          cy="26"
          r="22"
          className={`fill-none stroke-[4] transition-[stroke-dashoffset] duration-300 [stroke-linecap:round] ${tercapai ? 'stroke-nangka' : 'stroke-tinta'} ${jumlah === 0 ? 'opacity-0' : ''}`}
          strokeDasharray={KELILING}
          strokeDashoffset={KELILING * (1 - Math.min(1, jumlah / target))}
        />
      </svg>
      <span key={jumlah} className="pantul relative text-kecil">
        {jumlah}/{target}
      </span>
    </button>
  );
}

/** Supaya tidak mulai dari layar kosong: pilih beberapa sekaligus. */
function Usulan() {
  const { uid, rutinitas } = useData();
  const tulis = useTulis();
  const [dipilih, setDipilih] = useState<string[]>([]);

  function pakai() {
    const mulai = urutanBerikutnya(rutinitas);
    USULAN.filter(({ nama }) => dipilih.includes(nama)).forEach((satu, nomor) =>
      tulis(
        simpanRutinitas(uid, idBaru(uid, 'rutinitas'), { ...satu, hari: SETIAP_HARI, arsip: false, urutan: mulai + nomor }),
      ),
    );
  }

  return (
    <div className="muncul max-w-xl">
      <h2 className="mb-1 text-bagian font-bold font-stretch-[108%]">Mau membiasakan apa?</h2>
      <p className="mb-4 text-redup">Pilih beberapa untuk mulai. Semuanya bisa kamu ubah nanti, atau buat sendiri dari nol.</p>
      <ul className="mb-4 grid gap-2 sm:grid-cols-2">
        {USULAN.map(({ nama, stiker }) => {
          const terpilih = dipilih.includes(nama);
          return (
            <li key={nama} className="muncul">
              <button
                type="button"
                aria-pressed={terpilih}
                onClick={() => setDipilih(terpilih ? dipilih.filter((satu) => satu !== nama) : [...dipilih, nama])}
                className={`flex min-h-15 w-full items-center gap-3 rounded-besar bg-abu px-3 py-2 text-left font-semibold transition-[scale] active:scale-97 ${
                  terpilih ? 'inset-ring-[2.5px] inset-ring-tinta' : 'hover:bg-garis'
                }`}
              >
                <Stiker nama={stiker} className="size-11" />
                {nama}
              </button>
            </li>
          );
        })}
      </ul>
      {dipilih.length > 0 && (
        <Tombol ragam="utama" className="muncul" onClick={pakai}>
          Pakai {dipilih.length} kebiasaan
        </Tombol>
      )}
    </div>
  );
}
