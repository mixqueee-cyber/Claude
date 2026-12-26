const BENTUK = {
  'hari-ini': 'M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  jadwal: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M8 14h3M13.5 14h3M8 17h3',
  harian: 'M12 3.5c4 0 7 5.5 7 10.2 0 4.3-3 6.8-7 6.800s-7-2.5-7-6.800C5 9 8 3.5 12 3.500zM5.5 12l3-2 3.5 2.5 3.5-2.5 3 2',
  makanan: 'M14.5 4.500c3.5-1 6 1.5 5 5-.8 3-4 5.5-7.5 5.500l-1-1-3.5 3.500c.5 1.5-.5 2.8-2 2.5-.3-1.5-1-2.2-2.5-2.5-.3-1.5 1-2.5 2.5-2L9 12l-1-1c0-3.5 2.5-5.7 6.5-6.500z',
  koin: 'M20 12a8 8 0 1 1-16 0a8 8 0 0 1 16 0M12 8v8M14.5 9.500c-1-1-5-1-5 .8 0 2 5 1.2 5 3.2 0 1.8-4 1.8-5 .5',
  tugas: 'M4 6l2 2 3-3M4 14l2 2 3-3M12.5 7H20M12.5 15H20',
  matkul: 'M3.5 19V6h6l2 2.5h9V19z',
  'kotak-masuk': 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5',
  cari: 'M17 11a6 6 0 1 1-12 0a6 6 0 0 1 12 0M15.5 15.5L20 20',
  pengaturan: 'M4 7h10M18 7h2M4 17h2M10 17h10M18 7a2 2 0 1 1-4 0a2 2 0 0 1 4 0M10 17a2 2 0 1 1-4 0a2 2 0 0 1 4 0',
  tambah: 'M12 5v14M5 12h14',
  kurang: 'M5 12h14',
  kembali: 'M14.5 5.5L8 12l6.5 6.5',
  lanjut: 'M9.5 5.5L16 12l-6.5 6.5',
  ubah: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
  hapus: 'M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6',
  tutup: 'M6 6l12 12M18 6L6 18',
  keluar: 'M10 5H5v14h5M14.5 8l4 4-4 4M18.5 12H9.5',
  jam: 'M20 12a8 8 0 1 1-16 0a8 8 0 0 1 16 0M12 7.5V12l3 2',
} as const;

export type NamaIkon = keyof typeof BENTUK;

/** Selalu hiasan. Nama untuk pembaca layar ditulis di tombol atau tautannya. */
export function Ikon({ nama, className = 'size-6' }: { nama: NamaIkon; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${className}`}
    >
      <path d={BENTUK[nama]} />
    </svg>
  );
}
