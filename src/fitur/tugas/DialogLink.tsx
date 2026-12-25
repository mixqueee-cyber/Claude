import { useState, type SubmitEvent } from 'react';
import { bacaLink } from '../../data/link';
import { namaLink } from '../../data/namaLink';
import type { Tautan } from '../../data/tipe';
import { Dialog } from '../../ui/Dialog';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol } from '../../ui/Tombol';

/** Menambah satu link tanpa membuka form lengkap. */
export function DialogLink({ tutup, simpan }: { tutup: () => void; simpan: (tautan: Tautan) => void }) {
  const [alamat, setAlamat] = useState('');
  const [nama, setNama] = useState('');
  const [galat, setGalat] = useState<string>();

  // method="dialog" menutup dialognya sendiri dan mengembalikan fokus ke tombol yang membukanya.
  function kirim(event: SubmitEvent<HTMLFormElement>) {
    const hasil = bacaLink(alamat);
    if ('galat' in hasil) {
      event.preventDefault();
      setGalat(hasil.galat);
      return;
    }
    simpan({ label: nama.trim() || namaLink(hasil.url), url: hasil.url });
  }

  return (
    <Dialog judul="Tambah link" tutup={tutup}>
      <form method="dialog" onSubmit={kirim} noValidate className="space-y-4">
        <Kolom label="Link" galat={galat}>
          {(atribut) => (
            <input
              {...atribut}
              // Atribut aslinya yang dibaca showModal(). autoFocus milik React berjalan sebelum dialognya terbuka.
              ref={(isian) => isian?.setAttribute('autofocus', '')}
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Tempel link di sini"
              value={alamat}
              onChange={(event) => setAlamat(event.target.value)}
              className={ISIAN}
            />
          )}
        </Kolom>
        <Kolom label="Nama" opsional petunjuk="Misalnya Soal atau Tempat mengumpulkan.">
          {(atribut) => (
            <input
              {...atribut}
              type="text"
              autoComplete="off"
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              className={ISIAN}
            />
          )}
        </Kolom>
        <Tombol type="submit" ragam="utama" className="w-full">
          Simpan link
        </Tombol>
      </form>
    </Dialog>
  );
}
