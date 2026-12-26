import { useData } from '../../data/PenyediaData';
import type { Matkul } from '../../data/tipe';
import { kelasBerikutnya, useSekarang } from '../../data/waktu';
import { stikerDari } from '../../data/stiker';
import { Adegan } from '../../ui/gambar/Adegan';
import { Stiker } from '../../ui/gambar/Stiker';
import { Bagian, gayaWarna, Halaman, Kosong } from '../../ui/Halaman';
import { useLayar } from '../../ui/useLayar';
import { kelompokkanSemester, urutkanMatkul } from './urutan';

export function DaftarMatkul() {
  const { matkul } = useData();
  const sekarang = useSekarang();
  const kelompok = kelompokkanSemester(urutkanMatkul(matkul, sekarang));
  const satuSemester = kelompok.length === 1 ? kelompok[0] : undefined;

  return (
    <Halaman
      judul="Mata Kuliah"
      warna="pandan"
      pemandangan="matkul"
      keterangan={satuSemester?.semester}
      gambar={<Adegan nama="matkul" />}
      lebar
      utama={{ teks: 'Matkul', href: '#/matkul/baru' }}
    >
      {matkul.length === 0 && (
        <Kosong gambar={<Adegan nama="santai" />}>
          Belum ada matkul. Tambahkan dengan tombol Matkul: namanya saja sudah cukup, jadwal dan link bisa menyusul.
        </Kosong>
      )}
      {satuSemester ? (
        <TumpukanMap matkul={satuSemester.isi} sekarang={sekarang} />
      ) : (
        kelompok.map(({ semester, isi }) => (
          <Bagian key={semester} judul={semester || 'Tanpa semester'}>
            <TumpukanMap matkul={isi} sekarang={sekarang} />
          </Bagian>
        ))
      )}
    </Halaman>
  );
}

// Seperti pembatas map sungguhan: kupingnya bergantian di kiri, tengah, dan kanan.
const LETAK_KUPING = ['left-0', 'left-1/2 -translate-x-1/2', 'right-0'] as const;
const SUDUT_MAP = ['rounded-tl-none', '', 'rounded-tr-none'] as const;

/** Setiap map menutupi bagian bawah map sebelumnya. Garis putih memisahkan map yang warnanya sama. */
function TumpukanMap({ matkul, sekarang }: { matkul: Matkul[]; sekarang: Date }) {
  // Di laptop dibagi dua tumpukan supaya semuanya terlihat tanpa menggulir.
  const separuh = useLayar('(min-width: 64rem)') && matkul.length > 3 ? Math.ceil(matkul.length / 2) : matkul.length;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 lg:max-w-none lg:grid-cols-2">
      <Tumpukan matkul={matkul.slice(0, separuh)} sekarang={sekarang} />
      {separuh < matkul.length && <Tumpukan matkul={matkul.slice(separuh)} sekarang={sekarang} />}
    </div>
  );
}

function Tumpukan({ matkul, sekarang }: { matkul: Matkul[]; sekarang: Date }) {
  const { tugas } = useData();
  return (
    <ul className="pt-8">
      {matkul.map((satu, nomor) => {
        const jumlah = tugas.filter(({ matkulId, status }) => matkulId === satu.id && status !== 'dikumpulkan').length;
        return (
          <li key={satu.id} className="map-muncul kertas-terselip relative isolate -mt-6 first:mt-0 last:*:pb-8" style={{ animationDelay: `${nomor * 55}ms` }}>
            <a
              href={`#/matkul/${satu.id}`}
              style={gayaWarna(satu.warna)}
              className={`liat group relative block min-h-31 rounded-besar pt-3.5 pb-16 pl-4.5 transition-[translate] hover:-translate-y-2.5 focus-visible:outline-offset-[-7px] active:-translate-y-1 ${nomor % 3 === 1 ? 'pr-34' : 'pr-22'} ${SUDUT_MAP[nomor % 3]}`}
            >
              <span
                className={`kuping absolute bottom-[calc(100%-1px)] rounded-t-sedang px-3.5 pt-1.5 pb-1 text-kecil font-semibold tabular-nums ${LETAK_KUPING[nomor % 3]}`}
              >
                {kelasBerikutnya(satu, sekarang) ?? 'Tanpa jadwal'}
              </span>
              <span className="block text-besar font-extrabold font-stretch-[112%] group-hover:underline">
                {satu.nama}
              </span>
              <span className="mt-0.5 block text-kecil">{jumlah > 0 ? `${jumlah} tugas menunggu` : 'Tidak ada tugas'}</span>
              {/* Kuping map berikutnya di kanan menutupi pojok ini, jadi stikernya digeser. */}
              <Stiker
                nama={stikerDari(satu)}
                className={`absolute top-2.5 size-17 transition-[rotate,scale] group-hover:scale-108 group-hover:rotate-0 ${nomor % 2 ? '-rotate-6' : 'rotate-6'} ${nomor % 3 === 1 ? 'right-18' : 'right-3'}`}
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
