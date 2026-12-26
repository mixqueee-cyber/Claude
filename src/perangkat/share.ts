import { Capacitor } from '@capacitor/core';
import { CapacitorShareTarget } from '@capgo/capacitor-share-target';
import { buatSaluran } from './saluran';

const kiriman = buatSaluran<string>((kirim) => {
  void CapacitorShareTarget.addListener('shareReceived', ({ title, texts }) => {
    // Browser mengirim judul halaman terpisah. Letaknya setelah teks, supaya link di teks yang ditemukan lebih dulu.
    const teks = [...new Set([...texts, title])].filter(Boolean).join('\n');
    if (teks) kirim(teks);
  });
});

/**
 * Teks yang dikirim lewat menu Bagikan aplikasi lain, termasuk yang membuka aplikasi dari keadaan tertutup.
 * Hanya ada satu penerima pada satu waktu; kiriman yang datang sebelum ada penerima menunggu.
 */
export function saatDibagikan(lakukan: (teks: string) => void): () => void {
  return Capacitor.isNativePlatform() ? kiriman(lakukan) : () => {};
}
