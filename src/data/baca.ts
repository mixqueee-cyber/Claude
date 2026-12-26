import { bacaLink } from './link';
import {
  STIKER,
  WARNA,
  type Hari,
  type IsiMatkul,
  type IsiTugas,
  type Jadwal,
  type Langkah,
  type LinkMasuk,
  type StatusTugas,
  type Tautan,
} from './tipe';

// Isi cloud bisa berasal dari versi aplikasi yang lebih lama. Satu dokumen yang tidak lengkap
// tidak boleh membuat seluruh aplikasi gagal terbuka.

type Mentah = Record<string, unknown>;

const STATUS: readonly StatusTugas[] = ['belum', 'dikerjakan', 'dikumpulkan'];
const JAM = /^([01]\d|2[0-3]):[0-5]\d$/;

const teks = (nilai: unknown) => (typeof nilai === 'string' ? nilai : '');

function tanggal(nilai: unknown): Date | null {
  if (nilai instanceof Date) return nilai;
  const bisa = typeof nilai === 'object' && nilai !== null && 'toDate' in nilai && typeof nilai.toDate === 'function';
  return bisa ? (nilai as { toDate: () => Date }).toDate() : null;
}

function daftar<T>(nilai: unknown, baca: (isi: Mentah) => T | null): T[] {
  if (!Array.isArray(nilai)) return [];
  return nilai.flatMap((isi) => (typeof isi === 'object' && isi !== null ? (baca(isi) ?? []) : []));
}

function bacaTautan(isi: Mentah): Tautan | null {
  const hasil = bacaLink(teks(isi.url));
  return 'url' in hasil ? { label: teks(isi.label), url: hasil.url } : null;
}

function bacaJadwal(isi: Mentah): Jadwal | null {
  const hari = Number(isi.hari);
  const mulai = teks(isi.mulai);
  const selesai = teks(isi.selesai);
  if (!Number.isInteger(hari) || hari < 1 || hari > 7 || !JAM.test(mulai) || !JAM.test(selesai)) return null;
  return { hari: hari as Hari, mulai, selesai, ruang: teks(isi.ruang) };
}

/** Langkah yang dihapus di satu perangkat dan dicentang di perangkat lain bisa tersisa tanpa teks. Itu dilewati. */
function bacaLangkah(nilai: unknown): Langkah[] {
  if (typeof nilai !== 'object' || nilai === null) return [];
  return Object.entries(nilai as Record<string, Mentah | null>)
    .flatMap(([id, isi]) =>
      isi && teks(isi.teks) ? [{ id, teks: teks(isi.teks), selesai: isi.selesai === true, urutan: Number(isi.urutan) || 0 }] : [],
    )
    .toSorted((a, b) => a.urutan - b.urutan || a.id.localeCompare(b.id));
}

export function bacaMatkul(id: string, isi: Mentah): IsiMatkul & { id: string } {
  return {
    id,
    nama: teks(isi.nama),
    dosen: teks(isi.dosen),
    warna: WARNA.find((warna) => warna === isi.warna) ?? WARNA[0],
    stiker: STIKER.find((stiker) => stiker === isi.stiker) ?? null,
    semester: teks(isi.semester),
    jadwal: daftar(isi.jadwal, bacaJadwal),
    link: daftar(isi.link, bacaTautan),
    catatan: teks(isi.catatan),
  };
}

export function bacaTugas(id: string, isi: Mentah): IsiTugas & { id: string } {
  return {
    id,
    judul: teks(isi.judul),
    matkulId: teks(isi.matkulId) || null,
    deadline: tanggal(isi.deadline),
    status: STATUS.find((status) => status === isi.status) ?? 'belum',
    langkah: bacaLangkah(isi.langkah),
    link: daftar(isi.link, bacaTautan),
    catatan: teks(isi.catatan),
  };
}

export function bacaLinkMasuk(id: string, isi: Mentah): Omit<LinkMasuk, 'belumTerkirim'> | null {
  const hasil = bacaLink(teks(isi.url));
  if (!('url' in hasil)) return null;
  return { id, url: hasil.url, teks: teks(isi.teks), disimpanPada: tanggal(isi.disimpanPada) ?? new Date(0) };
}
