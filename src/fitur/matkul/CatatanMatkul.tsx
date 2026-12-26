import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { Catatan } from '../../ui/Catatan';
import { Adegan } from '../../ui/gambar/Adegan';
import { Kosong } from '../../ui/Halaman';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol } from '../../ui/Tombol';

export const PETUNJUK_CATATAN = 'Untuk merapikan: **tebal**, atau “- ” di awal baris untuk daftar.';

type Isi = {
  isi: string;
  /** Ketikan yang belum disimpan. `undefined` berarti sedang tidak diubah. */
  draf: string | undefined;
  ubahDraf: (draf: string | undefined) => void;
  simpan: (catatan: string) => void;
};

export function CatatanMatkul({ isi, draf, ubahDraf, simpan }: Isi) {
  const refUbah = useRef<HTMLButtonElement>(null);

  function selesai(lakukan: () => void) {
    flushSync(lakukan);
    refUbah.current?.focus();
  }

  if (draf !== undefined) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          selesai(() => simpan(draf.trimEnd()));
        }}
      >
        <Kolom label="Catatan" petunjuk={PETUNJUK_CATATAN}>
          {(atribut) => (
            <textarea
              {...atribut}
              autoFocus
              value={draf}
              onChange={(event) => ubahDraf(event.target.value)}
              className={`${ISIAN} field-sizing-content min-h-48`}
            />
          )}
        </Kolom>
        <div className="mt-4 flex gap-2">
          <Tombol type="submit" ragam="utama">
            Simpan catatan
          </Tombol>
          <Tombol onClick={() => selesai(() => ubahDraf(undefined))}>Batal</Tombol>
        </div>
      </form>
    );
  }

  const tombol = (
    <Tombol ref={refUbah} ikon="ubah" onClick={() => ubahDraf(isi)}>
      {isi ? 'Ubah catatan' : 'Tulis catatan'}
    </Tombol>
  );
  return isi ? (
    <>
      <Catatan isi={isi} />
      <div className="mt-6">{tombol}</div>
    </>
  ) : (
    <Kosong gambar={<Adegan nama="santai" />} aksi={tombol}>
      Belum ada catatan. Cocok untuk hal yang sering dicari lagi: bobot nilai, format makalah, atau kontak dosen.
    </Kosong>
  );
}
