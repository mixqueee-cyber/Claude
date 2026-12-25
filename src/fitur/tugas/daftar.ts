import type { Matkul, StatusTugas, Tugas } from '../../data/tipe';

/** "aktif" berarti belum dikumpulkan. */
export type SaringanStatus = 'aktif' | StatusTugas;

export function saringTugas(tugas: Tugas[], status: SaringanStatus, matkulId: string | null): Tugas[] {
  return tugas.filter(
    (satu) =>
      (status === 'aktif' ? satu.status !== 'dikumpulkan' : satu.status === status) &&
      (matkulId === null || satu.matkulId === matkulId),
  );
}

/** Matkul yang punya tugas, apa pun statusnya, supaya pilihannya tidak berubah-ubah saat tab diganti. */
export function matkulBertugas(matkul: Matkul[], tugas: Tugas[]): Matkul[] {
  const dipakai = new Set(tugas.map(({ matkulId }) => matkulId));
  return matkul.filter(({ id }) => dipakai.has(id));
}

/** Deadline terbaru dulu, tanpa deadline paling akhir. */
export function urutkanTerkumpul(tugas: Tugas[]): Tugas[] {
  return tugas.toSorted(
    (a, b) =>
      (b.deadline?.getTime() ?? -Infinity) - (a.deadline?.getTime() ?? -Infinity) || a.judul.localeCompare(b.judul, 'id'),
  );
}
