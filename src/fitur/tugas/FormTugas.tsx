import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from 'react';
import { useData } from '../../data/PenyediaData';
import type { IsiTugas } from '../../data/tipe';
import { Halaman } from '../../ui/Halaman';
import { useKetikan } from '../../ui/ketikan';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { PilihMatkul } from '../../ui/Matkul';
import { EditorTautan } from '../../ui/Tautan';
import { Tombol } from '../../ui/Tombol';
import { JAM_BAWAAN, dariIsian, deadlineLengkap, keIsian } from './deadline';

/** Yang bisa diubah di form. Kemajuannya tidak termasuk, jadi mengubah tugas tidak pernah mengembalikannya. */
export type IsiForm = Omit<IsiTugas, 'status' | 'langkah' | 'dikumpulkanPada'>;

type Isi = { judul: string; awal: IsiForm; batal: () => void; simpan: (isi: IsiForm) => void; /** Isian tambahan sebelum catatan. */ children?: ReactNode };

/** `awal` hanya dibaca saat form dibuka. Perubahan dari perangkat lain tidak menimpa yang sedang diketik. */
export function FormTugas({ judul: judulHalaman, awal, batal, simpan, children }: Isi) {
  const { matkul } = useData();
  const [judul, setJudul] = useState(awal.judul);
  const [matkulId, setMatkulId] = useState(awal.matkulId);
  const [waktu, setWaktu] = useState(() => keIsian(awal.deadline));
  const [link, setLink] = useState(awal.link);
  const [catatan, setCatatan] = useState(awal.catatan);
  const [galat, setGalat] = useState<string>();
  const [galatWaktu, setGalatWaktu] = useState<string>();
  // Mengosongkan tanggal yang tadinya terisi berarti menghapus deadline, bukan lupa mengisinya.
  const [pernahBertanggal, setPernahBertanggal] = useState(awal.deadline !== null);
  const [terkirim, setTerkirim] = useState(false);
  const refJudul = useRef<HTMLInputElement>(null);
  const refTanggal = useRef<HTMLInputElement>(null);
  const refJam = useRef<HTMLInputElement>(null);
  useKetikan();

  // Di tugas baru, judul selalu yang pertama diisi. Di tugas lama, keyboard HP tidak perlu langsung muncul.
  useEffect(() => {
    if (!awal.judul) refJudul.current?.focus();
  }, []);

  const deadline = dariIsian(waktu.tanggal, waktu.jam);

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!judul.trim()) {
      setGalat('Isi judulnya dulu, misalnya Makalah Etika Bisnis.');
      refJudul.current?.focus();
      return;
    }
    // Tanggal yang belum lengkap terbaca kosong. Tanpa pemeriksaan ini deadline-nya hilang tanpa pesan.
    const belumLengkap = refTanggal.current?.validity.badInput || refJam.current?.validity.badInput;
    if (belumLengkap || (waktu.jam && !waktu.tanggal && !pernahBertanggal)) {
      setGalatWaktu(belumLengkap ? 'Tanggal atau jamnya belum lengkap.' : 'Pilih tanggalnya juga, atau kosongkan jamnya.');
      refTanggal.current?.focus();
      return;
    }
    setTerkirim(true);
    simpan({ judul: judul.trim(), matkulId, deadline, link, catatan });
  }

  return (
    <Halaman
      judul={judulHalaman}
      warna={matkul.find(({ id }) => id === matkulId)?.warna ?? 'jambu'}
      kembali={{ nama: 'Batal', ke: batal }}
      aksi={<></>}
    >
      <form onSubmit={kirim} noValidate className="max-w-xl space-y-6">
        <Kolom label="Judul" galat={galat}>
          {(atribut) => (
            <input
              {...atribut}
              ref={refJudul}
              type="text"
              required
              autoComplete="off"
              value={judul}
              onChange={(event) => {
                setJudul(event.target.value);
                setGalat(undefined);
              }}
              className={ISIAN}
            />
          )}
        </Kolom>

        <PilihMatkul label="Mata kuliah" matkul={matkul} nilai={matkulId} ubah={setMatkulId} />

        <div>
          <div className="grid grid-cols-[1fr_7.5rem] gap-2 md:grid-cols-[14rem_7.5rem]">
            <Kolom label="Deadline" opsional galat={galatWaktu}>
              {(atribut) => (
                <input
                  {...atribut}
                  ref={refTanggal}
                  type="date"
                  // Tanpa batas ini, kolom tahunnya menunggu enam angka.
                  max="9999-12-31"
                  value={waktu.tanggal}
                  onChange={({ target: { value: tanggal } }) => {
                    setGalatWaktu(undefined);
                    if (tanggal) setPernahBertanggal(true);
                    setWaktu(({ jam }) => ({ tanggal, jam: jam || (tanggal && JAM_BAWAAN) }));
                  }}
                  className={ISIAN}
                />
              )}
            </Kolom>
            <Kolom label="Jam">
              {(atribut) => (
                <input
                  {...atribut}
                  ref={refJam}
                  type="time"
                  value={waktu.jam}
                  onChange={({ target: { value: jam } }) => {
                    setGalatWaktu(undefined);
                    setWaktu(({ tanggal }) => ({ tanggal, jam }));
                  }}
                  className={ISIAN}
                />
              )}
            </Kolom>
          </div>
          <p className="mt-1 text-kecil text-redup">
            {deadline ? deadlineLengkap(deadline) : 'Kalau jamnya tidak diisi, dipakai 23.59.'}
          </p>
        </div>

        {/* Tanpa min-w-0, alamat link yang panjang melebarkan fieldset melewati tepi layar. */}
        <fieldset className="min-w-0">
          <legend className={link.length > 0 ? 'mb-1.5 font-semibold' : 'sr-only'}>Link</legend>
          <EditorTautan link={link} ubah={setLink} />
        </fieldset>

        {children}

        <Kolom label="Catatan" opsional petunjuk="Awali baris dengan - untuk membuat daftar. Apit dengan ** supaya tebal.">
          {(atribut) => (
            <textarea
              {...atribut}
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              className={`${ISIAN} field-sizing-content min-h-28`}
            />
          )}
        </Kolom>

        <Tombol type="submit" ragam="utama" disabled={terkirim} className="w-full md:w-auto md:px-8">
          Simpan tugas
        </Tombol>
      </form>
    </Halaman>
  );
}
