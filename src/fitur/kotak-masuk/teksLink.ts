import { bacaLink } from '../../data/link';
import { namaLink } from '../../data/namaLink';
import type { LinkMasuk } from '../../data/tipe';
import { jamDari, selisihHari, tanggalPendek } from '../../data/waktu';

const PANJANG_NAMA = 60;

const ALAMAT = /https?:\/\/\S+/gi;
// *tebal*, _miring_, dan ~coret~ dari WhatsApp. Tanda di tengah kata, seperti di nama file, dibiarkan.
const TANDA_WHATSAPP = /(^|\s)[*_~]+|[*_~]+(?=[\s.,:;!?]|$)/g;
const UJUNG = /^[^\p{L}\p{N}("“]+|[^\p{L}\p{N})"”!?%]+$/gu;

/** "drive.google.com/drive/…", tanpa bagian yang sama di semua link. */
export const alamatRapi = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Kalimat yang ikut dibagikan bersama link, misalnya "Materi minggu 12". Kosong kalau teksnya hanya alamat. */
export function kalimatDari(teks: string): string {
  if ('url' in bacaLink(teks)) return '';
  const kalimat = teks
    .replace(ALAMAT, ' … ')
    .replace(TANDA_WHATSAPP, '$1')
    .replace(/\s+/g, ' ')
    .replace(/(… )+/g, '… ')
    .replace(UJUNG, '');
  return /^link(nya)?$/i.test(kalimat) ? '' : kalimat;
}

function potong(teks: string): string {
  if (teks.length <= PANJANG_NAMA) return teks;
  return `${teks.slice(0, PANJANG_NAMA).replace(/\s+\S*$/, '').replace(UJUNG, '')}…`;
}

/** Nama yang ditawarkan saat link dirapikan: dari baris tempat link itu ditulis, atau baris terdekatnya. */
export function usulNama({ url, teks }: Pick<LinkMasuk, 'url' | 'teks'>): string {
  const baris = teks.split('\n');
  const asal = Math.max(
    0,
    baris.findIndex((satu) => satu.includes(alamatRapi(url))),
  );
  const urutan = [...baris.slice(0, asal + 1).toReversed(), ...baris.slice(asal + 1)];
  const usul = urutan.map(kalimatDari).find(Boolean);
  return usul ? potong(usul) : namaLink(url);
}

/** "Hari ini 09.12", "Kemarin 20.45", atau "21 Des 07.30". */
export function waktuSimpan(disimpanPada: Date, sekarang: Date): string {
  const hari = selisihHari(disimpanPada, sekarang);
  const tanggal = hari === 0 ? 'Hari ini' : hari === 1 ? 'Kemarin' : tanggalPendek(disimpanPada, sekarang);
  return `${tanggal} ${jamDari(disimpanPada)}`;
}
