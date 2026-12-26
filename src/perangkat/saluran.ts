/**
 * Meneruskan peristiwa dari Android ke satu penerima. Android menahan peristiwa hanya sampai pendengar pertama
 * terpasang. Kalau pendengar itu langsung dilepas, misalnya karena komponennya dipasang ulang, isinya hilang.
 * Karena itu pendengar aslinya dipasang sekali saja, dan peristiwa menunggu di sini sampai ada yang menerima.
 */
export function buatSaluran<T>(pasang: (kirim: (isi: T) => void) => void) {
  const antrean: T[] = [];
  let penerima: ((isi: T) => void) | undefined;
  let terpasang = false;

  return (lakukan: (isi: T) => void): (() => void) => {
    penerima = lakukan;
    if (!terpasang) {
      terpasang = true;
      pasang((isi) => (penerima ? penerima(isi) : antrean.push(isi)));
    }
    for (const isi of antrean.splice(0)) lakukan(isi);
    return () => {
      if (penerima === lakukan) penerima = undefined;
    };
  };
}
