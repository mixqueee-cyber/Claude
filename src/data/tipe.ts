/** Warna matkul. Nilai warnanya ada di src/gaya.css. */
export const WARNA = ['jambu', 'pepaya', 'nangka', 'melon', 'pandan', 'langit', 'telang', 'ubi'] as const;
export type Warna = (typeof WARNA)[number];

export type Tautan = { label: string; url: string };

/** Senin = 1 sampai Minggu = 7. */
export type Hari = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Jam ditulis "HH:mm", 24 jam. */
export type Jadwal = { hari: Hari; mulai: string; selesai: string; ruang: string };

export type IsiMatkul = {
  nama: string;
  dosen: string;
  warna: Warna;
  semester: string;
  jadwal: Jadwal[];
  link: Tautan[];
  /** Markdown sederhana. */
  catatan: string;
};

export type StatusTugas = 'belum' | 'dikerjakan' | 'dikumpulkan';

export type IsiTugas = {
  judul: string;
  matkulId: string | null;
  deadline: Date | null;
  status: StatusTugas;
  link: Tautan[];
  /** Markdown sederhana. */
  catatan: string;
};

/** Data yang sudah ada di perangkat. `belumTerkirim` berarti masih menunggu internet. */
type Tersimpan = { id: string; belumTerkirim: boolean };

export type Matkul = IsiMatkul & Tersimpan;
export type Tugas = IsiTugas & Tersimpan;

export type LinkMasuk = Tersimpan & {
  url: string;
  /** Teks asli yang ditempel atau dibagikan, sebelum dirapikan menjadi url. */
  teks: string;
  disimpanPada: Date;
};
