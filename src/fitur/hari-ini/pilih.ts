import type { Hari, Matkul, Tugas } from '../../data/tipe';
import { hariKe, jadwalPada, kelompokkanTugas, type JudulKelompok, type Kelas } from '../../data/waktu';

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
