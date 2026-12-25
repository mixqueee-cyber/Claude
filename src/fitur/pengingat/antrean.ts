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

  let menunggu: (() => Promise<void>) | undefined;

  function segera(): void {
    clearTimeout(pewaktu);
    if (!menunggu) return;
    berikutnya = menunggu;
    menunggu = undefined;
    void jalankan();
  }

  function antre(kerja: () => Promise<void>): void {
    clearTimeout(pewaktu);
    menunggu = kerja;
    pewaktu = setTimeout(segera, jeda);
  }

  /** `segera` menjalankan yang masih menunggu tanpa menghabiskan jedanya. */
  return Object.assign(antre, { segera });
}
