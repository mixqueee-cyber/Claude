import { useEffect } from 'react';
import type { Matkul, Tugas } from '../../data/tipe';
import { buka } from '../../halaman';
import {
  bisaNotifikasi,
  mintaIzin,
  saatDiizinkan,
  saatDiketuk,
  statusIzin,
  terapkanRencana,
} from '../../perangkat/notifikasi';
import { useKabar } from '../../ui/Kabar';
import { adaKetikan } from '../../ui/ketikan';
import { buatAntrean } from './antrean';
import { usePengaturanPengingat } from './pengaturan';
import { rencanaPengingat, type Pengingat } from './rencana';

const antre = buatAntrean(500);

async function terapkan(rencana: Pengingat[]): Promise<void> {
  // Izin baru diminta begitu ada deadline yang perlu diingatkan, supaya jelas untuk apa. Hanya sekali.
  if (rencana.some(({ harian }) => !harian) && (await statusIzin()) === 'belum-ditanya') await mintaIzin();
  await terapkanRencana(rencana);
}

/**
 * Menjaga pengingat di HP tetap sesuai data, dan membuka halaman dari notifikasi yang diketuk. Pasang sekali
 * di dekat akar aplikasi. `undefined` berarti datanya masih dimuat; daftar kosong membatalkan semua pengingat.
 */
export function usePengingat(tugas: Tugas[] | undefined, matkul: Matkul[] | undefined): void {
  const [pengaturan] = usePengaturanPengingat();
  const kabari = useKabar();

  useEffect(() => {
    if (!bisaNotifikasi || !tugas || !matkul) return;
    const perbarui = () => antre(() => terapkan(rencanaPengingat(tugas, matkul, pengaturan, new Date())));
    const saatTampil = () => {
      if (document.visibilityState === 'visible') perbarui();
      // Aplikasi bisa dimatikan begitu ditinggalkan, jadi yang masih menunggu dijalankan sekarang juga.
      else antre.segera();
    };

    perbarui();
    document.addEventListener('visibilitychange', saatTampil);
    const lepasIzin = saatDiizinkan(perbarui);
    return () => {
      document.removeEventListener('visibilitychange', saatTampil);
      lepasIzin();
    };
  }, [tugas, matkul, pengaturan]);

  useEffect(
    () =>
      saatDiketuk((tujuan) => {
        if (!adaKetikan()) buka(tujuan);
        else kabari({ teks: 'Isianmu di layar ini belum disimpan.', aksi: { label: 'Buka tugasnya', lakukan: () => buka(tujuan) } });
      }),
    [kabari],
  );
}
