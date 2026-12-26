import { useState } from 'react';
import { useData } from '../../data/PenyediaData';
import { beriBonusLangkah, cabutBonusLangkah, ID_AWAL, makhlukAktif } from '../../data/harian';
import {
  centangLangkah,
  hapusLangkah,
  hitungLangkah,
  langkahBaru,
  tambahLangkah,
  ubahTeksLangkah,
} from '../../data/langkah';
import { stikerDari } from '../../data/stiker';
import { hapusTugas, kembalikanTugas, tambahLink } from '../../data/tugas';
import type { StatusTugas, Tugas } from '../../data/tipe';
import { useSekarang } from '../../data/waktu';
import { kembali } from '../../halaman';
import { Catatan } from '../../ui/Catatan';
import { DaftarLangkah, Kemajuan } from '../../ui/DaftarLangkah';
import { DialogLink } from '../../ui/DialogLink';
import { Adegan } from '../../ui/gambar/Adegan';
import { StikerPita } from '../../ui/gambar/Stiker';
import { Bagian, Halaman, Kosong } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { DaftarTautan } from '../../ui/Tautan';
import { TautanIkon, TautanTombol, Tombol } from '../../ui/Tombol';
import { IkonStatus, NAMA_STATUS } from '../../ui/Tugas';
import { useGantiStatus } from '../../ui/useGantiStatus';
import { deadlineLengkap, deadlineSingkat } from './deadline';

const KEMBALI = { nama: 'Kembali', ke: () => kembali('#/tugas') };

export function RincianTugas({ id }: { id: string }) {
  const tugas = useData().tugas.find((satu) => satu.id === id);
  return tugas ? <Rincian tugas={tugas} /> : <TidakDitemukan />;
}

export function TidakDitemukan() {
  return (
    <Halaman judul="Tugas tidak ditemukan" warna="jambu" kembali={KEMBALI}>
      <Kosong gambar={<Adegan nama="cari" />} aksi={<TautanTombol href="#/tugas">Lihat semua tugas</TautanTombol>}>
        Tugas ini sudah dihapus, atau alamatnya salah.
      </Kosong>
    </Halaman>
  );
}

function Rincian({ tugas }: { tugas: Tugas }) {
  const { uid, matkul } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const gantiStatus = useGantiStatus();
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
      lebar
      kembali={KEMBALI}
      stiker={milik && <StikerPita nama={stikerDari(milik)} />}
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
      <PilihStatus nilai={tugas.status} ubah={(status) => gantiStatus(tugas, status)} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Langkah tugas={tugas} kumpulkan={() => gantiStatus(tugas, 'dikumpulkan')} />
        <div className="lg:row-span-2">
          {tugas.deadline && (
            <Bagian judul="Deadline" kartu>
              <p>{deadlineLengkap(tugas.deadline)}</p>
            </Bagian>
          )}
          <Bagian
            judul="Link"
            kartu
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
        </div>
        <div>
          {tugas.catatan.trim() && (
            <Bagian judul="Catatan" kartu>
              <Catatan isi={tugas.catatan} />
            </Bagian>
          )}
          <Tombol ragam="teks" ikon="hapus" className="-ml-4 text-bahaya!" onClick={hapus}>
            Hapus tugas
          </Tombol>
        </div>
      </div>

      {menambahLink && (
        <DialogLink tutup={() => setMenambahLink(false)} simpan={(tautan) => tulis(tambahLink(uid, tugas.id, tautan))} />
      )}
    </Halaman>
  );
}

function Langkah({ tugas, kumpulkan }: { tugas: Tugas; kumpulkan: () => void }) {
  const { uid, harian, makhluk } = useData();
  const tulis = useTulis();
  const [mengubah, setMengubah] = useState(false);
  const { selesai, semua } = hitungLangkah(tugas);

  return (
    <Bagian
      judul="Langkah"
      kartu
      aksi={
        semua > 0 && (
          <span className="-mr-4 flex items-center">
            <Kemajuan selesai={selesai} semua={semua} className="text-kecil text-redup" />
            <Tombol ragam="teks" onClick={() => setMengubah(!mengubah)}>
              {mengubah ? 'Selesai mengubah' : 'Ubah'}
            </Tombol>
          </span>
        )
      }
    >
      {semua === 0 && (
        <p className="mb-3 text-redup">Pecah tugasnya jadi langkah kecil, lalu centang satu per satu. Daftar dari chat juga bisa ditempel.</p>
      )}
      <DaftarLangkah
        langkah={tugas.langkah}
        mengubah={mengubah && semua > 0}
        tambah={(teks) => {
          const baru = langkahBaru(uid, teks, tugas.langkah);
          if (baru.length > 0) tulis(tambahLangkah(uid, tugas.id, baru));
        }}
        ubahTeks={(id, teks) => tulis(ubahTeksLangkah(uid, tugas.id, id, teks))}
        hapus={(id) => tulis(hapusLangkah(uid, tugas.id, id))}
        centang={(id, nilai) => {
          tulis(centangLangkah(uid, tugas, id, nilai));
          tulis(nilai ? beriBonusLangkah(uid, id, makhlukAktif(makhluk)?.id ?? ID_AWAL) : cabutBonusLangkah(uid, harian, id));
        }}
      >
        {semua > 0 && selesai === semua && tugas.status !== 'dikumpulkan' && (
          <div className="muncul lubang mb-3 flex items-center gap-3 rounded-besar py-2 pr-3 pl-2">
            <Adegan nama="beres" className="w-24 shrink-0" />
            <p className="min-w-0 flex-1 text-kecil">Semua langkah beres. Sudah dikumpulkan?</p>
            <Tombol ragam="utama" onClick={kumpulkan}>
              Sudah
            </Tombol>
          </div>
        )}
      </DaftarLangkah>
    </Bagian>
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
      <div className="grid max-w-lg grid-cols-3 gap-2.5">
        {STATUS.map((status) => (
          <label
            key={status}
            className={`flex min-h-11 cursor-pointer flex-col items-center gap-1.5 tombol rounded-sedang px-1 py-2.5 text-kecil outline-offset-2 has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta md:flex-row md:justify-center md:gap-2 md:text-isi ${
              status === nilai ? 'masuk terpilih font-bold' : 'font-medium'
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
