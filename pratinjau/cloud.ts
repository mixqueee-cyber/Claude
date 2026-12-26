// Pengganti firebase/app, firebase/auth, dan firebase/firestore untuk pratinjau. Semuanya di memori, tidak ada yang dikirim.
import { contoh, type Data } from './contoh';

type Isi = Record<string, unknown>;
type Koleksi = { nama: string };
type Dokumen = Koleksi & { id: string };

const tersimpan = (globalThis as { __data?: Data }).__data ?? contoh();
const isi = new Map(Object.entries(tersimpan).map(([nama, semua]) => [nama, new Map<string, Isi>(Object.entries(semua as Record<string, Isi>))]));
const pendengar = new Map<string, Set<() => void>>();
const ambil = (nama: string) => isi.get(nama) ?? isi.set(nama, new Map()).get(nama)!;
const kabari = (nama: string) => pendengar.get(nama)?.forEach((satu) => satu());
const sama = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Untuk disimpan sebelum halaman pratinjau diganti versi baru. */
export const salinan = () => Object.fromEntries([...isi].map(([nama, semua]) => [nama, Object.fromEntries(semua)]));

export class FirestoreError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

class Gabung {
  constructor(public tambah: unknown[], public buang: unknown[]) {}
}
export const arrayUnion = (...tambah: unknown[]) => new Gabung(tambah, []);
export const arrayRemove = (...buang: unknown[]) => new Gabung([], buang);

const HAPUS = Symbol('hapus');
export const deleteField = () => HAPUS;

export const collection = (_db: unknown, ..._jalur: string[]): Koleksi => ({ nama: _jalur.at(-1)! });
export const doc = ({ nama }: Koleksi, id: string = crypto.randomUUID()): Dokumen => ({ nama, id });

function tulis({ nama, id }: Dokumen, baru: Isi) {
  ambil(nama).set(id, baru);
}
function ubah({ nama, id }: Dokumen, sebagian: Isi) {
  const lama = ambil(nama).get(id);
  if (!lama) throw new FirestoreError('not-found');
  const baru = structuredClone(lama);
  for (const [jalur, nilai] of Object.entries(sebagian)) {
    // "langkah.abc.selesai" berarti kolom di dalam kolom, sama seperti di Firestore.
    const bagian = jalur.split('.');
    const kunci = bagian.pop()!;
    const induk = bagian.reduce<Isi>((di, nama) => (di[nama] ??= {}) as Isi, baru);
    if (nilai === HAPUS) delete induk[kunci];
    else if (!(nilai instanceof Gabung)) induk[kunci] = nilai;
    else {
      const kini = ((baru[kunci] as unknown[]) ?? []).filter((satu) => !nilai.buang.some((lain) => sama(satu, lain)));
      baru[kunci] = [...kini, ...nilai.tambah.filter((satu) => !kini.some((lain) => sama(satu, lain)))];
    }
  }
  tulis({ nama, id }, baru);
}

export function writeBatch(_db?: unknown) {
  const kerja: [Dokumen, () => void][] = [];
  return {
    set: (tujuan: Dokumen, baru: Isi) => void kerja.push([tujuan, () => tulis(tujuan, baru)]),
    update: (tujuan: Dokumen, sebagian: Isi) => void kerja.push([tujuan, () => ubah(tujuan, sebagian)]),
    delete: (tujuan: Dokumen) => void kerja.push([tujuan, () => void ambil(tujuan.nama).delete(tujuan.id)]),
    async commit() {
      kerja.forEach(([, jalankan]) => jalankan());
      new Set(kerja.map(([{ nama }]) => nama)).forEach(kabari);
    },
  };
}

const satu = (jenis: 'set' | 'update' | 'delete') => async (tujuan: Dokumen, baru: Isi) => {
  const kumpulan = writeBatch();
  kumpulan[jenis](tujuan, baru);
  await kumpulan.commit();
};
const gabungkan = (lama: Isi, baru: Isi): Isi => {
  const hasil = { ...lama };
  for (const [kunci, nilai] of Object.entries(baru)) {
    const isian = nilai !== null && typeof nilai === 'object' && !Array.isArray(nilai) && !(nilai instanceof Date);
    if (nilai === HAPUS) delete hasil[kunci];
    else hasil[kunci] = isian ? gabungkan((lama[kunci] as Isi) ?? {}, nilai as Isi) : nilai;
  }
  return hasil;
};
export const setDoc = (tujuan: Dokumen, baru: Isi, pilihan?: { merge?: boolean }) =>
  satu('set')(tujuan, pilihan?.merge ? gabungkan(ambil(tujuan.nama).get(tujuan.id) ?? {}, baru) : baru);
export const updateDoc = satu('update');
export const deleteDoc = satu('delete');

export function onSnapshot({ nama }: Koleksi, _pilihan: unknown, terima: (hasil: unknown) => void) {
  const kirim = () =>
    terima({ docs: [...ambil(nama)].map(([id, data]) => ({ id, data: () => data, metadata: { hasPendingWrites: false } })) });
  const semua = pendengar.get(nama) ?? pendengar.set(nama, new Set()).get(nama)!;
  semua.add(kirim);
  queueMicrotask(kirim);
  return () => void semua.delete(kirim);
}

const AKUN = { uid: 'contoh', email: 'kamu@contoh.id' };
const auth = { currentUser: AKUN as typeof AKUN | null };
const pantauAkun = new Set<(akun: typeof AKUN | null) => void>();
function gantiAkun(akun: typeof AKUN | null) {
  auth.currentUser = akun;
  pantauAkun.forEach((beritahu) => beritahu(akun));
}
export function onAuthStateChanged(_auth: unknown, beritahu: (akun: typeof AKUN | null) => void) {
  pantauAkun.add(beritahu);
  queueMicrotask(() => beritahu(auth.currentUser));
  return () => void pantauAkun.delete(beritahu);
}
export const signOut = async () => gantiAkun(null);
export const signInWithEmailAndPassword = async () => gantiAkun(AKUN);

export const initializeAuth = () => auth;
export const initializeApp = () => ({});
export const initializeFirestore = () => ({});
export const persistentLocalCache = () => ({});
export const persistentMultipleTabManager = () => ({});
export const connectAuthEmulator = () => {};
export const connectFirestoreEmulator = () => {};
export const indexedDBLocalPersistence = {};
export const browserLocalPersistence = {};
