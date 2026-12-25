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

// Tanpa https://, "halo.ini" dan "S.Si" juga berbentuk domain. Karena itu akhirannya harus domain sungguhan.
const AKHIRAN_LAZIM = new Set('com id net org edu gov io co me app dev ai site xyz'.split(' '));

// Akhiran ini sering bertabrakan dengan kata biasa, seperti "besok.info" dan "kumpul.ke", jadi baru diterima
// kalau ada alamat lanjutannya, seperti "forms.gle/abc". Isinya semua kode negara dan beberapa akhiran populer.
const AKHIRAN_BERALAMAT = new Set(
  `gle link info online page bio tech cloud space live blog wiki watch store shop school academy asia pro art today
  ac ad ae af ag al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bm bn bo br bs bt bw by bz ca cc cd cf
  cg ch ci ck cl cm cn cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg er es et eu fi fj fk fm fo fr ga gd ge gf gg
  gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu ie il im in iq ir is it je jm jo jp ke kg kh ki km kn kp
  kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc
  ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh
  si sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug uk us uy uz va vc ve
  vg vi vn vu wf ws ye yt za zm zw`.split(/\s+/),
);

// Spasi, tanda kutip, karakter tak terlihat, dan emoji mengakhiri link.
const ISI = String.raw`[^\s<>"\u201c\u201d\u200b-\u200f\u202a-\u202e\u2060-\u2069\p{Extended_Pictographic}\p{Emoji_Modifier}]`;
const CALON = new RegExp(
  String.raw`https?://${ISI}*|(?<![\p{L}\p{N}@/.-])([a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)+)(?![a-z0-9@-])(?::\d+)?([/?#]${ISI}*)?`,
  'giu',
);
const TANDA_UJUNG = /[.,;:!?'\u2018\u2019\u2026*~`]+$/;
const TANDA_UJUNG_MIRING = /[.,;:!?'\u2018\u2019\u2026*~`_]+$/;
const PASANGAN: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

/** Memotong di kurung tutup yang pembukanya ada di luar link. "Etika_(filsafat)" tetap utuh. */
function potongKurung(teks: string): string {
  const terbuka: string[] = [];
  for (const [posisi, huruf] of [...teks].entries()) {
    if ('([{'.includes(huruf)) terbuka.push(huruf);
    else if (huruf in PASANGAN && terbuka.pop() !== PASANGAN[huruf]) return [...teks].slice(0, posisi).join('');
  }
  return teks;
}

function sepertiDomain(host: string, adaAlamat: boolean): boolean {
  const akhiran = host.split('.').at(-1)!;
  // "besok.Info" dan "No.ID/NIM" adalah kalimat yang kurang spasi. "BIT.LY/UAS" memang ditulis kapital semua.
  const kapital = akhiran !== akhiran.toLowerCase();
  if (kapital && !(adaAlamat && host === host.toUpperCase())) return false;
  const kunci = akhiran.toLowerCase();
  return AKHIRAN_LAZIM.has(kunci) || (adaAlamat && AKHIRAN_BERALAMAT.has(kunci));
}

/** Link pertama di dalam teks yang bercampur kalimat lain, misalnya pesan WhatsApp. */
export function cariLink(teks: string): string | null {
  for (const cocok of teks.matchAll(CALON)) {
    const [calon, host] = cocok;
    // Garis bawah di ujung bisa bagian dari link, kecuali kalau sebaris dengannya ada huruf miring WhatsApp
    // (_seperti ini_) yang belum ditutup.
    const miring = /(^|[\s*~(])_[^_\n]*$/.test(teks.slice(0, cocok.index));
    const rapi = potongKurung(calon).replace(miring ? TANDA_UJUNG_MIRING : TANDA_UJUNG, '');
    if (host && !sepertiDomain(host, /[/?#]./.test(rapi.slice(host.length)))) continue;
    const hasil = bacaLink(rapi);
    if ('url' in hasil) return hasil.url;
  }
  return null;
}
