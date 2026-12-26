import { kunciTanggal } from '../../data/tanggal';
import type { CatatanHarian, Matkul, Rutinitas, Tugas } from '../../data/tipe';
import { hariKe, namaHari, selisihHari, tanggalPendek } from '../../data/waktu';

const geser = (tanggal: Date, hari: number) => new Date(tanggal.getFullYear(), tanggal.getMonth(), tanggal.getDate() + hari);
const seninDari = (tanggal: Date) => geser(tanggal, 1 - hariKe(tanggal));

const tepatWaktu = ({ deadline, dikumpulkanPada }: Tugas) => !deadline || dikumpulkanPada! <= deadline;
/** Tugas yang dikumpulkan sebelum CariDut mencatat waktunya tidak ikut, supaya angkanya tidak ditebak. */
const terkumpul = (tugas: Tugas[]) => tugas.filter(({ status, dikumpulkanPada }) => status === 'dikumpulkan' && dikumpulkanPada);

export type Minggu = { mulai: Date; tepat: number; telat: number };

/** Tugas yang dikumpulkan per minggu, paling lama dulu. Minggu terakhir adalah minggu ini. */
export function tugasPerMinggu(tugas: Tugas[], sekarang: Date, jumlah = 6): Minggu[] {
  const semua = terkumpul(tugas);
  return Array.from({ length: jumlah }, (_, nomor) => {
    const mulai = geser(seninDari(sekarang), (nomor - jumlah + 1) * 7);
    const akhir = geser(mulai, 7);
    const isi = semua.filter(({ dikumpulkanPada }) => dikumpulkanPada! >= mulai && dikumpulkanPada! < akhir);
    const tepat = isi.filter(tepatWaktu).length;
    return { mulai, tepat, telat: isi.length - tepat };
  });
}

export function simpulanTugas(minggu: Minggu[]): string {
  const tepat = minggu.reduce((jumlah, satu) => jumlah + satu.tepat, 0);
  const semua = minggu.reduce((jumlah, satu) => jumlah + satu.tepat + satu.telat, 0);
  if (semua === 0) return 'Belum ada tugas yang tercatat dikumpulkan.';
  if (tepat === semua) return `Semua ${semua} tugas dikumpulkan tepat waktu.`;
  return `${tepat} dari ${semua} tugas dikumpulkan tepat waktu.`;
}

export type Beban = { tanggal: Date; tugas: Tugas[] };

/** Deadline per hari, mulai hari ini. */
export function bebanKeDepan(tugas: Tugas[], sekarang: Date, jumlah = 14): Beban[] {
  const aktif = tugas.filter(({ status, deadline }) => status !== 'dikumpulkan' && deadline && deadline >= sekarang);
  return Array.from({ length: jumlah }, (_, nomor) => ({
    tanggal: geser(sekarang, nomor),
    tugas: aktif.filter(({ deadline }) => selisihHari(sekarang, deadline!) === nomor),
  }));
}

export function simpulanBeban(beban: Beban[], sekarang: Date): string {
  const semua = beban.reduce((jumlah, { tugas }) => jumlah + tugas.length, 0);
  if (semua === 0) return 'Belum ada deadline dalam dua minggu ke depan.';
  const puncak = beban.reduce((lama, satu) => (satu.tugas.length > lama.tugas.length ? satu : lama));
  if (puncak.tugas.length === 1) return `${semua} deadline, tidak ada yang menumpuk di hari yang sama.`;
  const jarak = selisihHari(sekarang, puncak.tanggal);
  const hari = jarak === 0 ? 'Hari ini' : jarak === 1 ? 'Besok' : `${namaHari(hariKe(puncak.tanggal))}, ${tanggalPendek(puncak.tanggal, sekarang)},`;
  return `${hari} paling padat: ${puncak.tugas.length} deadline.`;
}

export type Sel = { tanggal: Date; selesai: number; semua: number; keadaan: 'ada' | 'kosong' | 'nanti' };

/**
 * Kemajuan kebiasaan per hari, per minggu mulai Senin. Sebuah kebiasaan baru dihitung sejak pertama kali dicatat,
 * jadi menambah kebiasaan hari ini tidak membuat minggu lalu terlihat buruk.
 */
export function petaKebiasaan(rutinitas: Rutinitas[], harian: CatatanHarian[], hariIni: Date, minggu = 5): Sel[][] {
  const perTanggal = new Map(harian.map((satu) => [satu.id, satu]));
  const mulai = new Map<string, string>();
  for (const { id: tanggal, isi } of harian.toSorted((a, b) => a.id.localeCompare(b.id))) {
    for (const id of Object.keys(isi)) if (!mulai.has(id)) mulai.set(id, tanggal);
  }
  const kunciHariIni = kunciTanggal(hariIni);
  const awal = geser(seninDari(hariIni), (1 - minggu) * 7);

  return Array.from({ length: minggu }, (_, m) =>
    Array.from({ length: 7 }, (_, h) => {
      const tanggal = geser(awal, m * 7 + h);
      const kunci = kunciTanggal(tanggal);
      if (kunci > kunciHariIni) return { tanggal, selesai: 0, semua: 0, keadaan: 'nanti' as const };
      const isi = perTanggal.get(kunci)?.isi ?? {};
      const berlaku = rutinitas.filter(({ id, hari, arsip }) => {
        if (!hari.includes(hariKe(tanggal))) return id in isi;
        if (kunci === kunciHariIni) return !arsip || id in isi;
        return id in isi || (!arsip && (mulai.get(id) ?? '9999') <= kunci);
      });
      const selesai = berlaku.filter(({ id, target }) => (isi[id]?.jumlah ?? 0) >= target).length;
      return { tanggal, selesai, semua: berlaku.length, keadaan: berlaku.length > 0 ? ('ada' as const) : ('kosong' as const) };
    }),
  );
}

export function simpulanKebiasaan(peta: Sel[][]): string {
  // Hari ini belum selesai, jadi tidak ikut dinilai.
  const lewat = peta.flat().filter(({ keadaan }) => keadaan === 'ada').slice(0, -1);
  if (lewat.length < 3) return 'Catat beberapa hari dulu, nanti polanya terlihat di sini.';
  const penuh = lewat.filter(({ selesai, semua }) => selesai === semua).length;
  const persen = Math.round((100 * lewat.reduce((n, { selesai }) => n + selesai, 0)) / lewat.reduce((n, { semua }) => n + semua, 0));
  return `${persen}% kebiasaan tercapai, dan ${penuh} hari beres semuanya.`;
}

export type RingkasMatkul = { matkul: Matkul; aktif: number; selesai: number; semua: number };

/** Matkul yang masih punya tugas, dari yang paling banyak. */
export function ringkasMatkul(matkul: Matkul[], tugas: Tugas[]): RingkasMatkul[] {
  return matkul
    .map((satu) => {
      const milik = tugas.filter(({ matkulId, status }) => matkulId === satu.id && status !== 'dikumpulkan');
      const langkah = milik.flatMap((t) => t.langkah);
      return { matkul: satu, aktif: milik.length, selesai: langkah.filter(({ selesai }) => selesai).length, semua: langkah.length };
    })
    .filter(({ aktif }) => aktif > 0)
    .toSorted((a, b) => b.aktif - a.aktif);
}
