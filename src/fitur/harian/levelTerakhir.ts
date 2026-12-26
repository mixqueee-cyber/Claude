// Diingat di perangkat supaya kenaikan level dari tugas yang dikumpulkan di halaman lain tetap dirayakan
// saat halaman Harian dibuka, dan tidak dirayakan dua kali.
const KUNCI = 'caridut.level';

function baca(): Record<string, number> {
  try {
    const isi: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? '{}');
    return typeof isi === 'object' && isi !== null ? (isi as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Mencatat level sekarang. Hasilnya `true` kalau levelnya naik sejak terakhir dilihat di perangkat ini. */
export function bandingkanLevel(id: string, level: number): boolean {
  const semua = baca();
  const lama = semua[id];
  if (lama === level) return false;
  localStorage.setItem(KUNCI, JSON.stringify({ ...semua, [id]: level }));
  return lama !== undefined && level > lama;
}
