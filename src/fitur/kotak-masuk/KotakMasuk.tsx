import { useEffect, useState, type SubmitEvent } from 'react';
import {
  hapusLink,
  kembalikanLink,
  pantauKotakMasuk,
  simpanLink,
} from '../../data/kotakMasuk';
import { bacaLink } from '../../data/link';
import type { LinkMasuk } from '../../data/tipe';

const WAKTU = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function KotakMasuk({ uid }: { uid: string }) {
  const [daftar, setDaftar] = useState<LinkMasuk[]>();
  const [galat, setGalat] = useState('');
  const [terhapus, setTerhapus] = useState<LinkMasuk>();

  useEffect(
    () => pantauKotakMasuk(uid, setDaftar, () => setGalat('Kotak Masuk gagal dimuat. Buka ulang aplikasi.')),
    [uid],
  );

  const gagalSimpan = () => setGalat('Perubahan terakhir ditolak dan tidak tersimpan. Coba lagi.');

  function hapus(link: LinkMasuk) {
    setTerhapus(link);
    hapusLink(uid, link.id).catch(gagalSimpan);
  }

  function urungkan() {
    if (!terhapus) return;
    kembalikanLink(uid, terhapus).catch(gagalSimpan);
    setTerhapus(undefined);
  }

  return (
    <>
      <FormLink
        simpan={(url, teks) => {
          setGalat('');
          setTerhapus(undefined);
          simpanLink(uid, url, teks).catch(gagalSimpan);
        }}
      />

      {galat && (
        <p role="alert" className="mt-4 text-bahaya">
          {galat}
        </p>
      )}

      <div role="status" className="mt-4 flex min-h-11 items-center gap-2 text-redup">
        {terhapus && (
          <>
            Link dihapus.
            <button
              type="button"
              autoFocus
              onClick={urungkan}
              className="min-h-11 rounded-md px-2 font-semibold text-aksen underline"
            >
              Urungkan
            </button>
          </>
        )}
      </div>

      {daftar?.length === 0 && (
        <p className="text-redup">
          Kotak Masuk kosong. Tempel link tugas atau materi di atas, rapikan belakangan.
        </p>
      )}

      {!!daftar?.length && (
        <ul aria-label="Link tersimpan" className="divide-y divide-garis border-y border-garis">
          {daftar.map((link) => (
            <BarisLink key={link.id} link={link} hapus={() => hapus(link)} />
          ))}
        </ul>
      )}
    </>
  );
}

function FormLink({ simpan }: { simpan: (url: string, teks: string) => void }) {
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState('');

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const hasil = bacaLink(isi);
    if ('galat' in hasil) {
      setGalat(hasil.galat);
      return;
    }
    simpan(hasil.url, isi);
    setIsi('');
    setGalat('');
  }

  return (
    <form onSubmit={kirim} noValidate className="mt-6">
      <label htmlFor="link-baru">Link</label>
      <div className="mt-1 flex gap-2">
        <input
          id="link-baru"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={isi}
          onChange={(event) => setIsi(event.target.value)}
          aria-invalid={!!galat}
          aria-describedby={galat ? 'galat-link' : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-md border border-redup bg-permukaan px-3"
        />
        <button type="submit" className="min-h-11 rounded-md bg-aksen px-5 font-semibold text-white">
          Simpan
        </button>
      </div>
      {galat && (
        <p id="galat-link" role="alert" className="mt-2 text-bahaya">
          {galat}
        </p>
      )}
    </form>
  );
}

function BarisLink({ link, hapus }: { link: LinkMasuk; hapus: () => void }) {
  const { host, pathname, search } = new URL(link.url);
  const sisa = pathname === '/' ? search : pathname + search;

  return (
    <li className="flex items-center gap-2 py-1">
      <div className="min-w-0 flex-1">
        <a
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 flex-col justify-center hover:underline"
        >
          <span className="font-semibold">{host}</span>
          {sisa && <span className="truncate text-sm text-redup">{sisa}</span>}
        </a>
        <p className="pb-2 text-sm text-redup">
          <time dateTime={link.disimpanPada.toISOString()}>{WAKTU.format(link.disimpanPada)}</time>
          {link.belumTerkirim && ' · Menunggu internet'}
        </p>
      </div>
      <button
        type="button"
        onClick={hapus}
        aria-label={`Hapus ${host}`}
        className="min-h-11 rounded-md px-3 text-redup hover:text-bahaya"
      >
        Hapus
      </button>
    </li>
  );
}
