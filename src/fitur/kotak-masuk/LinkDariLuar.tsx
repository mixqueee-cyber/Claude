import { useEffect, useEffectEvent } from 'react';
import { idBaru } from '../../data/koleksi';
import { hapusLink, simpanLink } from '../../data/kotakMasuk';
import { cariLink } from '../../data/link';
import { useData } from '../../data/PenyediaData';
import { buka } from '../../halaman';
import { saatDibagikan } from '../../perangkat/share';
import { useKabar, useTulis } from '../../ui/Kabar';
import { adaKetikan } from '../../ui/ketikan';
import { TawaranSimpan } from './TawaranSimpan';
import { useTawaranLink } from './tawaran';

/** Menerima link dari aplikasi lain di HP: lewat menu Bagikan, atau yang baru disalin. */
export function LinkDariLuar() {
  const { uid, kotakMasuk, tugas, matkul } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const tersimpan = [...kotakMasuk, ...[...tugas, ...matkul].flatMap(({ link }) => link)].map(({ url }) => url);
  const { tawaran, jawab } = useTawaranLink(tersimpan);

  function simpan(url: string, teks: string) {
    const id = idBaru(uid, 'kotakMasuk');
    tulis(simpanLink(uid, url, teks, id));
    kabari({
      teks: 'Link disimpan ke Kotak Masuk.',
      aksi: { label: 'Urungkan', lakukan: () => tulis(hapusLink(uid, id)) },
    });
  }

  // Langsung disimpan tanpa bertanya, karena memilih CariDut di menu Bagikan sudah berarti ingin menyimpannya.
  const terima = useEffectEvent((teks: string) => {
    if (!adaKetikan()) buka('#/kotak-masuk');
    const url = cariLink(teks);
    if (!url) kabari({ teks: 'Tidak ada link di teks yang dibagikan.' });
    else if (kotakMasuk.some((satu) => satu.url === url)) kabari({ teks: 'Link ini sudah ada di Kotak Masuk.' });
    else simpan(url, teks);
  });
  useEffect(() => saatDibagikan((teks) => terima(teks)), []);

  if (!tawaran) return null;
  return (
    <TawaranSimpan
      url={tawaran}
      simpan={() => {
        jawab();
        simpan(tawaran, tawaran);
      }}
      tolak={jawab}
    />
  );
}
