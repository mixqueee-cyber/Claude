import { useState } from 'react';
import { useData } from '../../data/PenyediaData';
import type { Matkul, Tugas } from '../../data/tipe';
import { kelompokkanTugas, selisihHari, useSekarang } from '../../data/waktu';
import { BarisGeser } from '../../ui/BarisGeser';
import { BarisTab, PanelTab, type Tab } from '../../ui/BarisTab';
import { Adegan } from '../../ui/gambar/Adegan';
import { Bagian, Halaman, Kosong, gayaWarna } from '../../ui/Halaman';
import { chip } from '../../ui/Matkul';
import { Tombol } from '../../ui/Tombol';
import { BarisTugas } from '../../ui/Tugas';
import { matkulBertugas, saringTugas, urutkanTerkumpul, type SaringanStatus } from './daftar';

const TERKUMPUL_AWAL = 30;

type Saringan = { status: SaringanStatus; matkulId: string | null; semuaTerkumpul: boolean };

// Diingat selama aplikasi terbuka, supaya daftarnya masih sama saat kembali dari halaman lain.
let terakhir: Saringan = { status: 'aktif', matkulId: null, semuaTerkumpul: false };

export function DaftarTugas() {
  const { matkul, tugas } = useData();
  const sekarang = useSekarang();
  const [saringan, setSaringan] = useState(terakhir);
  const { status } = saringan;

  function saring(perubahan: Partial<Saringan>) {
    terakhir = { ...saringan, ...perubahan };
    setSaringan(terakhir);
  }

  const pilihanMatkul = matkulBertugas(matkul, tugas);
  // Matkul yang diingat bisa sudah dihapus atau tidak punya tugas lagi.
  const dipilih = pilihanMatkul.find(({ id }) => id === saringan.matkulId);
  const tampil = saringTugas(tugas, status, dipilih?.id ?? null);

  const mingguIni = tugas.filter(
    ({ deadline, status: satu }) => deadline && satu !== 'dikumpulkan' && selisihHari(sekarang, deadline) <= 7,
  ).length;
  const ringkasan = tugas.length === 0 ? undefined : mingguIni > 0 ? `${mingguIni} menunggu sampai minggu depan` : 'Minggu ini aman';

  const tab: Tab<SaringanStatus>[] = [
    { id: 'aktif', judul: 'Aktif', jumlah: saringTugas(tugas, 'aktif', null).length },
    { id: 'belum', judul: 'Belum' },
    { id: 'dikerjakan', judul: 'Dikerjakan' },
    { id: 'dikumpulkan', judul: 'Dikumpulkan' },
  ];

  return (
    <Halaman
      judul="Tugas"
      warna="jambu"
      pemandangan="tugas"
      gambar={<Adegan nama="tugas" />}
      keterangan={ringkasan}
      utama={{ teks: 'Tugas', href: '#/tugas/baru' }}
      tab={
        // Jarak tab dirapatkan di HP supaya keempatnya muat di layar 360 px.
        <BarisGeser
          aktif={status}
          className="-mr-4 md:mr-0 max-md:[&_[role=tab]]:px-2 [&_[role=tab]]:-outline-offset-4"
        >
          <BarisTab nama="Status tugas" tab={tab} aktif={status} pilih={(baru) => saring({ status: baru })} />
        </BarisGeser>
      }
    >
      <PanelTab aktif={status}>
        {pilihanMatkul.length > 0 && (
          <PilihanMatkul matkul={pilihanMatkul} dipilih={dipilih} pilih={(matkulId) => saring({ matkulId })} />
        )}
        {tampil.length === 0 ? (
          <DaftarKosong
            status={status}
            belumAdaTugas={tugas.length === 0}
            matkul={dipilih}
            semuaMatkul={() => saring({ matkulId: null })}
          />
        ) : status === 'dikumpulkan' ? (
          <Terkumpul
            tugas={tampil}
            sekarang={sekarang}
            semua={saringan.semuaTerkumpul}
            tampilkanSemua={() => saring({ semuaTerkumpul: true })}
          />
        ) : (
          kelompokkanTugas(tampil, sekarang).map(({ judul, isi }) => (
            <Bagian key={judul} judul={judul}>
              <ul>
                {isi.map((satu) => (
                  <BarisTugas key={satu.id} tugas={satu} sekarang={sekarang} />
                ))}
              </ul>
            </Bagian>
          ))
        )}
      </PanelTab>
    </Halaman>
  );
}

type IsiPilihan = { matkul: Matkul[]; dipilih: Matkul | undefined; pilih: (id: string | null) => void };

function PilihanMatkul({ matkul, dipilih, pilih }: IsiPilihan) {
  return (
    <BarisGeser aktif={dipilih?.id ?? ''} className="-mx-4 -mt-2 mb-1 px-4 pt-2 pb-5 md:-mx-2 md:px-2">
      <div role="group" aria-label="Saring menurut matkul" className="flex w-max gap-2 md:w-auto md:flex-wrap">
        {[{ id: null, nama: 'Semua', warna: undefined }, ...matkul].map((satu) => {
          const aktif = satu.id === (dipilih?.id ?? null);
          return (
            <button
              key={satu.id ?? ''}
              type="button"
              aria-pressed={aktif}
              title={satu.nama}
              onClick={() => pilih(satu.id)}
              style={gayaWarna(satu.warna)}
              className={`${chip(aktif)} max-w-60 md:max-w-none`}
            >
              <span className="truncate">{satu.nama}</span>
            </button>
          );
        })}
      </div>
    </BarisGeser>
  );
}

type IsiTerkumpul = { tugas: Tugas[]; sekarang: Date; semua: boolean; tampilkanSemua: () => void };

function Terkumpul({ tugas, sekarang, semua, tampilkanSemua }: IsiTerkumpul) {
  const terurut = urutkanTerkumpul(tugas);
  const tampil = semua ? terurut : terurut.slice(0, TERKUMPUL_AWAL);
  const sisa = terurut.length - tampil.length;
  return (
    <>
      <ul aria-label="Tugas yang sudah dikumpulkan">
        {tampil.map((satu) => (
          <BarisTugas key={satu.id} tugas={satu} sekarang={sekarang} />
        ))}
      </ul>
      {sisa > 0 && (
        <Tombol className="mt-4" onClick={tampilkanSemua}>
          Tampilkan {sisa} tugas lainnya
        </Tombol>
      )}
    </>
  );
}

const PESAN_KOSONG: Record<SaringanStatus, string> = {
  aktif: 'Semua tugas sudah dikumpulkan. Kalau ada tugas baru, catat dengan tombol + Tugas.',
  belum: 'Tidak ada tugas yang belum dimulai. Tugas baru yang kamu catat akan muncul di sini.',
  dikerjakan: 'Belum ada tugas yang sedang dikerjakan. Ketuk lingkaran di samping tugas begitu kamu mulai mengerjakannya.',
  dikumpulkan: 'Belum ada tugas yang dikumpulkan. Ketuk lingkaran di samping tugas sampai penuh, lalu tugasnya pindah ke sini.',
};

const SEBUTAN: Record<SaringanStatus, string> = {
  aktif: 'yang perlu dikerjakan',
  belum: 'yang belum dimulai',
  dikerjakan: 'yang sedang dikerjakan',
  dikumpulkan: 'yang sudah dikumpulkan',
};

type IsiKosong = {
  status: SaringanStatus;
  belumAdaTugas: boolean;
  matkul: Matkul | undefined;
  semuaMatkul: () => void;
};

function DaftarKosong({ status, belumAdaTugas, matkul, semuaMatkul }: IsiKosong) {
  if (matkul) {
    return (
      <Kosong gambar={<Adegan nama="santai" />} aksi={<Tombol onClick={semuaMatkul}>Tampilkan semua matkul</Tombol>}>
        Tidak ada tugas {matkul.nama} {SEBUTAN[status]}.
      </Kosong>
    );
  }
  if (belumAdaTugas) {
    return <Kosong gambar={<Adegan nama="santai" />}>Belum ada tugas. Catat yang pertama dengan tombol + Tugas. Cukup isi judulnya, sisanya bisa menyusul.</Kosong>;
  }
  return <Kosong gambar={<Adegan nama={status === 'aktif' ? 'beres' : 'santai'} />}>{PESAN_KOSONG[status]}</Kosong>;
}
