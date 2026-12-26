import { useSyncExternalStore } from 'react';
import type { Warna } from './data/tipe';

/** Halaman yang ada di menu. Setiap halaman punya warnanya sendiri. */
export const HALAMAN = [
  { id: 'hari-ini', judul: 'Hari Ini', warna: 'nangka' },
  { id: 'jadwal', judul: 'Jadwal', warna: 'ubi' },
  { id: 'harian', judul: 'Harian', warna: 'telang' },
  { id: 'tugas', judul: 'Tugas', warna: 'jambu' },
  { id: 'matkul', judul: 'Mata Kuliah', warna: 'pandan' },
] as const satisfies readonly { id: string; judul: string; warna: Warna }[];

export type IdHalaman = (typeof HALAMAN)[number]['id'] | 'kotak-masuk' | 'cari' | 'pengaturan';

/**
 * `#/tugas/abc/ubah?dari=cari` menjadi `{ halaman: 'tugas', bagian: ['abc', 'ubah'], param }`.
 * Alamat memakai hash karena APK dan Electron membuka file langsung, tanpa server.
 */
export type Rute = { halaman: IdHalaman; bagian: string[]; param: URLSearchParams };

const LAINNYA: readonly string[] = ['kotak-masuk', 'cari', 'pengaturan'];

export function uraiHash(hash: string): Rute {
  const [jalur = '', cari = ''] = hash.replace(/^#\/?/, '').split('?', 2);
  const [awal = '', ...bagian] = jalur.split('/').filter(Boolean).map(decodeURIComponent);
  const dikenal = LAINNYA.includes(awal) || HALAMAN.some((halaman) => halaman.id === awal);
  return dikenal
    ? { halaman: awal as IdHalaman, bagian, param: new URLSearchParams(cari) }
    : { halaman: 'hari-ini', bagian: [], param: new URLSearchParams() };
}

function pantauHash(berubah: () => void) {
  window.addEventListener('hashchange', berubah);
  return () => window.removeEventListener('hashchange', berubah);
}

export function useHash(): string {
  return useSyncExternalStore(pantauHash, () => window.location.hash);
}

export function buka(hash: string) {
  window.location.hash = hash;
}

/** Mengganti alamat sekarang tanpa menambah riwayat, misalnya setelah form disimpan. */
export function gantiKe(hash: string) {
  window.location.replace(hash);
}

/** Kembali ke layar sebelumnya. Kalau aplikasi dibuka langsung di layar ini, pindah ke `cadangan`. */
export function kembali(cadangan: string) {
  if (window.history.length > 1) window.history.back();
  else gantiKe(cadangan);
}
