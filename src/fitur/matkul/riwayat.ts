import { gantiKe } from '../../halaman';

/**
 * Pulang ke layar yang sudah ada di riwayat, misalnya dari form ke rinciannya. Kalau belum ada, layar ini diganti.
 * Tanpa ini tombol kembali HP bertemu layar yang sama dua kali, atau matkul yang baru saja dihapus.
 */
export function pulangKe(hash: string) {
  const riwayat = window.navigation?.entries() ?? [];
  const sini = window.navigation?.currentEntry?.index ?? 0;
  const tujuan = riwayat.slice(0, sini).findLast(({ url }) => url && new URL(url).hash.split('?')[0] === hash);
  if (tujuan) window.history.go(tujuan.index - sini);
  else gantiKe(hash);
}
