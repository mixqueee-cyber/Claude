import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { idBaru } from '../../data/koleksi';
import { simpanMatkul } from '../../data/matkul';
import { adaPerubahan } from '../../data/bandingkan';
import { useData } from '../../data/PenyediaData';
import { tulisPerubahan } from '../../data/perubahan';
import { STIKER, WARNA, type IsiMatkul, type Matkul, type Warna } from '../../data/tipe';
import { kembali } from '../../halaman';
import { Bagian, gayaWarna, Halaman } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { useKetikan } from '../../ui/ketikan';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { stikerDari } from '../../data/stiker';
import { PilihStiker } from '../../ui/gambar/PilihStiker';
import { chip } from '../../ui/Matkul';
import { EditorTautan } from '../../ui/Tautan';
import { Tombol } from '../../ui/Tombol';
import { PETUNJUK_CATATAN } from './CatatanMatkul';
import { HapusMatkul } from './HapusMatkul';
import { IsianJadwal } from './IsianJadwal';
import { galatJadwal, urutkanJadwal } from './jadwal';
import { pulangKe } from './riwayat';
import { kelompokkanSemester, warnaBerikutnya } from './urutan';

// Data matkul tidak mencatat kapan disimpan, jadi semester yang terakhir dipakai hanya diketahui selama
// aplikasi terbuka. Sebelum itu, dipakai semester terbaru dari matkul yang ada.
let semesterTerakhir: string | undefined;

const isiBaru = (semua: Matkul[]): IsiMatkul => ({
  nama: '',
  dosen: '',
  warna: warnaBerikutnya(semua),
  stiker: null,
  semester: semesterTerakhir ?? kelompokkanSemester(semua)[0]?.semester ?? '',
  jadwal: [],
  link: [],
  catatan: '',
});

function isiDari({ id: _, belumTerkirim: __, ...isi }: Matkul): IsiMatkul {
  return { ...isi, jadwal: urutkanJadwal(isi.jadwal) };
}

/** Tanpa `matkul` berarti menambah yang baru. */
export function FormMatkul({ matkul }: { matkul?: Matkul }) {
  const { uid, matkul: semua } = useData();
  const tulis = useTulis();
  // Diambil sekali saat form dibuka, jadi data yang datang dari perangkat lain tidak menimpa ketikan.
  const [id] = useState(() => matkul?.id ?? idBaru(uid, 'matkul'));
  const [awal] = useState(() => (matkul ? isiDari(matkul) : isiBaru(semua)));
  const [isi, setIsi] = useState(awal);
  const [diperiksa, setDiperiksa] = useState(false);
  const [menunggu, setMenunggu] = useState<{ sebelum: Matkul | undefined }>();

  const ubah = (perubahan: Partial<IsiMatkul>) => setIsi((lama) => ({ ...lama, ...perubahan }));
  const tersimpan = semua.find((satu) => satu.id === id);
  useKetikan();

  // Pindah begitu isinya muncul di perangkat, supaya rinciannya tidak sempat tampil "tidak ditemukan".
  // Ini tidak menunggu cloud, jadi tetap jalan saat offline.
  useEffect(() => {
    if (!menunggu || !tersimpan || tersimpan === menunggu.sebelum) return;
    setMenunggu(undefined);
    pulangKe(`#/matkul/${id}`);
  }, [menunggu, tersimpan, id]);

  function simpan(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menunggu) return;
    const form = event.currentTarget;

    if (!isi.nama.trim() || isi.jadwal.some(galatJadwal)) {
      flushSync(() => setDiperiksa(true));
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    const rapi: IsiMatkul = {
      nama: isi.nama.trim(),
      dosen: isi.dosen.trim(),
      warna: isi.warna,
      stiker: isi.stiker,
      semester: isi.semester.trim(),
      jadwal: isi.jadwal === awal.jadwal ? awal.jadwal : isi.jadwal.map((satu) => ({ ...satu, ruang: satu.ruang.trim() })),
      link: isi.link,
      catatan: isi.catatan.trimEnd(),
    };
    if (rapi.semester !== awal.semester || !matkul) semesterTerakhir = rapi.semester;

    if (!tersimpan) {
      tulis(simpanMatkul(uid, id, rapi));
      setMenunggu({ sebelum: undefined });
      return;
    }
    if (!adaPerubahan(awal, rapi)) {
      pulangKe(`#/matkul/${id}`);
      return;
    }
    tulis(tulisPerubahan(uid, 'matkul', id, { awal, baru: rapi, kini: isiDari(tersimpan), pulihkan: () => simpanMatkul(uid, id, rapi) }));
    setMenunggu({ sebelum: tersimpan });
  }

  return (
    <Halaman
      judul={matkul ? 'Ubah matkul' : 'Matkul baru'}
      warna={isi.warna}
      kembali={{ nama: 'Batal', ke: () => kembali(matkul ? `#/matkul/${id}` : '#/matkul') }}
      aksi={<></>}
    >
      <form onSubmit={simpan} noValidate>
        <div className="mb-7 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Kolom label="Nama" galat={diperiksa && !isi.nama.trim() ? 'Tulis dulu nama matkulnya.' : undefined}>
              {(atribut) => (
                <input
                  {...atribut}
                  type="text"
                  required
                  autoComplete="off"
                  value={isi.nama}
                  onChange={(event) => ubah({ nama: event.target.value })}
                  className={ISIAN}
                />
              )}
            </Kolom>
          </div>
          <Kolom label="Dosen" opsional>
            {(atribut) => (
              <input
                {...atribut}
                type="text"
                autoComplete="off"
                value={isi.dosen}
                onChange={(event) => ubah({ dosen: event.target.value })}
                className={ISIAN}
              />
            )}
          </Kolom>
          <Kolom label="Semester" opsional>
            {(atribut) => (
              <input
                {...atribut}
                type="text"
                autoComplete="off"
                placeholder="Semester 5"
                value={isi.semester}
                onChange={(event) => ubah({ semester: event.target.value })}
                className={ISIAN}
              />
            )}
          </Kolom>
          <div className="md:col-span-2">
            <PilihWarna nilai={isi.warna} ubah={(warna) => ubah({ warna })} />
          </div>
          <div className="md:col-span-2" style={gayaWarna(isi.warna)}>
            <PilihStiker pilihan={STIKER} nilai={stikerDari(isi)} ubah={(stiker) => ubah({ stiker })} />
          </div>
        </div>

        <Bagian judul="Jadwal">
          <IsianJadwal jadwal={isi.jadwal} ubah={(jadwal) => ubah({ jadwal })} periksa={diperiksa} />
        </Bagian>

        <Bagian judul="Link">
          <EditorTautan link={isi.link} ubah={(link) => ubah({ link })} />
        </Bagian>

        <Kolom label="Catatan" opsional petunjuk={PETUNJUK_CATATAN}>
          {(atribut) => (
            <textarea
              {...atribut}
              value={isi.catatan}
              onChange={(event) => ubah({ catatan: event.target.value })}
              className={`${ISIAN} field-sizing-content min-h-28`}
            />
          )}
        </Kolom>

        <Tombol type="submit" ragam="utama" className="mt-6 w-full md:w-auto md:px-6">
          Simpan matkul
        </Tombol>
      </form>
      {matkul && (
        <div className="mt-10 border-t border-garis pt-5">
          <HapusMatkul matkul={matkul} />
        </div>
      )}
    </Halaman>
  );
}

const namaWarna = (warna: Warna) => warna.charAt(0).toUpperCase() + warna.slice(1);

function PilihWarna({ nilai, ubah }: { nilai: Warna; ubah: (warna: Warna) => void }) {
  const nama = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">Warna</legend>
      <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
        {WARNA.map((warna) => (
          <label
            key={warna}
            style={gayaWarna(warna)}
            className={`${chip(warna === nilai)} cursor-pointer justify-center has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta`}
          >
            <input
              type="radio"
              name={nama}
              value={warna}
              checked={warna === nilai}
              onChange={() => ubah(warna)}
              className="sr-only"
            />
            {namaWarna(warna)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
