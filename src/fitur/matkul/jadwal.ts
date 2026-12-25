import type { Jadwal } from '../../data/tipe';
import { tampilJam } from '../../data/waktu';

/** Yang harus diperbaiki pada satu baris jadwal, atau `undefined` kalau sudah benar. */
export function galatJadwal({ mulai, selesai }: Jadwal): string | undefined {
  if (!mulai || !selesai) return 'Isi jam mulai dan jam selesai, atau buang jadwal ini.';
  if (selesai <= mulai) return 'Jam selesai harus setelah jam mulai.';
  return undefined;
}

export const urutkanJadwal = (jadwal: Jadwal[]): Jadwal[] =>
  jadwal.toSorted((a, b) => a.hari - b.hari || a.mulai.localeCompare(b.mulai));

/** "10.00–11.40" */
export const rentangJam = ({ mulai, selesai }: Jadwal) => `${tampilJam(mulai)}–${tampilJam(selesai)}`;
