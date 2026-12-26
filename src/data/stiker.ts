import type { IsiMatkul, Stiker } from './tipe';

// Yang lebih khusus ditaruh di atas: "Statistika Bisnis" adalah statistika, bukan bisnis.
const PETUNJUK: [RegExp, Stiker][] = [
  [/statisti|ekonometri|riset|metod|penelitian|peramalan/, 'grafik'],
  [/akunt|akuntansi|pajak|perpajakan|keuangan|audit|matematika|kalkulus|aljabar|biaya|anggaran/, 'kalkulator'],
  [/hukum|etika|kewarganegaraan|pancasila|agama|politik|filsafat/, 'timbangan'],
  [/bahasa|inggris|komunikasi|sastra|linguistik|public speaking|negosiasi/, 'obrolan'],
  [/program|komputer|algoritma|basis data|sistem informasi|jaringan|perangkat|web|informatika|digital|data/, 'laptop'],
  [/kimia|farmasi|biologi|laborator|praktikum|pangan/, 'labu'],
  [/fisika|mekanika|elektro|termodinamika|teknik|energi/, 'atom'],
  [/desain|seni|gambar|arsitektur|fotografi|animasi|multimedia/, 'palet'],
  [/geografi|internasional|global|lingkungan|pariwisata|sejarah|budaya|sosiologi|antropologi/, 'globe'],
  [/keperawatan|kedokteran|kesehatan|anatomi|gizi|psikologi|olahraga/, 'hati'],
  [/wirausaha|bisnis|manajemen|inovasi|pemasaran|kreatif|strategi|ekonomi|startup/, 'lampu'],
];

/** Stiker yang dipilih sendiri, atau yang cocok dengan namanya. */
export function stikerDari({ nama, stiker }: Pick<IsiMatkul, 'nama' | 'stiker'>): Stiker {
  if (stiker) return stiker;
  const kecil = nama.toLowerCase();
  return PETUNJUK.find(([pola]) => pola.test(kecil))?.[1] ?? 'buku';
}
