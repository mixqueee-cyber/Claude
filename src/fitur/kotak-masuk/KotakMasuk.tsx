import { useState, type SubmitEvent } from 'react';
import { useData } from '../../data/PenyediaData';
import { hapusLink, kembalikanLink, simpanLink } from '../../data/kotakMasuk';
import { bacaLink } from '../../data/link';
import { hostRapi } from '../../data/namaLink';
import type { LinkMasuk } from '../../data/tipe';
import { Halaman, Kosong } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol, TombolIkon } from '../../ui/Tombol';

const WAKTU = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function KotakMasuk() {
  const { uid, kotakMasuk } = useData();
  const tulis = useTulis();
  const kabari = useKabar();

  function hapus(link: LinkMasuk) {
    tulis(hapusLink(uid, link.id));
    kabari({
      teks: 'Link dihapus.',
      aksi: { label: 'Urungkan', lakukan: () => tulis(kembalikanLink(uid, link)) },
    });
  }

  return (
    <Halaman judul="Kotak Masuk" warna="langit">
      <FormLink simpan={(url, teks) => tulis(simpanLink(uid, url, teks))} />
      {kotakMasuk.length === 0 ? (
        <Kosong>Kotak Masuk kosong. Tempel link tugas atau materi di atas, rapikan belakangan.</Kosong>
      ) : (
        <ul aria-label="Link tersimpan" className="mt-4 divide-y divide-garis">
          {kotakMasuk.map((link) => (
            <BarisLink key={link.id} link={link} hapus={() => hapus(link)} />
          ))}
        </ul>
      )}
    </Halaman>
  );
}

function FormLink({ simpan }: { simpan: (url: string, teks: string) => void }) {
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState<string>();

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const hasil = bacaLink(isi);
    if ('galat' in hasil) {
      setGalat(hasil.galat);
      return;
    }
    simpan(hasil.url, isi);
    setIsi('');
    setGalat(undefined);
  }

  return (
    <form onSubmit={kirim} noValidate>
      <Kolom label="Link" galat={galat}>
        {(atribut) => (
          <div className="flex gap-2">
            <input
              {...atribut}
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={isi}
              onChange={(event) => setIsi(event.target.value)}
              className={`${ISIAN} min-w-0 flex-1`}
            />
            <Tombol type="submit" ragam="utama">
              Simpan
            </Tombol>
          </div>
        )}
      </Kolom>
    </form>
  );
}

function BarisLink({ link, hapus }: { link: LinkMasuk; hapus: () => void }) {
  const { pathname, search } = new URL(link.url);
  const sisa = pathname === '/' ? search : pathname + search;
  const host = hostRapi(link.url);

  return (
    <li className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-1">
        <a href={link.url} target="_blank" rel="noreferrer" className="block py-1 hover:underline">
          <span className="block font-semibold">{host}</span>
          {sisa && <span className="block truncate text-kecil text-redup">{sisa}</span>}
        </a>
        <p className="text-kecil text-redup">
          <time dateTime={link.disimpanPada.toISOString()}>{WAKTU.format(link.disimpanPada)}</time>
          {link.belumTerkirim && ' · Menunggu internet'}
        </p>
      </div>
      <TombolIkon ikon="hapus" nama={`Hapus ${host}`} onClick={hapus} />
    </li>
  );
}
