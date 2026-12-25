import { useState } from 'react';
import { idBaru } from '../../data/koleksi';
import { jadikanTugas } from '../../data/kotakMasuk';
import { namaLink } from '../../data/namaLink';
import { useData } from '../../data/PenyediaData';
import { simpanTugas } from '../../data/tugas';
import { buka, kembali } from '../../halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { FormTugas } from './FormTugas';
import type { IsiForm } from './kolomBerubah';

/** `?matkul=ID` memilih matkulnya, `?dari=ID` membawa link dari Kotak Masuk. */
export function TugasBaru({ param }: { param: URLSearchParams }) {
  const { uid, matkul, kotakMasuk } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [asal] = useState(() => kotakMasuk.find(({ id }) => id === param.get('dari')));
  const [id] = useState(() => idBaru(uid, 'tugas'));

  function simpan(isiForm: IsiForm) {
    const isi = { ...isiForm, status: 'belum' } as const;
    tulis(asal ? jadikanTugas(uid, asal.id, id, isi) : simpanTugas(uid, id, isi));
    kabari({ teks: `${isi.judul} tersimpan.`, aksi: { label: 'Lihat', lakukan: () => buka(`#/tugas/${id}`) } });
    kembali('#/tugas');
  }

  return (
    <FormTugas
      judul="Tugas baru"
      awal={{
        judul: '',
        matkulId: matkul.find((satu) => satu.id === param.get('matkul'))?.id ?? null,
        deadline: null,
        link: asal ? [{ label: namaLink(asal.url), url: asal.url }] : [],
        catatan: '',
      }}
      batal={() => kembali('#/tugas')}
      simpan={simpan}
    />
  );
}
