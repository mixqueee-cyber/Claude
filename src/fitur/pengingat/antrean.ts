/** Menunggu sampai permintaan reda selama `jeda`, lalu menjalankan yang terakhir. Tidak pernah dua sekaligus. */
export function buatAntrean(jeda: number) {
  let pewaktu: ReturnType<typeof setTimeout> | undefined;
  let berikutnya: (() => Promise<void>) | undefined;
  let berjalan = false;

  async function jalankan() {
    if (berjalan) return;
    berjalan = true;
    while (berikutnya) {
      const kerja = berikutnya;
      berikutnya = undefined;
      try {
        await kerja();
      } catch (galat) {
        console.error('Pengingat gagal dijadwalkan.', galat);
      }
    }
    berjalan = false;
  }

  return (kerja: () => Promise<void>): void => {
    clearTimeout(pewaktu);
    pewaktu = setTimeout(() => {
      berikutnya = kerja;
      void jalankan();
    }, jeda);
  };
}
