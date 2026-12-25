export type HasilLink = { url: string } | { galat: string };

const BUKAN_LINK = { galat: 'Ini belum berupa link. Contoh: https://classroom.google.com' };
const BUKAN_HTTP = { galat: 'Hanya link http dan https yang bisa disimpan.' };

const DOMAIN_TANPA_SKEMA = /^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]|$)/;
const PUNYA_SKEMA = /^[a-z][a-z0-9+.-]*:/i;

/** Satu-satunya pintu masuk link. Semua link yang disimpan harus lewat sini. */
export function bacaLink(masukan: string): HasilLink {
  const teks = masukan.trim();
  if (!teks) return { galat: 'Tempel link dulu.' };
  if (/\s/.test(teks)) return BUKAN_LINK;

  const lengkap = DOMAIN_TANPA_SKEMA.test(teks) ? `https://${teks}` : teks;
  if (!PUNYA_SKEMA.test(lengkap)) return BUKAN_LINK;

  let url: URL;
  try {
    url = new URL(lengkap);
  } catch {
    return BUKAN_LINK;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return BUKAN_HTTP;
  return { url: url.href };
}
