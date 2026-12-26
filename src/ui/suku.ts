const V = 'aiueo';
// Tiap huruf mati dihitung satu bunyi, termasuk yang ditulis dengan dua huruf: ng, ny, sy, kh.
const KONSONAN = `(?:ng|ny|sy|kh|[^${V}\\W\\d_])`;
const DI_DALAM_BUNYI = '(?!(?<=n)[gy]|(?<=s)y|(?<=k)h)';
const SEBELUM_KV = new RegExp(`(?<=[${V}]${KONSONAN}?)${DI_DALAM_BUNYI}(?=${KONSONAN}r?[${V}])`, 'gi');
const TANDA = '\u00AD';

/**
 * Menyisipkan tanda hubung lunak di batas suku kata, misalnya "Akuntansi" menjadi "Akun-tan-si".
 * Hanya terlihat kalau katanya memang harus dipotong. Kata pendek
 * dibiarkan utuh, lebih enak dibaca kalau turun baris. Tidak semua WebView punya pemenggalan bahasa Indonesia.
 */
export function penggal(teks: string): string {
  return teks.replace(/\p{L}{9,}/gu, (kata) => {
    const potongan = kata.replace(SEBELUM_KV, TANDA).split(TANDA);
    // Potongan satu huruf digabung ke sebelahnya, supaya tidak ada baris yang isinya satu huruf.
    const hasil: string[] = [];
    for (const satu of potongan) {
      if (hasil.length > 0 && (satu.length < 2 || hasil.at(-1)!.length < 2)) hasil.push(hasil.pop()! + satu);
      else hasil.push(satu);
    }
    return hasil.join(TANDA);
  });
}
