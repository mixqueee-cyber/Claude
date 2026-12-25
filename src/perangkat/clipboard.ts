import { Capacitor } from '@capacitor/core';
import { Clipboard } from '@capacitor/clipboard';

const JEDA_FOKUS = 500;

// Plugin menolak dengan galat yang sama saat clipboard kosong maupun saat Android belum memberi akses.
const baca = () =>
  Clipboard.read().then(
    ({ value }) => value,
    () => null,
  );

/** Teks yang terakhir disalin. `null` kalau kosong, atau kalau aplikasinya tidak berjalan di HP. */
export async function bacaTersalin(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null;
  const isi = await baca();
  if (isi !== null) return isi;
  // Sejak Android 10 clipboard hanya bisa dibaca aplikasi yang sedang fokus, dan fokusnya baru pindah
  // sesaat setelah aplikasi terlihat.
  await new Promise((selesai) => setTimeout(selesai, JEDA_FOKUS));
  return baca();
}
