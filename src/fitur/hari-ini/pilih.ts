import type { Hari, Matkul, Tugas } from '../../data/tipe';
import {
  hariKe,
  jadwalPada,
  keadaanKelas,
  kelompokkanTugas,
  selisihHari,
  type JudulKelompok,
  type Kelas,
} from '../../data/waktu';

const MENDESAK: readonly JudulKelompok[] = ['Terlambat', 'Hari ini', 'Besok', '7 hari ke depan'];

/** Tugas yang belum dikumpulkan dan sudah terlambat atau deadline-nya dalam 7 hari. Yang terdekat dulu. */
export function perluDikerjakan(tugas: Tugas[], sekarang: Date): Tugas[] {
  const aktif = tugas.filter(({ status }) => status !== 'dikumpulkan');
  return kelompokkanTugas(aktif, sekarang)
    .filter(({ judul }) => MENDESAK.includes(judul))
    .flatMap(({ isi }) => isi);
}

/** Kuliah pertama sesudah hari ini. `jarak` 1 berarti besok. */
export function kuliahBerikutnya(matkul: Matkul[], sekarang: Date): (Kelas & { jarak: number }) | undefined {
  const hariIni = hariKe(sekarang);
  for (let jarak = 1; jarak <= 7; jarak++) {
    const [pertama] = jadwalPada(matkul, (((hariIni - 1 + jarak) % 7) + 1) as Hari);
    if (pertama) return { ...pertama, jarak };
  }
  return undefined;
}

/** Satu kalimat pembuka: sisa kuliah hari ini, lalu yang paling mendesak dari tugas. */
export function ringkasHari(matkul: Matkul[], tugas: Tugas[], sekarang: Date): string {
  const sisa = jadwalPada(matkul, hariKe(sekarang)).filter(({ jadwal }) => keadaanKelas(jadwal, sekarang) !== 'selesai');
  const aktif = tugas.filter(({ status, deadline }) => status !== 'dikumpulkan' && deadline);
  const telat = aktif.filter(({ deadline }) => deadline! < sekarang).length;
  const hariIni = aktif.filter(({ deadline }) => deadline! >= sekarang && selisihHari(sekarang, deadline!) === 0).length;

  const kuliah = sisa.length > 0 ? `${sisa.length} kuliah lagi` : '';
  const kerja = telat > 0 ? `${telat} tugas telat` : hariIni > 0 ? `${hariIni} deadline hari ini` : '';
  return [kuliah, kerja].filter(Boolean).join(', ') || 'Hari ini santai';
}
