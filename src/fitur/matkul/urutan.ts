import { WARNA, type Hari, type Matkul, type Warna } from '../../data/tipe';
import { hariKe, jadwalPada, keadaanKelas } from '../../data/waktu';

const hariSetelah = (hari: Hari, jarak: number) => (((hari - 1 + jarak) % 7) + 1) as Hari;

/** Kelas terdekat dulu, termasuk yang sedang berlangsung. Matkul tanpa jadwal paling akhir. */
export function urutkanMatkul(matkul: Matkul[], sekarang: Date): Matkul[] {
  const hariIni = hariKe(sekarang);
  const kelasHariIni = jadwalPada(matkul, hariIni);
  const kelas = [
    ...kelasHariIni.filter(({ jadwal }) => keadaanKelas(jadwal, sekarang) !== 'selesai'),
    ...[1, 2, 3, 4, 5, 6].flatMap((jarak) => jadwalPada(matkul, hariSetelah(hariIni, jarak))),
    // Yang hari ini sudah selesai baru bertemu lagi minggu depan.
    ...kelasHariIni,
  ];
  return [...new Set([...kelas.map((satu) => satu.matkul), ...matkul])];
}

// Angkanya dibandingkan lebih dulu, supaya "Ganjil 2027/2028" dianggap setelah "Genap 2026/2027".
const kunciSemester = (semester: string) => `${semester.match(/\d+/g)?.join(' ') ?? ''} ${semester}`;

const semesterTerbaruDulu = (a: string, b: string) =>
  kunciSemester(b).localeCompare(kunciSemester(a), 'id', { numeric: true });

/** Semester terbaru dulu, tanpa semester paling akhir. Urutan matkul di dalamnya tidak berubah. */
export function kelompokkanSemester(matkul: Matkul[]): { semester: string; isi: Matkul[] }[] {
  return [...new Set(matkul.map(({ semester }) => semester))]
    .toSorted(semesterTerbaruDulu)
    .map((semester) => ({ semester, isi: matkul.filter((satu) => satu.semester === semester) }));
}

/** Warna pertama yang belum dipakai. Kalau semuanya sudah dipakai, yang paling jarang. */
export function warnaBerikutnya(matkul: Matkul[]): Warna {
  const dipakai = (warna: Warna) => matkul.filter((satu) => satu.warna === warna).length;
  return WARNA.toSorted((a, b) => dipakai(a) - dipakai(b))[0]!;
}
