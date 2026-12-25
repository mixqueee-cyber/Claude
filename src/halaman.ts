import { useSyncExternalStore } from 'react';

export const HALAMAN = [
  { id: 'hari-ini', judul: 'Hari Ini' },
  { id: 'tugas', judul: 'Tugas' },
  { id: 'matkul', judul: 'Mata Kuliah' },
  { id: 'kotak-masuk', judul: 'Kotak Masuk' },
] as const;

export type Halaman = (typeof HALAMAN)[number];

// Alamat memakai hash karena APK dan Electron membuka file langsung, tanpa server.
export function halamanDariHash(hash: string): Halaman {
  const id = hash.replace(/^#\/?/, '');
  return HALAMAN.find((halaman) => halaman.id === id) ?? HALAMAN[0];
}

function pantauHash(berubah: () => void) {
  window.addEventListener('hashchange', berubah);
  return () => window.removeEventListener('hashchange', berubah);
}

export function useHalaman(): Halaman {
  return halamanDariHash(useSyncExternalStore(pantauHash, () => window.location.hash));
}
