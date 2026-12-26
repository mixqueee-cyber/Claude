import { useSyncExternalStore } from 'react';
import { POLA_JAM, type PengaturanPengingat } from './rencana';

// Disimpan di perangkat, bukan di akun: notifikasi milik HP ini.
const KUNCI = 'caridut.pengingat';
const BAWAAN: PengaturanPengingat = { aktif: true, ringkasanPagi: true, jamRingkasan: '06:30' };

type Mentah = { [K in keyof PengaturanPengingat]?: unknown };

function rapikan({ aktif, ringkasanPagi, jamRingkasan }: Mentah, cadangan: PengaturanPengingat): PengaturanPengingat {
  return {
    aktif: typeof aktif === 'boolean' ? aktif : cadangan.aktif,
    ringkasanPagi: typeof ringkasanPagi === 'boolean' ? ringkasanPagi : cadangan.ringkasanPagi,
    jamRingkasan:
      typeof jamRingkasan === 'string' && POLA_JAM.test(jamRingkasan) ? jamRingkasan : cadangan.jamRingkasan,
  };
}

function uraikan(mentah: string | null): PengaturanPengingat {
  try {
    return rapikan(JSON.parse(mentah ?? '{}') ?? {}, BAWAAN);
  } catch {
    return BAWAAN;
  }
}

let terbaca = { mentah: null as string | null, pengaturan: BAWAAN };

/** Objek yang dikembalikan tetap sama selama isinya belum berubah. */
export function bacaPengaturan(): PengaturanPengingat {
  const mentah = localStorage.getItem(KUNCI);
  if (mentah !== terbaca.mentah) terbaca = { mentah, pengaturan: uraikan(mentah) };
  return terbaca.pengaturan;
}

const pendengar = new Set<() => void>();

export function simpanPengaturan(sebagian: Partial<PengaturanPengingat>): void {
  localStorage.setItem(KUNCI, JSON.stringify(rapikan(sebagian, bacaPengaturan())));
  pendengar.forEach((beritahu) => beritahu());
}

function pantau(berubah: () => void) {
  pendengar.add(berubah);
  return () => void pendengar.delete(berubah);
}

export function usePengaturanPengingat() {
  return [useSyncExternalStore(pantau, bacaPengaturan), simpanPengaturan] as const;
}
