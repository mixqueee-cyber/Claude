import type { ComponentType } from 'react';
import { PenyediaData, useData } from './data/PenyediaData';
import { DataGagal } from './fitur/akun/DataGagal';
import { Masuk } from './fitur/akun/Masuk';
import { useAkun } from './fitur/akun/useAkun';
import { Cari } from './fitur/cari/Cari';
import { Harian } from './fitur/harian/Harian';
import { HariIni } from './fitur/hari-ini/HariIni';
import { Jadwal } from './fitur/jadwal/Jadwal';
import { KotakMasuk } from './fitur/kotak-masuk/KotakMasuk';
import { LinkDariLuar } from './fitur/kotak-masuk/LinkDariLuar';
import { MataKuliah } from './fitur/matkul/MataKuliah';
import { Pengaturan } from './fitur/pengaturan/Pengaturan';
import { usePengingat } from './fitur/pengingat/usePengingat';
import { HalamanTugas } from './fitur/tugas/HalamanTugas';
import { uraiHash, useHash, type IdHalaman, type Rute } from './halaman';
import { Isian } from './ui/gambar/Isian';
import { PenyediaKabar } from './ui/Kabar';
import { Navigasi } from './ui/Navigasi';

const ISI: Record<IdHalaman, ComponentType<Rute>> = {
  'hari-ini': HariIni,
  jadwal: Jadwal,
  harian: Harian,
  tugas: HalamanTugas,
  matkul: MataKuliah,
  'kotak-masuk': KotakMasuk,
  cari: Cari,
  pengaturan: Pengaturan,
};

export function App() {
  const akun = useAkun();
  if (akun === undefined) return null;
  if (akun === null)
    return (
      <>
        <Isian />
        <Masuk />
      </>
    );
  return (
    <PenyediaKabar>
      <Isian />
      <PenyediaData key={akun.uid} uid={akun.uid} Gagal={DataGagal}>
        <Utama />
      </PenyediaData>
    </PenyediaKabar>
  );
}

function Utama() {
  const data = useData();
  const rute = uraiHash(useHash());
  usePengingat(data);
  const Isi = ISI[rute.halaman];
  return (
    <>
      <Navigasi aktif={rute.halaman} />
      <LinkDariLuar />
      <Isi {...rute} />
    </>
  );
}
