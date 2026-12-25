import type { Tugas } from '../../data/tipe';
import { jamDari, labelDeadline, tanggalPendek } from '../../data/waktu';

const duaAngka = (angka: number) => String(angka).padStart(2, '0');

/** Isi `<input type="date">` dan `<input type="time">` untuk sebuah deadline. */
export function keIsian(deadline: Date | null): { tanggal: string; jam: string } {
  if (!deadline) return { tanggal: '', jam: '' };
  const tahun = String(deadline.getFullYear()).padStart(4, '0');
  return {
    tanggal: `${tahun}-${duaAngka(deadline.getMonth() + 1)}-${duaAngka(deadline.getDate())}`,
    jam: `${duaAngka(deadline.getHours())}:${duaAngka(deadline.getMinutes())}`,
  };
}

export const JAM_BAWAAN = '23:59';

/** Kebalikan `keIsian`, dalam waktu setempat. Tanpa tanggal berarti tanpa deadline. */
export function dariIsian(tanggal: string, jam: string): Date | null {
  return tanggal ? new Date(`${tanggal}T${jam || JAM_BAWAAN}`) : null;
}

const TANGGAL = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** "Sabtu, 26 Desember 2026, 23.59" */
export const deadlineLengkap = (deadline: Date) => `${TANGGAL.format(deadline)}, ${jamDari(deadline)}`;

/** Satu baris di bawah judul: "Besok, 23.59" atau "Telat 2 hari". Yang sudah dikumpulkan tidak disebut telat. */
export function deadlineSingkat({ deadline, status }: Tugas, sekarang: Date): { teks: string; terlambat: boolean } {
  if (!deadline) return { teks: 'Tanpa deadline', terlambat: false };
  if (status === 'dikumpulkan') {
    return { teks: `Deadline ${tanggalPendek(deadline, sekarang)}, ${jamDari(deadline)}`, terlambat: false };
  }
  const { utama, rinci, terlambat } = labelDeadline(deadline, sekarang);
  return { teks: terlambat ? utama : `${utama}, ${rinci}`, terlambat };
}
