const duaAngka = (angka: number) => String(angka).padStart(2, '0');

/** "2026-12-30", menurut tanggal setempat. */
export const kunciTanggal = (tanggal: Date) =>
  `${String(tanggal.getFullYear()).padStart(4, '0')}-${duaAngka(tanggal.getMonth() + 1)}-${duaAngka(tanggal.getDate())}`;
