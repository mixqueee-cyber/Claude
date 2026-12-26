import type { ReactNode } from 'react';
import { useData } from '../../data/PenyediaData';
import { hariKe, namaHari, useSekarang } from '../../data/waktu';
import { gantiKe, type Rute } from '../../halaman';
import { BarisTab, PanelTab, type Tab } from '../../ui/BarisTab';
import { langitSekarang } from '../../ui/gambar/Pemandangan';
import { Adegan, adeganWaktu } from '../../ui/gambar/Adegan';
import { Bagian, Halaman } from '../../ui/Halaman';
import { Ikon } from '../../ui/Ikon';
import { TautanTombol } from '../../ui/Tombol';
import { BarisTugas } from '../../ui/Tugas';
import { KartuHarian } from './KartuHarian';
import { Kuliah } from './Kuliah';
import { Pantauan } from './Pantauan';
import { perluDikerjakan, ringkasHari } from './pilih';

const TANGGAL = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

/** Layar pembuka: apa yang harus dihadiri dan dikerjakan hari ini. */
type IdTab = 'hari-ini' | 'pantauan';
const TAB: Tab<IdTab>[] = [
  { id: 'hari-ini', judul: 'Hari ini' },
  { id: 'pantauan', judul: 'Pantauan' },
];

export function HariIni({ param }: Rute) {
  const { matkul, tugas } = useData();
  const sekarang = useSekarang();
  const tab: IdTab = param.get('tab') === 'pantauan' ? 'pantauan' : 'hari-ini';
  const baruMulai = matkul.length === 0 && tugas.length === 0;

  return (
    <Halaman
      judul={namaHari(hariKe(sekarang))}
      keterangan={
        <>
          {TANGGAL.format(sekarang)}
          <span className="mt-1.5 block font-semibold">{ringkasHari(matkul, tugas, sekarang)}</span>
        </>
      }
      warna="nangka"
      pemandangan={langitSekarang(sekarang)}
      gambar={<Adegan nama={adeganWaktu(sekarang)} />}
      lebar
      tab={
        <BarisTab
          nama="Rentang"
          tab={TAB}
          aktif={tab}
          pilih={(baru) => gantiKe(baru === 'pantauan' ? '#/hari-ini?tab=pantauan' : '#/hari-ini')}
        />
      }
    >
      <PanelTab aktif={tab}>
        {tab === 'pantauan' ? (
          <Pantauan sekarang={sekarang} />
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-2">
            {baruMulai ? (
              <MulaiDariSini />
            ) : (
              <>
                <KartuHarian sekarang={sekarang} />
                <Kuliah sekarang={sekarang} />
                <PerluDikerjakan sekarang={sekarang} />
              </>
            )}
          </div>
        )}
      </PanelTab>
    </Halaman>
  );
}

function PerluDikerjakan({ sekarang }: { sekarang: Date }) {
  const { tugas } = useData();
  const daftar = perluDikerjakan(tugas, sekarang);

  return (
    <Bagian judul="Perlu dikerjakan">
      {daftar.length > 0 ? (
        <ul>
          {daftar.map((satu) => (
            <BarisTugas key={satu.id} tugas={satu} sekarang={sekarang} />
          ))}
        </ul>
      ) : (
        <div className="pb-5">
          <div className="mb-4 w-52 border-b-[3px] border-garis">
            <Adegan nama="beres" />
          </div>
          <p className="mb-3">Tidak ada yang terlambat, dan tidak ada deadline dalam 7 hari ke depan.</p>
          <TautanTombol href="#/tugas">Lihat semua tugas</TautanTombol>
        </div>
      )}
      <BarisKotakMasuk />
    </Bagian>
  );
}

/** Sejajar dengan baris tugas, karena merapikan link juga pekerjaan yang menunggu. */
function BarisKotakMasuk() {
  const { kotakMasuk } = useData();
  if (kotakMasuk.length === 0) return null;
  return (
    <a href="#/kotak-masuk" className="group -ml-2.5 flex min-h-13 items-center gap-1 border-t border-garis">
      <span className="grid size-11 shrink-0 place-items-center">
        <Ikon nama="kotak-masuk" />
      </span>
      <span className="group-hover:underline">
        <strong className="font-semibold">{kotakMasuk.length} link</strong> di Kotak Masuk belum dirapikan
      </span>
    </a>
  );
}

function MulaiDariSini() {
  const { kotakMasuk } = useData();
  return (
    <>
      <Langkah
        judul="Mulai dari mata kuliahmu"
        aksi={
          <TautanTombol ragam="utama" ikon="tambah" href="#/matkul/baru">
            Tambah mata kuliah
          </TautanTombol>
        }
      >
        Isi nama dan jam kuliahnya. Setiap hari, jadwalmu langsung terlihat di layar ini.
      </Langkah>
      <Langkah
        judul="Selamatkan link yang tercecer"
        aksi={
          kotakMasuk.length > 0 ? (
            <BarisKotakMasuk />
          ) : (
            <TautanTombol href="#/kotak-masuk">Simpan link pertama</TautanTombol>
          )
        }
      >
        Tempel link dari grup WhatsApp atau Google Classroom ke Kotak Masuk. Merapikannya bisa belakangan.
      </Langkah>
    </>
  );
}

function Langkah({ judul, aksi, children }: { judul: string; aksi: ReactNode; children: ReactNode }) {
  return (
    <Bagian judul={judul}>
      <p className="mb-4 max-w-md">{children}</p>
      {aksi}
    </Bagian>
  );
}
