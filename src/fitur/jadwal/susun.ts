import type { Hari, Matkul, Tugas } from '../../data/tipe';
import { hariKe, jadwalPada, urutkanTugas, type Kelas } from '../../data/waktu';

const menitDari = (jam: string) => Number(jam.slice(0, 2)) * 60 + Number(jam.slice(3, 5));

/** Senin sampai Jumat selalu tampil. Sabtu dan Minggu hanya kalau ada kuliahnya. */
export function hariTampil(matkul: Matkul[]): Hari[] {
  const terpakai = new Set(matkul.flatMap(({ jadwal }) => jadwal.map(({ hari }) => hari)));
  return ([1, 2, 3, 4, 5, 6, 7] as const).filter((hari) => hari <= 5 || terpakai.has(hari));
}

const JAM_MINIMAL = 7;

/** Jam pertama dan terakhir di kisi, dibulatkan ke jam penuh. Tidak pernah terlalu pendek supaya bentuknya tetap jadwal. */
export function rentangKisi(matkul: Matkul[]): { mulai: number; selesai: number } {
  const semua = matkul.flatMap(({ jadwal }) => jadwal);
  if (semua.length === 0) return { mulai: 8, selesai: 16 };
  const mulai = Math.floor(Math.min(...semua.map((satu) => menitDari(satu.mulai))) / 60);
  const selesai = Math.ceil(Math.max(...semua.map((satu) => menitDari(satu.selesai))) / 60);
  return { mulai, selesai: Math.min(24, Math.max(selesai, mulai + JAM_MINIMAL)) };
}

export type Kotak = Kelas & {
  /** Jarak dari atas kisi dan tingginya, dalam jam. */
  atas: number;
  tinggi: number;
  /** Kelas yang bertabrakan dibagi menjadi beberapa lajur berdampingan. */
  lajur: number;
  jumlahLajur: number;
};

export function susunHari(matkul: Matkul[], hari: Hari, mulaiKisi: number): Kotak[] {
  const kotak: Kotak[] = [];
  let rumpun: Kotak[] = [];
  let akhirRumpun = -1;

  for (const kelas of jadwalPada(matkul, hari)) {
    const mulai = menitDari(kelas.jadwal.mulai);
    const selesai = menitDari(kelas.jadwal.selesai);
    if (selesai <= mulai) continue;
    if (mulai >= akhirRumpun) {
      rumpun = [];
      akhirRumpun = -1;
    }
    const terisi = new Set(
      rumpun.filter(({ jadwal }) => menitDari(jadwal.selesai) > mulai).map(({ lajur }) => lajur),
    );
    let lajur = 0;
    while (terisi.has(lajur)) lajur++;
    const baru = { ...kelas, atas: mulai / 60 - mulaiKisi, tinggi: (selesai - mulai) / 60, lajur, jumlahLajur: 1 };
    rumpun.push(baru);
    kotak.push(baru);
    akhirRumpun = Math.max(akhirRumpun, selesai);
    const jumlahLajur = Math.max(...rumpun.map((satu) => satu.lajur)) + 1;
    rumpun.forEach((satu) => (satu.jumlahLajur = jumlahLajur));
  }
  return kotak;
}

const duaAngka = (angka: number) => String(angka).padStart(2, '0');

/** "2026-12-30", menurut tanggal setempat. */
export const kunciTanggal = (tanggal: Date) =>
  `${String(tanggal.getFullYear()).padStart(4, '0')}-${duaAngka(tanggal.getMonth() + 1)}-${duaAngka(tanggal.getDate())}`;

/** Kebalikan `kunciTanggal`. Tanggal yang tidak ada di kalender, seperti 31 Februari, menghasilkan `null`. */
export function bacaTanggal(teks: string | null): Date | null {
  const cocok = /^(\d{4})-(\d\d)-(\d\d)$/.exec(teks ?? '');
  if (!cocok) return null;
  const tanggal = new Date(Number(cocok[1]), Number(cocok[2]) - 1, Number(cocok[3]));
  return kunciTanggal(tanggal) === teks ? tanggal : null;
}

export const geserHari = (tanggal: Date, hari: number) =>
  new Date(tanggal.getFullYear(), tanggal.getMonth(), tanggal.getDate() + hari);

/** Tujuh tanggal di minggu yang sama, mulai Senin. */
export const mingguDari = (tanggal: Date): Date[] =>
  Array.from({ length: 7 }, (_, nomor) => geserHari(tanggal, nomor + 1 - hariKe(tanggal)));

/** Semua tanggal yang tampil di satu lembar kalender, per minggu dan mulai Senin. */
export function kisiBulan(bulan: Date): Date[][] {
  const awal = new Date(bulan.getFullYear(), bulan.getMonth(), 1);
  const akhir = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0);
  const minggu: Date[][] = [];
  for (let senin = mingguDari(awal)[0]!; senin <= akhir; senin = geserHari(senin, 7)) minggu.push(mingguDari(senin));
  return minggu;
}

export function tugasPerTanggal(tugas: Tugas[]): Map<string, Tugas[]> {
  const hasil = new Map<string, Tugas[]>();
  for (const satu of urutkanTugas(tugas)) {
    if (!satu.deadline) continue;
    const kunci = kunciTanggal(satu.deadline);
    hasil.set(kunci, [...(hasil.get(kunci) ?? []), satu]);
  }
  return hasil;
}
