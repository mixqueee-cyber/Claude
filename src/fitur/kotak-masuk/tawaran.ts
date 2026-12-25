import { useEffect, useState } from 'react';
import { cariLink } from '../../data/link';
import { bacaTersalin } from '../../perangkat/clipboard';

const KUNCI = 'caridut.link-dijawab';

/** Link di teks yang disalin, kalau masih pantas ditawarkan. */
export function linkUntukDitawarkan(
  tersalin: string | null,
  urlTersimpan: string[],
  terakhirDijawab: string | null,
): string | null {
  const url = cariLink(tersalin ?? '');
  return !url || url === terakhirDijawab || urlTersimpan.includes(url) ? null : url;
}

/**
 * Tawaran "Simpan link ini?" untuk link yang baru disalin di HP. `urlTersimpan` berisi semua link yang sudah
 * disimpan. Panggil `jawab` baik saat link disimpan maupun ditolak, supaya tidak ditawarkan lagi.
 */
export function useTawaranLink(urlTersimpan: string[]): { tawaran: string | null; jawab: () => void } {
  const [disalin, setDisalin] = useState<string | null>(null);
  const [dijawab, setDijawab] = useState(() => localStorage.getItem(KUNCI));

  useEffect(() => {
    let lepas = false;
    async function periksa() {
      if (document.visibilityState !== 'visible') return;
      const teks = await bacaTersalin();
      // Hanya link-nya yang diingat. Isi clipboard yang lain, misalnya password, langsung dilupakan.
      if (!lepas) setDisalin(cariLink(teks ?? ''));
    }
    void periksa();
    document.addEventListener('visibilitychange', periksa);
    return () => {
      lepas = true;
      document.removeEventListener('visibilitychange', periksa);
    };
  }, []);

  const tawaran = linkUntukDitawarkan(disalin, urlTersimpan, dijawab);

  function jawab() {
    if (!tawaran) return;
    localStorage.setItem(KUNCI, tawaran);
    setDijawab(tawaran);
  }

  return { tawaran, jawab };
}
