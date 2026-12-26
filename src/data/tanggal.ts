import type { Rutinitas } from './tipe';
import { hariKe } from './waktu';

const duaAngka = (angka: number) => String(angka).padStart(2, '0');

/** "2026-12-30", menurut tanggal setempat. */
export const kunciTanggal = (tanggal: Date) =>
  `${String(tanggal.getFullYear()).padStart(4, '0')}-${duaAngka(tanggal.getMonth() + 1)}-${duaAngka(tanggal.getDate())}`;

const JAM_BERGANTI = 3;

/** Hari baru dimulai pukul 03.00. Yang begadang sampai lewat tengah malam masih mencatat untuk hari yang sama. */
export function hariHarian(sekarang: Date): Date {
  return new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() - (sekarang.getHours() < JAM_BERGANTI ? 1 : 0));
}

export const berlakuPada = ({ hari, arsip }: Rutinitas, tanggal: Date) => !arsip && hari.includes(hariKe(tanggal));
