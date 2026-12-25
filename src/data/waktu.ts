import { useSyncExternalStore } from 'react';
import type { Hari, Jadwal, Matkul, Tugas } from './tipe';

const SEHARI = 24 * 60 * 60 * 1000;

export const NAMA_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;
const HARI_PENDEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;
const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;

export const hariKe = (tanggal: Date): Hari => (((tanggal.getDay() + 6) % 7) + 1) as Hari;
export const namaHari = (hari: Hari) => NAMA_HARI[hari - 1]!;
export const hariPendek = (hari: Hari) => HARI_PENDEK[hari - 1]!;

/** Selisih tanggal di kalender. Jam 23.59 ke 00.01 besoknya dihitung satu hari. */
export function selisihHari(dari: Date, ke: Date): number {
  const awal = Date.UTC(dari.getFullYear(), dari.getMonth(), dari.getDate());
  const akhir = Date.UTC(ke.getFullYear(), ke.getMonth(), ke.getDate());
  return Math.round((akhir - awal) / SEHARI);
}

const duaAngka = (angka: number) => String(angka).padStart(2, '0');

/** Jam dari sebuah tanggal, misalnya "23.59". */
export const jamDari = (tanggal: Date) => `${duaAngka(tanggal.getHours())}.${duaAngka(tanggal.getMinutes())}`;

/** "08:00" dari data jadwal menjadi "08.00". */
export const tampilJam = (jam: string) => jam.replace(':', '.');

/** "12 Jan", atau "12 Jan 2027" kalau tahunnya berbeda dari sekarang. */
export function tanggalPendek(tanggal: Date, sekarang: Date): string {
  const dasar = `${tanggal.getDate()} ${BULAN_PENDEK[tanggal.getMonth()]}`;
  return tanggal.getFullYear() === sekarang.getFullYear() ? dasar : `${dasar} ${tanggal.getFullYear()}`;
}

export type LabelDeadline = { utama: string; rinci: string; terlambat: boolean };

/** Deadline dalam bahasa sehari-hari: "Besok" dan "23.59", atau "Telat 2 hari" dan "Rab 23.59". */
export function labelDeadline(deadline: Date, sekarang: Date): LabelDeadline {
  const jam = jamDari(deadline);
  const lewat = sekarang.getTime() - deadline.getTime();
  const hari = selisihHari(sekarang, deadline);

  if (lewat > 0) {
    const menit = Math.max(1, Math.floor(lewat / 60_000));
    const lama = menit < 60 ? `${menit} menit` : lewat < SEHARI ? `${Math.floor(menit / 60)} jam` : `${-hari} hari`;
    const tanggal = -hari < 7 ? hariPendek(hariKe(deadline)) : tanggalPendek(deadline, sekarang);
    return { utama: `Telat ${lama}`, rinci: `${tanggal} ${jam}`, terlambat: true };
  }

  const utama =
    hari === 0
      ? 'Hari ini'
      : hari === 1
        ? 'Besok'
        : hari < 7
          ? namaHari(hariKe(deadline))
          : tanggalPendek(deadline, sekarang);
  return { utama, rinci: jam, terlambat: false };
}

/** Deadline terdekat dulu, tanpa deadline paling akhir. */
export function urutkanTugas(tugas: Tugas[]): Tugas[] {
  return tugas.toSorted(
    (a, b) =>
      (a.deadline?.getTime() ?? Infinity) - (b.deadline?.getTime() ?? Infinity) || a.judul.localeCompare(b.judul, 'id'),
  );
}

const KELOMPOK = ['Terlambat', 'Hari ini', 'Besok', '7 hari ke depan', 'Nanti', 'Tanpa deadline'] as const;
export type JudulKelompok = (typeof KELOMPOK)[number];

function kelompokDari({ deadline }: Tugas, sekarang: Date): JudulKelompok {
  if (!deadline) return 'Tanpa deadline';
  if (deadline < sekarang) return 'Terlambat';
  const hari = selisihHari(sekarang, deadline);
  if (hari === 0) return 'Hari ini';
  if (hari === 1) return 'Besok';
  return hari <= 7 ? '7 hari ke depan' : 'Nanti';
}

/** Membagi tugas menurut kedekatan deadline. Kelompok yang kosong tidak ikut. */
export function kelompokkanTugas(tugas: Tugas[], sekarang: Date): { judul: JudulKelompok; isi: Tugas[] }[] {
  const terurut = urutkanTugas(tugas);
  return KELOMPOK.map((judul) => ({
    judul,
    isi: terurut.filter((satu) => kelompokDari(satu, sekarang) === judul),
  })).filter(({ isi }) => isi.length > 0);
}

export type Kelas = { matkul: Matkul; jadwal: Jadwal };

/** Semua kuliah pada satu hari, diurutkan menurut jam mulai. */
export function jadwalPada(matkul: Matkul[], hari: Hari): Kelas[] {
  return matkul
    .flatMap((satu) => satu.jadwal.filter((jadwal) => jadwal.hari === hari).map((jadwal) => ({ matkul: satu, jadwal })))
    .toSorted((a, b) => a.jadwal.mulai.localeCompare(b.jadwal.mulai));
}

const jamMenit = (tanggal: Date) => `${duaAngka(tanggal.getHours())}:${duaAngka(tanggal.getMinutes())}`;

/** Keadaan kelas hari ini. Hanya berlaku kalau `jadwal.hari` adalah hari ini. */
export function keadaanKelas(jadwal: Jadwal, sekarang: Date): 'selesai' | 'berlangsung' | 'nanti' {
  const jam = jamMenit(sekarang);
  if (jam >= jadwal.selesai) return 'selesai';
  return jam >= jadwal.mulai ? 'berlangsung' : 'nanti';
}

/** Pertemuan terdekat sebuah matkul, misalnya "Hari ini 13.00", "Besok 08.00", atau "Jum 08.00". */
export function kelasBerikutnya({ jadwal }: Matkul, sekarang: Date): string | null {
  const hariIni = hariKe(sekarang);
  const [terdekat] = jadwal
    .map((satu) => {
      const jarak = (satu.hari - hariIni + 7) % 7;
      const sudahLewat = jarak === 0 && keadaanKelas(satu, sekarang) === 'selesai';
      return { satu, jarak: sudahLewat ? 7 : jarak };
    })
    .toSorted((a, b) => a.jarak - b.jarak || a.satu.mulai.localeCompare(b.satu.mulai));
  if (!terdekat) return null;
  const hari = terdekat.jarak === 0 ? 'Hari ini' : terdekat.jarak === 1 ? 'Besok' : hariPendek(terdekat.satu.hari);
  return `${hari} ${tampilJam(terdekat.satu.mulai)}`;
}

let terakhir = new Date();

// Nilainya hanya berganti paling cepat setiap 30 detik, supaya React tidak menggambar ulang terus-menerus.
function ambilSekarang(): Date {
  if (Date.now() - terakhir.getTime() >= 30_000) terakhir = new Date();
  return terakhir;
}

function pantauWaktu(berubah: () => void) {
  const pengulang = setInterval(berubah, 30_000);
  document.addEventListener('visibilitychange', berubah);
  return () => {
    clearInterval(pengulang);
    document.removeEventListener('visibilitychange', berubah);
  };
}

/** Waktu sekarang yang ikut bergerak, juga setelah aplikasi lama tidak dibuka. */
export const useSekarang = (): Date => useSyncExternalStore(pantauWaktu, ambilSekarang);
