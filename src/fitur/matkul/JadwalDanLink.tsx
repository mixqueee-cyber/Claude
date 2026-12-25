import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { bacaLink } from '../../data/link';
import { tambahTautan } from '../../data/matkul';
import { namaLink } from '../../data/namaLink';
import { useData } from '../../data/PenyediaData';
import type { Matkul } from '../../data/tipe';
import { namaHari } from '../../data/waktu';
import { Dialog } from '../../ui/Dialog';
import { Bagian } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { DaftarTautan } from '../../ui/Tautan';
import { TautanTombol, Tombol } from '../../ui/Tombol';
import { rentangJam, urutkanJadwal } from './jadwal';

export function JadwalDanLink({ matkul }: { matkul: Matkul }) {
  const [menambah, setMenambah] = useState(false);
  return (
    <>
      <Bagian judul="Jadwal">
        {matkul.jadwal.length > 0 ? (
          <ul className="divide-y divide-garis">
            {urutkanJadwal(matkul.jadwal).map((jadwal, nomor) => (
              <li key={nomor} className="grid grid-cols-[4rem_6.5rem_1fr] gap-x-3 py-2.5">
                <span className="font-semibold">{namaHari(jadwal.hari)}</span>
                <span className="tabular-nums">{rentangJam(jadwal)}</span>
                <span className="min-w-0 text-redup">{jadwal.ruang}</span>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="text-redup">Belum ada jadwal. Kalau diisi, kelasnya muncul di Hari Ini.</p>
            <TautanTombol href={`#/matkul/${matkul.id}/ubah`} className="mt-3">
              Isi jadwal
            </TautanTombol>
          </>
        )}
      </Bagian>
      <Bagian
        judul="Link"
        aksi={
          <Tombol ikon="tambah" onClick={() => setMenambah(true)}>
            Tambah link
          </Tombol>
        }
      >
        {matkul.link.length > 0 ? (
          <DaftarTautan link={matkul.link} />
        ) : (
          <p className="text-redup">
            Belum ada link. Simpan yang sering kamu buka, misalnya Google Classroom atau grup WhatsApp kelas.
          </p>
        )}
      </Bagian>
      {menambah && <DialogLink matkulId={matkul.id} tutup={() => setMenambah(false)} />}
    </>
  );
}

function DialogLink({ matkulId, tutup }: { matkulId: string; tutup: () => void }) {
  const { uid } = useData();
  const tulis = useTulis();
  const [alamat, setAlamat] = useState('');
  const [nama, setNama] = useState('');
  const [galat, setGalat] = useState<string>();
  const refAlamat = useRef<HTMLInputElement>(null);

  // Tidak bisa memakai autoFocus: saat dibuka, dialog memindahkan fokus ke tombol Tutup.
  useEffect(() => refAlamat.current?.focus(), []);

  function simpan(event: SubmitEvent<HTMLFormElement>) {
    const hasil = bacaLink(alamat);
    if ('galat' in hasil) {
      event.preventDefault();
      setGalat(hasil.galat);
      refAlamat.current?.focus();
      return;
    }
    tulis(tambahTautan(uid, matkulId, { label: nama.trim() || namaLink(hasil.url), url: hasil.url }));
  }

  return (
    <Dialog judul="Tambah link" tutup={tutup}>
      {/* method="dialog": kalau tidak dibatalkan, browser menutup dialog dan mengembalikan fokus. */}
      <form method="dialog" noValidate onSubmit={simpan} className="space-y-4">
        <Kolom label="Link" galat={galat}>
          {(atribut) => (
            <input
              {...atribut}
              ref={refAlamat}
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
        <Kolom label="Nama" opsional petunjuk="Misalnya “Slide minggu 3”. Kalau kosong, diambil dari alamatnya.">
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
