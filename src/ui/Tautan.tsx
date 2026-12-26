import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { bacaLink } from '../data/link';
import { hostRapi, namaLink } from '../data/namaLink';
import type { Tautan } from '../data/tipe';
import { ISIAN, Kolom } from './Kolom';
import { Tombol, TombolIkon } from './Tombol';

/** Daftar link yang bisa dibuka. Selalu terbuka di browser, bukan di dalam aplikasi. */
export function DaftarTautan({ link }: { link: Tautan[] }) {
  return (
    <ul className="divide-y divide-garis">
      {link.map(({ label, url }, nomor) => (
        <li key={`${nomor}-${url}`}>
          <a href={url} target="_blank" rel="noreferrer" className="group block py-2.5">
            <span className="block font-semibold underline decoration-garis decoration-2 underline-offset-4 group-hover:decoration-tinta">
              {label || namaLink(url)}
            </span>
            <span className="block truncate text-kecil text-redup">{url.replace(/^https?:\/\/(www\.)?/, '')}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Menambah, menamai, dan membuang link di dalam form. */
export function EditorTautan({ link, ubah }: { link: Tautan[]; ubah: (link: Tautan[]) => void }) {
  const [baru, setBaru] = useState('');
  const [galat, setGalat] = useState<string>();
  const refBaru = useRef<HTMLInputElement>(null);

  function tambah(): boolean {
    const hasil = bacaLink(baru);
    if ('galat' in hasil) {
      setGalat(hasil.galat);
      return false;
    }
    ubah([...link, { label: namaLink(hasil.url), url: hasil.url }]);
    setBaru('');
    setGalat(undefined);
    return true;
  }

  // Link yang sudah ditempel tetapi belum ditekan "Tambah" ikut disimpan bersama formnya, bukan hilang diam-diam.
  useEffect(() => {
    const form = refBaru.current?.form;
    function sebelumDikirim(event: Event) {
      if (!baru.trim() || flushSync(tambah)) return;
      event.preventDefault();
      event.stopPropagation();
      refBaru.current?.focus();
    }
    form?.addEventListener('submit', sebelumDikirim);
    return () => form?.removeEventListener('submit', sebelumDikirim);
  });

  return (
    <div className="space-y-3">
      {link.length > 0 && (
        <ul className="space-y-2">
          {link.map(({ label, url }, nomor) => (
            <li key={`${nomor}-${url}`} className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <input
                  aria-label={`Nama link ${hostRapi(url)}`}
                  value={label}
                  onChange={(event) => ubah(link.with(nomor, { url, label: event.target.value }))}
                  className={ISIAN}
                />
                <p className="mt-0.5 truncate pl-3.5 text-kecil text-redup">{url.replace(/^https?:\/\/(www\.)?/, '')}</p>
              </div>
              <TombolIkon
                ikon="hapus"
                nama={`Buang link ${label || hostRapi(url)}`}
                onClick={() => ubah(link.toSpliced(nomor, 1))}
              />
            </li>
          ))}
        </ul>
      )}
      <Kolom label="Tambah link" opsional galat={galat}>
        {(atribut) => (
          <div className="flex gap-2">
            <input
              {...atribut}
              ref={refBaru}
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Tempel link di sini"
              value={baru}
              onChange={(event) => setBaru(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                tambah();
              }}
              className={`${ISIAN} min-w-0 flex-1`}
            />
            <Tombol onClick={tambah}>Tambah</Tombol>
          </div>
        )}
      </Kolom>
    </div>
  );
}
