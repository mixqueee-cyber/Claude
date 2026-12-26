/** Warna matkul. Nilai warnanya ada di src/gaya.css. */
export const WARNA = ['jambu', 'pepaya', 'nangka', 'melon', 'pandan', 'langit', 'telang', 'ubi'] as const;
export type Warna = (typeof WARNA)[number];

/** Gambar tempel di map matkul. Gambarnya ada di src/ui/gambar/Stiker.tsx. */
export const STIKER = [
  'buku', 'grafik', 'kalkulator', 'timbangan', 'obrolan', 'lampu', 'labu', 'atom', 'laptop', 'palet', 'globe', 'hati',
] as const;
export type Stiker = (typeof STIKER)[number];

export type Tautan = { label: string; url: string };

/** Senin = 1 sampai Minggu = 7. */
export type Hari = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Jam ditulis "HH:mm", 24 jam. */
export type Jadwal = { hari: Hari; mulai: string; selesai: string; ruang: string };

export type IsiMatkul = {
  nama: string;
  dosen: string;
  warna: Warna;
  /** Kosong berarti dipilihkan dari namanya. */
  stiker: Stiker | null;
  semester: string;
  jadwal: Jadwal[];
  link: Tautan[];
  /** Markdown sederhana. */
  catatan: string;
};

/** Satu langkah kecil di dalam tugas. */
export type Langkah = { id: string; teks: string; selesai: boolean; urutan: number };

export type StatusTugas = 'belum' | 'dikerjakan' | 'dikumpulkan';

export type IsiTugas = {
  judul: string;
  matkulId: string | null;
  deadline: Date | null;
  status: StatusTugas;
  langkah: Langkah[];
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
