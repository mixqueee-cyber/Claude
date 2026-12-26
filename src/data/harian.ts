import { deleteField, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { dokumen, idBaru } from './koleksi';
import { benihBaru, pertumbuhan, racik, type Pertumbuhan } from './makhluk';
import { kunciTanggal } from './tanggal';
import type {
  Bobot,
  CatatanHarian,
  Hadiah,
  Hiasan,
  HiasanMilik,
  IsiRutinitas,
  Makhluk,
  Rutinitas,
  Tugas,
} from './tipe';
import { hariKe } from './waktu';

const JAM_BERGANTI = 3;

/** Hari baru dimulai pukul 03.00. Yang begadang sampai lewat tengah malam masih mencatat untuk hari yang sama. */
export function hariHarian(sekarang: Date): Date {
  return new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() - (sekarang.getHours() < JAM_BERGANTI ? 1 : 0));
}

export const hadiahRutinitas: Record<Bobot, { makanan: number; koin: number }> = {
  ringan: { makanan: 5, koin: 2 },
  sedang: { makanan: 10, koin: 4 },
  berat: { makanan: 15, koin: 6 },
};

const HADIAH_LANGKAH = { makanan: 3, koin: 1 };
const HADIAH_TEPAT_WAKTU = { makanan: 30, koin: 10 };
const HADIAH_TERLAMBAT = { makanan: 10, koin: 4 };

export const hadiahTugas = ({ deadline }: Pick<Tugas, 'deadline'>, sekarang: Date) =>
  deadline && deadline < sekarang ? HADIAH_TERLAMBAT : HADIAH_TEPAT_WAKTU;

/** Telur pertama selalu ber-id ini, jadi makanan yang didapat sebelum telurnya dipilih tidak hilang. */
export const ID_AWAL = 'awal';

/** Yang sedang diberi makan. */
export const makhlukAktif = (makhluk: Makhluk[]): Makhluk | undefined =>
  makhluk.toSorted((a, b) => b.dipilihPada.getTime() - a.dipilihPada.getTime())[0];

export const berlakuPada = ({ hari, arsip }: Rutinitas, tanggal: Date) => !arsip && hari.includes(hariKe(tanggal));

// ---- Menulis ----
// Makanan dan koin dicatat per hari dan per sumbernya, bukan dijumlahkan ke satu angka. Mencentang hal yang sama
// di dua perangkat tetap dihitung sekali, dan membatalkan centang selalu mengembalikan jumlah yang benar.

export function catatRutinitas(
  uid: string,
  tanggal: Date,
  { id, target, bobot }: Rutinitas,
  jumlah: number,
  untuk: string,
): Promise<void> {
  const tercapai = jumlah >= target;
  const isi = { jumlah, untuk, ...(tercapai ? hadiahRutinitas[bobot] : { makanan: 0, koin: 0 }) };
  return setDoc(dokumen(uid, 'harian', kunciTanggal(tanggal)), { isi: { [id]: isi } }, { merge: true });
}

const kunciTugas = (id: string) => `tugas_${id}`;
const kunciLangkah = (id: string) => `langkah_${id}`;

function beriBonus(uid: string, kunci: string, hadiah: Omit<Hadiah, 'untuk'>, untuk: string): Promise<void> {
  const hari = kunciTanggal(hariHarian(new Date()));
  return setDoc(dokumen(uid, 'harian', hari), { bonus: { [kunci]: { ...hadiah, untuk } } }, { merge: true });
}

/** Bonusnya bisa tercatat di hari lain, jadi dicari di semua hari. `baruSaja` ikut mencabut yang ditulis barusan. */
async function cabutBonus(uid: string, harian: CatatanHarian[], kunci: string, baruSaja = false): Promise<void> {
  const hari = new Set(harian.filter(({ bonus }) => kunci in bonus).map(({ id }) => id));
  if (baruSaja) hari.add(kunciTanggal(hariHarian(new Date())));
  await Promise.all(
    [...hari].map((id) => setDoc(dokumen(uid, 'harian', id), { bonus: { [kunci]: deleteField() } }, { merge: true })),
  );
}

export const beriBonusTugas = (uid: string, tugas: Tugas, untuk: string) =>
  beriBonus(uid, kunciTugas(tugas.id), hadiahTugas(tugas, new Date()), untuk);
export const cabutBonusTugas = (uid: string, harian: CatatanHarian[], id: string, baruSaja = false) =>
  cabutBonus(uid, harian, kunciTugas(id), baruSaja);
export const beriBonusLangkah = (uid: string, id: string, untuk: string) =>
  beriBonus(uid, kunciLangkah(id), HADIAH_LANGKAH, untuk);
export const cabutBonusLangkah = (uid: string, harian: CatatanHarian[], id: string) =>
  cabutBonus(uid, harian, kunciLangkah(id));

export function simpanRutinitas(uid: string, id: string, isi: IsiRutinitas): Promise<void> {
  return setDoc(dokumen(uid, 'rutinitas', id), isi);
}
export function arsipkanRutinitas(uid: string, id: string, arsip: boolean): Promise<void> {
  return updateDoc(dokumen(uid, 'rutinitas', id), { arsip });
}

export const HARGA_TELUR = 100;

export function ambilTelur(uid: string, id: string, benih: string, harga: number, langsungDipilih: boolean): Promise<void> {
  const kini = new Date();
  return setDoc(dokumen(uid, 'makhluk', id), {
    benih,
    nama: '',
    menetas: false,
    didapat: kini,
    dipilihPada: langsungDipilih ? kini : new Date(0),
    harga,
    hiasan: null,
  });
}

export const beliTelur = (uid: string, makhluk: Makhluk[]) =>
  ambilTelur(uid, idBaru(uid, 'makhluk'), benihBaru(makhluk.map(({ benih }) => benih)), HARGA_TELUR, false);

const idHadiah = (id: string) => `hadiah-${id}`;

/** Makhluk yang sudah dewasa meninggalkan satu telur. Id-nya tetap, jadi tidak bisa diambil dua kali. */
export const ambilTelurHadiah = (uid: string, dari: Makhluk, makhluk: Makhluk[]) =>
  ambilTelur(uid, idHadiah(dari.id), benihBaru(makhluk.map(({ benih }) => benih)), 0, false);

export const punyaTelurHadiah = (dari: Makhluk, makhluk: Makhluk[], harian: CatatanHarian[]) =>
  dari.menetas && tumbuh(dari, harian).level >= 10 && !makhluk.some(({ id }) => id === idHadiah(dari.id));

type UbahMakhluk = Partial<Pick<Makhluk, 'nama' | 'menetas' | 'dipilihPada' | 'hiasan'>>;
export function ubahMakhluk(uid: string, id: string, perubahan: UbahMakhluk): Promise<void> {
  return updateDoc(dokumen(uid, 'makhluk', id), perubahan);
}

export const HARGA_HIASAN: Record<Hiasan, number> = { pita: 30, kacamata: 40, syal: 50, headphone: 70, jubah: 90, toga: 120 };

export function beliHiasan(uid: string, hiasan: Hiasan, untuk: string): Promise<void> {
  const kumpulan = writeBatch(db);
  kumpulan.set(dokumen(uid, 'hiasan', hiasan), { harga: HARGA_HIASAN[hiasan], dibeliPada: new Date() });
  kumpulan.update(dokumen(uid, 'makhluk', untuk), { hiasan });
  return kumpulan.commit();
}

// ---- Menghitung ----

const semuaHadiah = (harian: CatatanHarian[]): Hadiah[] =>
  harian.flatMap(({ isi, bonus }) => [...Object.values(isi), ...Object.values(bonus)]);

export const makananUntuk = (harian: CatatanHarian[], id: string) =>
  semuaHadiah(harian).reduce((jumlah, { makanan, untuk }) => jumlah + (untuk === id ? makanan : 0), 0);

export function tumbuh(makhluk: Makhluk, harian: CatatanHarian[]): Pertumbuhan & { siapMenetas: boolean } {
  const hasil = pertumbuhan(makananUntuk(harian, makhluk.id));
  if (makhluk.menetas) return { ...hasil, siapMenetas: false };
  // Telur menunggu ditetaskan. Makanan yang masuk sementara itu tetap tersimpan.
  return { ...hasil, tahap: 'telur', siapMenetas: hasil.level > 1 };
}

/** Belanja dari dua perangkat yang sama-sama offline bisa melebihi koinnya. Yang tampil tidak pernah di bawah nol. */
export function saldoKoin(harian: CatatanHarian[], makhluk: Makhluk[], hiasan: HiasanMilik[]): number {
  const didapat = semuaHadiah(harian).reduce((jumlah, { koin }) => jumlah + koin, 0);
  const dipakai = [...makhluk, ...hiasan].reduce((jumlah, { harga }) => jumlah + harga, 0);
  return Math.max(0, didapat - dipakai);
}

export const wujudDari = ({ benih }: Pick<Makhluk, 'benih'>) => racik(benih);

/** Kemajuan satu hari: berapa kebiasaan yang berlaku, dan berapa yang tercapai. */
export function kemajuanHari(rutinitas: Rutinitas[], harian: CatatanHarian[], tanggal: Date): { selesai: number; semua: number } {
  const catatan = harian.find(({ id }) => id === kunciTanggal(tanggal));
  const berlaku = rutinitas.filter((satu) => berlakuPada(satu, tanggal));
  return { selesai: berlaku.filter(({ id, target }) => (catatan?.isi[id]?.jumlah ?? 0) >= target).length, semua: berlaku.length };
}

const MAKS_RENTETAN = 366;

/**
 * Berapa hari berturut-turut sebuah kebiasaan dilakukan. Hari yang memang bukan jadwalnya dilewati, hari ini belum
 * dihitung putus, dan satu hari bolong per tujuh hari dimaafkan.
 */
export function rentetan(rutinitas: Rutinitas, harian: CatatanHarian[], hariIni: Date): number {
  const perTanggal = new Map(harian.map((satu) => [satu.id, satu]));
  let jumlah = 0;
  let sejakMaaf = 7;
  let ditunda = 0;
  for (let mundur = 0; mundur < MAKS_RENTETAN; mundur++) {
    const tanggal = new Date(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate() - mundur);
    sejakMaaf++;
    if (!rutinitas.hari.includes(hariKe(tanggal))) continue;
    if ((perTanggal.get(kunciTanggal(tanggal))?.isi[rutinitas.id]?.jumlah ?? 0) >= rutinitas.target) {
      jumlah++;
      ditunda = 0;
    } else if (mundur > 0) {
      if (sejakMaaf < 7 || ditunda > 0) break;
      sejakMaaf = 0;
      ditunda++;
    }
  }
  return jumlah;
}
