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

/** Setelah matkul dihapus: mundur melewati semua layarnya, lalu tampilkan daftar matkul. */
export function tinggalkanMatkul(id: string) {
  const riwayat = window.navigation?.entries() ?? [];
  const sini = window.navigation?.currentEntry?.index ?? 0;
  const layarnya = `#/matkul/${id}/`;
  let pertama = sini;
  while (pertama > 0 && `${new URL(riwayat[pertama - 1]?.url ?? 'x:').hash.split('?')[0]}/`.startsWith(layarnya)) pertama--;
  if (pertama === sini) return pulangKe('#/matkul');
  window.addEventListener('popstate', () => pulangKe('#/matkul'), { once: true });
  window.history.go(pertama - sini);
}
