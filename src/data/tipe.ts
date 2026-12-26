/** Warna matkul. Nilai warnanya ada di src/gaya.css. */
export const WARNA = ['jambu', 'pepaya', 'nangka', 'melon', 'pandan', 'langit', 'telang', 'ubi'] as const;
export type Warna = (typeof WARNA)[number];

/** Gambar tempel di map matkul. Gambarnya ada di src/ui/gambar/Stiker.tsx. */
export const STIKER = [
  'buku', 'grafik', 'kalkulator', 'timbangan', 'obrolan', 'lampu', 'labu', 'atom', 'laptop', 'palet', 'globe', 'hati',
] as const;
export type Stiker = (typeof STIKER)[number];

/** Stiker untuk kebiasaan harian. Sebagian sama dengan stiker matkul. */
export const STIKER_HARIAN = [
  'air', 'apel', 'barbel', 'sepatu', 'bulan', 'buku', 'pensil', 'sapu', 'daun', 'hp', 'bebek', 'hati',
] as const;
export type StikerHarian = (typeof STIKER_HARIAN)[number];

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
  /** Dipakai dashboard untuk melihat tugas selesai kapan. */
  dikumpulkanPada: Date | null;
  langkah: Langkah[];
  link: Tautan[];
  /** Markdown sederhana. */
  catatan: string;
};

export const WAKTU = ['pagi', 'siang', 'malam', 'bebas'] as const;
export type Waktu = (typeof WAKTU)[number];
export const BOBOT = ['ringan', 'sedang', 'berat'] as const;
export type Bobot = (typeof BOBOT)[number];

/** Kebiasaan yang diatur sendiri oleh pengguna. */
export type IsiRutinitas = {
  nama: string;
  stiker: StikerHarian;
  /** Hari berlakunya. Tidak pernah kosong. */
  hari: Hari[];
  waktu: Waktu;
  bobot: Bobot;
  /** 1 berarti cukup dicentang. Lebih dari itu dihitung, misalnya 8 gelas. */
  target: number;
  /** Yang berhenti dilakukan diarsipkan, bukan dihapus, supaya catatan lamanya tetap punya nama. */
  arsip: boolean;
  /** Jam pengingat di HP, "HH:mm". `null` berarti tidak diingatkan. */
  pengingat: string | null;
  urutan: number;
};

export type Hadiah = { makanan: number; koin: number; /** Id makhluk yang memakannya. */ untuk: string };

/** Yang terjadi di satu hari. Id dokumennya tanggal, misalnya "2026-12-30". */
export type CatatanHarian = {
  id: string;
  isi: Record<string, Hadiah & { jumlah: number }>;
  /** Hadiah dari tugas kuliah, per kunci seperti "tugas_abc". */
  bonus: Record<string, Hadiah>;
};

export const HIASAN = ['kacamata', 'pita', 'syal', 'headphone', 'jubah', 'toga'] as const;
export type Hiasan = (typeof HIASAN)[number];

export type IsiMakhluk = {
  /** Menentukan seluruh wujudnya. Lihat src/data/makhluk.ts. */
  benih: string;
  /** Kosong berarti memakai nama jenisnya. */
  nama: string;
  menetas: boolean;
  didapat: Date;
  /** Yang paling akhir dipilih adalah yang sedang diberi makan. */
  dipilihPada: Date;
  /** Koin yang dipakai membelinya. */
  harga: number;
  hiasan: Hiasan | null;
};

/** Hiasan yang sudah dibeli. Id dokumennya nama hiasannya. */
export type HiasanMilik = { id: Hiasan; harga: number };

/** Data yang sudah ada di perangkat. `belumTerkirim` berarti masih menunggu internet. */
type Tersimpan = { id: string; belumTerkirim: boolean };

export type Matkul = IsiMatkul & Tersimpan;
export type Tugas = IsiTugas & Tersimpan;
export type Rutinitas = IsiRutinitas & Tersimpan;
export type Makhluk = IsiMakhluk & Tersimpan;

export type LinkMasuk = Tersimpan & {
  url: string;
  /** Teks asli yang ditempel atau dibagikan, sebelum dirapikan menjadi url. */
  teks: string;
  disimpanPada: Date;
};
