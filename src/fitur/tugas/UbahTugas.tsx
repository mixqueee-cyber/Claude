import { useState } from 'react';
import { useData } from '../../data/PenyediaData';
import { simpanTugas, ubahTugas } from '../../data/tugas';
import { gantiKe, kembali } from '../../halaman';
import { useTulis } from '../../ui/Kabar';
import { FormTugas } from './FormTugas';
import { kolomBerubah, type IsiForm } from './kolomBerubah';
import { TidakDitemukan } from './RincianTugas';

export function UbahTugas({ id, param }: { id: string; param: URLSearchParams }) {
  const { uid, tugas } = useData();
  const tulis = useTulis();
  // Disimpan sendiri supaya form tetap terbuka walaupun tugasnya berubah atau dihapus dari perangkat lain.
  const [awal] = useState(() => tugas.find((satu) => satu.id === id));
  if (!awal) return <TidakDitemukan />;

  const rincian = `#/tugas/${id}`;
  // Dari rincian cukup mundur satu langkah, supaya tombol kembali berikutnya langsung ke daftar.
  const selesai = () => (param.get('dari') === 'rincian' ? kembali(rincian) : gantiKe(rincian));

  function simpan(isi: IsiForm) {
    const perubahan = kolomBerubah(awal!, isi);
    if (!tugas.some((satu) => satu.id === id)) tulis(simpanTugas(uid, id, { ...isi, status: awal!.status }));
    else if (Object.keys(perubahan).length > 0) tulis(ubahTugas(uid, id, perubahan));
    selesai();
  }

  return <FormTugas judul="Ubah tugas" awal={awal} batal={selesai} simpan={simpan} />;
}
