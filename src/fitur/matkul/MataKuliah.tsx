import { useState } from 'react';
import { useData } from '../../data/PenyediaData';
import type { Rute } from '../../halaman';
import { Adegan } from '../../ui/gambar/Adegan';
import { Halaman, Kosong } from '../../ui/Halaman';
import { TautanTombol } from '../../ui/Tombol';
import { DaftarMatkul } from './DaftarMatkul';
import { FormMatkul } from './FormMatkul';
import { RincianMatkul } from './RincianMatkul';

export function MataKuliah({ bagian: [id, aksi], param }: Rute) {
  if (!id) return <DaftarMatkul />;
  if (id === 'baru') return <FormMatkul key="baru" />;
  return <SatuMatkul key={id} id={id} mengubah={aksi === 'ubah'} tab={param.get('tab')} />;
}

function SatuMatkul({ id, mengubah, tab }: { id: string; mengubah: boolean; tab: string | null }) {
  const { matkul } = useData();
  const ada = matkul.find((satu) => satu.id === id);
  // Tetap dipegang walaupun dihapus dari perangkat lain, supaya ketikan yang belum disimpan tidak ikut hilang.
  const [terakhir, setTerakhir] = useState(ada);
  if (ada && ada !== terakhir) setTerakhir(ada);

  const isi = ada ?? terakhir;
  if (!isi) return <TidakAda />;
  if (mengubah) return <FormMatkul matkul={isi} />;
  return <RincianMatkul matkul={isi} tab={tab} terhapus={ada ? undefined : <TidakAda />} />;
}

function TidakAda() {
  return (
    <Halaman judul="Matkul tidak ditemukan">
      <Kosong gambar={<Adegan nama="cari" />} aksi={<TautanTombol href="#/matkul">Lihat semua matkul</TautanTombol>}>
        Matkul ini sudah dihapus, atau alamatnya keliru.
      </Kosong>
    </Halaman>
  );
}
