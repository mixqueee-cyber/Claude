// Setiap telur menyimpan satu "benih". Seluruh wujud makhluknya dihitung dari benih itu, jadi sama di semua perangkat.

export const BADAN = [
  'naga', 'katak', 'cumi', 'ayam', 'siput', 'kapibara', 'ulat', 'hantu', 'ketupat', 'roti', 'kaktus', 'jeli', 'ufo', 'pisang',
] as const;
export const HIASAN_KEPALA = [
  'naga', 'jamur', 'bunga', 'unicorn', 'kelinci', 'antena', 'jambul', 'hiu',
  'ceplok', 'awan', 'baling', 'cabai', 'eskrim', 'kristal', 'gurita', 'lilin',
] as const;
export const SAYAP = ['tanpa', 'kelelawar', 'burung', 'kupu', 'roket', 'capung', 'daun', 'kipas', 'balon'] as const;
export const EKOR = [
  'tanpa', 'naga', 'api', 'ikan', 'pompom', 'colokan', 'kalajengking', 'rubah', 'pancing', 'kunci', 'ular',
] as const;
export const MATA = ['dua', 'satu', 'tiga', 'juling', 'ngantuk', 'banyak', 'tangkai', 'bintang', 'kancing', 'kucing'] as const;
export const MULUT = ['senyum', 'taring', 'lidah', 'o', 'nyengir', 'kumis', 'zigzag', 'permen'] as const;
export const CORAK = ['polos', 'totol', 'belang', 'bintang', 'sisik', 'lava', 'catur', 'galaksi'] as const;
export const PEGANGAN = ['tanpa', 'boba', 'tongkat', 'payung', 'tinju', 'capit', 'gitar'] as const;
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
  pegangan: Dari<typeof PEGANGAN>;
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
  const bersayap = kelangkaan !== 'biasa' || acak() < 0.4;
  const rona = Math.floor(acak() * 360);

  return {
    badan,
    kepala,
    sayap: bersayap ? pilih(SAYAP.slice(1)) : 'tanpa',
    ekor: pilih(EKOR),
    mata: pilih(MATA),
    mulut: pilih(MULUT),
    corak: kelangkaan === 'ajaib' ? 'galaksi' : pilih(CORAK.slice(0, -1)),
    pegangan: acak() < 0.55 ? 'tanpa' : pilih(PEGANGAN.slice(1)),
    kelangkaan,
    rona,
    ronaDua: (rona + 90 + Math.floor(acak() * 180)) % 360,
  };
}

const DEPAN: Record<Wujud['badan'], string> = {
  naga: 'Naga', katak: 'Kata', cumi: 'Cumi', ayam: 'Aya', siput: 'Sipu', kapibara: 'Kapi', ulat: 'Ula', hantu: 'Hantu',
  ketupat: 'Ketu', roti: 'Roti', kaktus: 'Kaktu', jeli: 'Jeli', ufo: 'Ufo', pisang: 'Pisa',
};
const BELAKANG: Record<Wujud['kepala'], string> = {
  naga: 'naga', jamur: 'mur', bunga: 'bunga', unicorn: 'corn', kelinci: 'linci', antena: 'lien', jambul: 'jago', hiu: 'hiu',
  ceplok: 'ceplok', awan: 'mendung', baling: 'copter', cabai: 'rawit', eskrim: 'krim', kristal: 'kristal', gurita: 'gurita', lilin: 'lilin',
};

/** Nama jenisnya gabungan dua hewan, misalnya "Kapimur" atau "Naganaga". */
export const namaJenis = ({ badan, kepala }: Wujud): string => DEPAN[badan] + BELAKANG[kepala];

const SEBUTAN = {
  badan: { naga: 'Badan naga', katak: 'Badan katak', cumi: 'Badan cumi', ayam: 'Badan ayam', siput: 'Badan siput', kapibara: 'Badan kapibara', ulat: 'Badan ulat', hantu: 'Badan hantu', ketupat: 'Badan ketupat', roti: 'Badan roti tawar', kaktus: 'Badan kaktus', jeli: 'Badan jeli', ufo: 'Badan UFO', pisang: 'Badan pisang' },
  kepala: { naga: 'tanduk naga', jamur: 'topi jamur', bunga: 'bunga di kepala', unicorn: 'tanduk unicorn', kelinci: 'telinga kelinci', antena: 'antena alien', jambul: 'jambul jago', hiu: 'sirip hiu', ceplok: 'telur ceplok di kepala', awan: 'awan mendung pribadi', baling: 'topi baling-baling', cabai: 'tanduk cabai', eskrim: 'es krim tumpah', kristal: 'mahkota kristal', gurita: 'gurita yang menumpang', lilin: 'lilin menyala' },
  sayap: { tanpa: '', kelelawar: 'sayap kelelawar', burung: 'sayap burung', kupu: 'sayap kupu-kupu', roket: 'ransel roket', capung: 'sayap capung', daun: 'sayap daun', kipas: 'kipas angin', balon: 'balon' },
  ekor: { tanpa: '', naga: 'ekor naga', api: 'ekor api', ikan: 'ekor ikan', pompom: 'ekor pompom', colokan: 'ekor colokan listrik', kalajengking: 'ekor kalajengking', rubah: 'ekor rubah', pancing: 'ekor pancingan', kunci: 'kunci pemutar', ular: 'ekor yang ternyata ular' },
  mata: { dua: '', satu: 'satu mata', tiga: 'tiga mata', juling: 'mata besar sebelah', ngantuk: 'mata ngantuk', banyak: 'lima mata', tangkai: 'mata bertangkai', bintang: 'mata bintang', kancing: 'mata kancing', kucing: 'mata kucing' },
  pegangan: { tanpa: '', boba: 'selalu bawa boba', tongkat: 'tongkat sihir', payung: 'payung', tinju: 'sarung tinju', capit: 'capit kepiting', gitar: 'gitar kecil' },
} as const;

/** "Badan siput, tanduk naga, ransel roket, satu mata." */
export function ciri({ badan, kepala, sayap, ekor, mata, pegangan }: Wujud): string {
  const semua = [SEBUTAN.badan[badan], SEBUTAN.kepala[kepala], SEBUTAN.sayap[sayap], SEBUTAN.ekor[ekor], SEBUTAN.mata[mata], SEBUTAN.pegangan[pegangan]];
  return `${semua.filter(Boolean).join(', ')}.`;
}

export const SIFAT = ['Aneh', 'Imut', 'Galak', 'Rakus'] as const;

/** Angka 1 sampai 10 untuk kartunya. Hanya hiburan, tidak memengaruhi apa pun. */
export function sifat(benih: string): { nama: (typeof SIFAT)[number]; nilai: number }[] {
  const acak = pengacak(`sifat-${benih}`);
  return SIFAT.map((nama) => ({ nama, nilai: 2 + Math.floor(acak() * 9) }));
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
