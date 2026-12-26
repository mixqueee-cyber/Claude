import { useEffect } from 'react';

let jumlah = 0;

/** Menandai bahwa di layar ini ada isian yang akan hilang kalau halamannya berganti. */
export function useKetikan(ada = true): void {
  useEffect(() => {
    if (!ada) return;
    jumlah++;
    return () => void jumlah--;
  }, [ada]);
}

/** Dipakai sebelum berpindah halaman tanpa diminta pengguna, misalnya saat menerima link dari aplikasi lain. */
export const adaKetikan = () => jumlah > 0;
