import { useState } from 'react';
import { useData } from '../../data/PenyediaData';
import { hapusTugas, kembalikanTugas, tambahLink, ubahStatus } from '../../data/tugas';
import type { StatusTugas, Tugas } from '../../data/tipe';
import { useSekarang } from '../../data/waktu';
import { kembali } from '../../halaman';
import { Catatan } from '../../ui/Catatan';
import { DialogLink } from '../../ui/DialogLink';
import { Bagian, Halaman, Kosong } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { DaftarTautan } from '../../ui/Tautan';
import { TautanIkon, TautanTombol, Tombol } from '../../ui/Tombol';
import { IkonStatus, NAMA_STATUS } from '../../ui/Tugas';
import { deadlineLengkap, deadlineSingkat } from './deadline';

const KEMBALI = { nama: 'Kembali', ke: () => kembali('#/tugas') };

export function RincianTugas({ id }: { id: string }) {
  const tugas = useData().tugas.find((satu) => satu.id === id);
  return tugas ? <Rincian tugas={tugas} /> : <TidakDitemukan />;
}

export function TidakDitemukan() {
  return (
    <Halaman judul="Tugas tidak ditemukan" warna="jambu" kembali={KEMBALI}>
      <Kosong aksi={<TautanTombol href="#/tugas">Lihat semua tugas</TautanTombol>}>
        Tugas ini sudah dihapus, atau alamatnya salah.
      </Kosong>
    </Halaman>
  );
}

function Rincian({ tugas }: { tugas: Tugas }) {
  const { uid, matkul } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [menambahLink, setMenambahLink] = useState(false);
  const milik = matkul.find(({ id }) => id === tugas.matkulId);

  function hapus() {
    tulis(hapusTugas(uid, tugas.id));
    kabari({
      teks: 'Tugas dihapus.',
      aksi: { label: 'Urungkan', lakukan: () => tulis(kembalikanTugas(uid, tugas)) },
    });
    kembali('#/tugas');
  }

  return (
    <Halaman
      judul={tugas.judul}
      warna={milik?.warna ?? 'jambu'}
      kembali={KEMBALI}
      aksi={<TautanIkon ikon="ubah" nama="Ubah tugas" href={`#/tugas/${tugas.id}/ubah?dari=rincian`} />}
      keterangan={
        <span className="-mb-2 flex flex-wrap items-center gap-x-4">
          {milik && (
            <a
              href={`#/matkul/${milik.id}`}
              className="inline-flex min-h-11 items-center py-1.5 font-semibold underline decoration-tinta/30 decoration-2 underline-offset-4 hover:decoration-tinta"
            >
              {milik.nama}
            </a>
          )}
          <DeadlineSingkat tugas={tugas} />
        </span>
      }
    >
      <PilihStatus nilai={tugas.status} ubah={(status) => tulis(ubahStatus(uid, tugas.id, status))} />

      <Bagian
        judul="Link"
        aksi={
          <Tombol ragam="teks" ikon="tambah" className="-mr-4" onClick={() => setMenambahLink(true)}>
            Tambah link
          </Tombol>
        }
      >
        {tugas.link.length > 0 ? (
          <DaftarTautan link={tugas.link} />
        ) : (
          <p className="text-redup">Belum ada link. Simpan link soal atau tempat mengumpulkannya di sini.</p>
        )}
      </Bagian>
      {tugas.deadline && (
        <Bagian judul="Deadline">
          <p>{deadlineLengkap(tugas.deadline)}</p>
        </Bagian>
      )}
      {tugas.catatan.trim() && (
        <Bagian judul="Catatan">
          <Catatan isi={tugas.catatan} />
        </Bagian>
      )}
      <Tombol ragam="teks" ikon="hapus" className="-ml-4 text-bahaya!" onClick={hapus}>
        Hapus tugas
      </Tombol>

      {menambahLink && (
        <DialogLink tutup={() => setMenambahLink(false)} simpan={(tautan) => tulis(tambahLink(uid, tugas.id, tautan))} />
      )}
    </Halaman>
  );
}

function DeadlineSingkat({ tugas }: { tugas: Tugas }) {
  const { teks, terlambat } = deadlineSingkat(tugas, useSekarang());
  return (
    <span className="flex min-h-11 items-center">
      <span className={terlambat ? 'rounded-kecil bg-bahaya px-1.5 py-px font-semibold text-kertas' : ''}>{teks}</span>
    </span>
  );
}

const STATUS = Object.keys(NAMA_STATUS) as StatusTugas[];

function PilihStatus({ nilai, ubah }: { nilai: StatusTugas; ubah: (status: StatusTugas) => void }) {
  return (
    <fieldset className="mb-7">
      <legend className="sr-only">Status</legend>
      <div className="grid max-w-lg grid-cols-3 gap-2">
        {STATUS.map((status) => (
          <label
            key={status}
            className={`flex min-h-11 cursor-pointer flex-col items-center gap-1.5 rounded-sedang bg-abu px-1 py-2.5 text-kecil outline-offset-2 has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta md:flex-row md:justify-center md:gap-2 md:text-isi ${
              status === nilai ? 'font-bold inset-ring-[2.5px] inset-ring-tinta' : 'font-medium'
            }`}
          >
            <input
              type="radio"
              name="status"
              checked={status === nilai}
              onChange={() => ubah(status)}
              className="sr-only"
            />
            <IkonStatus status={status} />
            {NAMA_STATUS[status]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
