import { useState } from 'react';
import { adaPerubahan } from '../../data/bandingkan';
import { useData } from '../../data/PenyediaData';
import { tulisPerubahan } from '../../data/perubahan';
import { simpanTugas } from '../../data/tugas';
import { gantiKe, kembali } from '../../halaman';
import { useTulis } from '../../ui/Kabar';
import { FormTugas, type IsiForm } from './FormTugas';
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
    const kini = tugas.find((satu) => satu.id === id);
    const sebelum = keForm(awal!);
    const { status, langkah, dikumpulkanPada } = kini ?? awal!;
    const tulisUlang = () => simpanTugas(uid, id, { ...isi, status, langkah, dikumpulkanPada });
    if (!kini) tulis(tulisUlang());
    else if (adaPerubahan(sebelum, isi)) {
      tulis(tulisPerubahan(uid, 'tugas', id, { awal: sebelum, baru: isi, kini: keForm(kini), pulihkan: tulisUlang }));
    }
    selesai();
  }

  return <FormTugas judul="Ubah tugas" awal={awal} batal={selesai} simpan={simpan} />;
}

const keForm = ({ judul, matkulId, deadline, link, catatan }: IsiForm): IsiForm => ({
  judul,
  matkulId,
  deadline,
  link,
  catatan,
});
