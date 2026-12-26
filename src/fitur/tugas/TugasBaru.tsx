import { useState } from 'react';
import { idBaru } from '../../data/koleksi';
import { jadikanTugas } from '../../data/kotakMasuk';
import { langkahBaru } from '../../data/langkah';
import { useData } from '../../data/PenyediaData';
import { simpanTugas } from '../../data/tugas';
import { buka, kembali } from '../../halaman';
import type { Langkah } from '../../data/tipe';
import { DaftarLangkah } from '../../ui/DaftarLangkah';
import { useKabar, useTulis } from '../../ui/Kabar';
import { bacaTanggal } from '../jadwal/susun';
import { usulNama } from '../kotak-masuk/teksLink';
import { FormTugas, type IsiForm } from './FormTugas';

/** `?matkul=ID` memilih matkulnya, `?dari=ID` membawa link dari Kotak Masuk, `?tanggal=2026-12-30` mengisi deadline-nya. */
export function TugasBaru({ param }: { param: URLSearchParams }) {
  const { uid, matkul, kotakMasuk } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [asal] = useState(() => kotakMasuk.find(({ id }) => id === param.get('dari')));
  const [id] = useState(() => idBaru(uid, 'tugas'));
  const [langkah, setLangkah] = useState<Langkah[]>([]);
  const tanggal = bacaTanggal(param.get('tanggal'));

  function simpan(isiForm: IsiForm) {
    const isi = { ...isiForm, status: 'belum', dikumpulkanPada: null, langkah } as const;
    tulis(asal ? jadikanTugas(uid, asal, id, isi) : simpanTugas(uid, id, isi));
    kabari({ teks: 'Tugas tersimpan.', aksi: { label: 'Lihat', lakukan: () => buka(`#/tugas/${id}`) } });
    kembali('#/tugas');
  }

  return (
    <FormTugas
      judul="Tugas baru"
      awal={{
        judul: '',
        matkulId: matkul.find((satu) => satu.id === param.get('matkul'))?.id ?? null,
        deadline: tanggal && new Date(tanggal.getFullYear(), tanggal.getMonth(), tanggal.getDate(), 23, 59),
        link: asal ? [{ label: usulNama(asal), url: asal.url }] : [],
        catatan: '',
      }}
      batal={() => kembali('#/tugas')}
      simpan={simpan}
    >
      <fieldset className="min-w-0">
        <legend className="mb-1.5 font-semibold">
          Langkah <span className="ml-0.5 text-kecil font-normal text-redup">boleh kosong</span>
        </legend>
        <DaftarLangkah
          langkah={langkah}
          mengubah
          tambah={(teks) => setLangkah((lama) => [...lama, ...langkahBaru(uid, teks, lama)])}
          ubahTeks={(satu, teks) => setLangkah((lama) => lama.map((l) => (l.id === satu ? { ...l, teks } : l)))}
          hapus={(satu) => setLangkah((lama) => lama.filter((l) => l.id !== satu))}
        />
      </fieldset>
    </FormTugas>
  );
}
