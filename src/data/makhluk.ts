// Setiap telur menyimpan satu "benih". Seluruh wujud makhluknya dihitung dari benih itu, jadi sama di semua perangkat.

export const BADAN = ['naga', 'katak', 'cumi', 'ayam', 'siput', 'kapibara', 'ulat', 'hantu'] as const;
export const HIASAN_KEPALA = ['naga', 'jamur', 'bunga', 'unicorn', 'kelinci', 'antena', 'jambul', 'hiu'] as const;
export const SAYAP = ['tanpa', 'kelelawar', 'burung', 'kupu', 'roket'] as const;
export const EKOR = ['tanpa', 'naga', 'api', 'ikan', 'pompom', 'colokan'] as const;
export const MATA = ['dua', 'satu', 'tiga', 'juling', 'ngantuk'] as const;
export const MULUT = ['senyum', 'taring', 'lidah', 'o'] as const;
export const CORAK = ['polos', 'totol', 'belang', 'bintang'] as const;
export const KELANGKAAN = ['biasa', 'langka', 'ajaib'] as const;

type Dari<T extends readonly unknown[]> = T[number];
export type Kelangkaan = Dari<typeof KELANGKAAN>;

export type Wujud = {
  badan: Dari<typeof BADAN>;
  kepala: Dari<typeof HIASAN_KEPALA>;
  sayap: Dari<typeof SAYAP>;
  ekor: Dari<typeof EKOR>;
  mata: Dari<typeof MATA>;
  mulut: Dari<typeof MULUT>;
  corak: Dari<typeof CORAK>;
  kelangkaan: Kelangkaan;
  /** Rona warna badan dan hiasannya, 0 sampai 359. */
  rona: number;
  ronaDua: number;
};

/** Angka acak yang selalu sama untuk teks yang sama. */
function pengacak(benih: string): () => number {
  let a = 2166136261;
  for (const huruf of benih) a = Math.imul(a ^ huruf.codePointAt(0)!, 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PELUANG_AJAIB = 0.07;
const PELUANG_LANGKA = 0.25;

export function racik(benih: string): Wujud {
  const acak = pengacak(benih);
  const pilih = <T>(daftar: readonly T[]): T => daftar[Math.floor(acak() * daftar.length)]!;

  const untung = acak();
  const kelangkaan: Kelangkaan = untung < PELUANG_AJAIB ? 'ajaib' : untung < PELUANG_AJAIB + PELUANG_LANGKA ? 'langka' : 'biasa';
  // Naga sengaja lebih sering muncul, di badan maupun di tanduknya.
  const badan = acak() < 0.25 ? 'naga' : pilih(BADAN);
  const kepala = acak() < 0.25 ? 'naga' : pilih(HIASAN_KEPALA);
  const bersayap = kelangkaan !== 'biasa' || acak() < 0.3;
  const rona = Math.floor(acak() * 360);

  return {
    badan,
    kepala,
    sayap: bersayap ? pilih(SAYAP.slice(1)) : 'tanpa',
    ekor: pilih(EKOR),
    mata: kelangkaan === 'ajaib' && acak() < 0.5 ? 'tiga' : pilih(MATA),
    mulut: pilih(MULUT),
    corak: kelangkaan === 'ajaib' ? 'bintang' : pilih(CORAK),
    kelangkaan,
    rona,
    ronaDua: (rona + 90 + Math.floor(acak() * 180)) % 360,
  };
}

const DEPAN: Record<Wujud['badan'], string> = {
  naga: 'Naga', katak: 'Kata', cumi: 'Cumi', ayam: 'Aya', siput: 'Sipu', kapibara: 'Kapi', ulat: 'Ula', hantu: 'Hantu',
};
const BELAKANG: Record<Wujud['kepala'], string> = {
  naga: 'naga', jamur: 'mur', bunga: 'bunga', unicorn: 'corn', kelinci: 'linci', antena: 'lien', jambul: 'jago', hiu: 'hiu',
};

/** Nama jenisnya gabungan dua hewan, misalnya "Kapimur" atau "Naganaga". */
export const namaJenis = ({ badan, kepala }: Wujud): string => DEPAN[badan] + BELAKANG[kepala];

const SEBUTAN = {
  badan: { naga: 'Badan naga', katak: 'Badan katak', cumi: 'Badan cumi', ayam: 'Badan ayam', siput: 'Badan siput', kapibara: 'Badan kapibara', ulat: 'Badan ulat', hantu: 'Badan hantu' },
  kepala: { naga: 'tanduk naga', jamur: 'topi jamur', bunga: 'bunga di kepala', unicorn: 'tanduk unicorn', kelinci: 'telinga kelinci', antena: 'antena alien', jambul: 'jambul jago', hiu: 'sirip hiu' },
  sayap: { tanpa: '', kelelawar: 'sayap kelelawar', burung: 'sayap burung', kupu: 'sayap kupu-kupu', roket: 'ransel roket' },
  ekor: { tanpa: '', naga: 'ekor naga', api: 'ekor api', ikan: 'ekor ikan', pompom: 'ekor pompom', colokan: 'ekor colokan listrik' },
  mata: { dua: '', satu: 'satu mata', tiga: 'tiga mata', juling: 'mata besar sebelah', ngantuk: 'mata ngantuk' },
} as const;

/** "Badan siput, tanduk naga, ransel roket, satu mata." */
export function ciri({ badan, kepala, sayap, ekor, mata }: Wujud): string {
  const semua = [SEBUTAN.badan[badan], SEBUTAN.kepala[kepala], SEBUTAN.sayap[sayap], SEBUTAN.ekor[ekor], SEBUTAN.mata[mata]];
  return `${semua.filter(Boolean).join(', ')}.`;
}

// ---- Level ----

/** Makanan yang dibutuhkan untuk naik dari level ini ke berikutnya. */
const kebutuhan = (level: number) => 40 + 20 * level;

export type Tahap = 'telur' | 'bayi' | 'remaja' | 'dewasa' | 'bermahkota';

export type Pertumbuhan = { level: number; tahap: Tahap; /** Makanan sejak level ini dimulai. */ terisi: number; butuh: number };

export function pertumbuhan(makanan: number): Pertumbuhan {
  let level = 1;
  let sisa = Math.max(0, makanan);
  while (sisa >= kebutuhan(level)) sisa -= kebutuhan(level++);
  return { level, tahap: tahapDari(level), terisi: sisa, butuh: kebutuhan(level) };
}

export function tahapDari(level: number): Tahap {
  if (level < 2) return 'telur';
  if (level < 5) return 'bayi';
  if (level < 10) return 'remaja';
  return level < 20 ? 'dewasa' : 'bermahkota';
}

export const NAMA_TAHAP: Record<Tahap, string> = {
  telur: 'Telur',
  bayi: 'Bayi',
  remaja: 'Remaja',
  dewasa: 'Dewasa',
  bermahkota: 'Bermahkota',
};

const TANPA_KEJUTAN_PALING_LAMA = 4;

/**
 * Benih untuk telur baru. Setelah empat telur biasa berturut-turut, yang berikutnya dijamin langka atau ajaib.
 * `sebelumnya` diurutkan dari yang paling lama.
 */
export function benihBaru(sebelumnya: string[], buat: () => string = () => crypto.randomUUID()): string {
  const terakhir = sebelumnya.slice(-TANPA_KEJUTAN_PALING_LAMA);
  const wajib = terakhir.length === TANPA_KEJUTAN_PALING_LAMA && terakhir.every((satu) => racik(satu).kelangkaan === 'biasa');
  const jenisLama = new Set(sebelumnya.map((satu) => namaJenis(racik(satu))));
  let benih = buat();
  // Jenis yang belum pernah didapat diutamakan, tetapi tidak dicari selamanya.
  for (let coba = 0; coba < 60; coba++) {
    const wujud = racik(benih);
    if (!(wajib && wujud.kelangkaan === 'biasa') && !jenisLama.has(namaJenis(wujud))) break;
    benih = buat();
  }
  return benih;
}
