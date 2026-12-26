import { useCallback, useSyncExternalStore } from 'react';

/** Mengikuti ukuran layar, untuk susunan yang tidak bisa diatur dengan CSS saja. */
export function useLayar(kueri: string): boolean {
  const pantau = useCallback(
    (berubah: () => void) => {
      const media = window.matchMedia(kueri);
      media.addEventListener('change', berubah);
      return () => media.removeEventListener('change', berubah);
    },
    [kueri],
  );
  return useSyncExternalStore(pantau, () => window.matchMedia(kueri).matches);
}
