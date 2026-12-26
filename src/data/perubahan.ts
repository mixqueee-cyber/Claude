import { arrayRemove, arrayUnion, FirestoreError, writeBatch } from 'firebase/firestore';
import { bandingkan, gabungCatatan } from './bandingkan';
import { db } from './firebase';
import { dokumen } from './koleksi';

type Isi = { catatan: string };

/**
 * Menyimpan hasil form tanpa menimpa perubahan dari perangkat lain. Isi daftar ditambah dan dibuang satu per satu,
 * jadi link yang masuk dari tempat lain selama form terbuka, atau selama offline, tetap ada.
 */
export function tulisPerubahan<T extends Isi>(
  uid: string,
  koleksi: 'tugas' | 'matkul',
  id: string,
  { awal, baru, kini, pulihkan }: { awal: T; baru: T; kini: T; /** Menulis ulang dokumen yang ternyata sudah dihapus. */ pulihkan: () => Promise<void> },
): Promise<void> {
  const { kolom, daftar } = bandingkan(awal, baru);
  if ('catatan' in kolom) kolom.catatan = gabungCatatan(awal.catatan, baru.catatan, kini.catatan);

  const tujuan = dokumen(uid, koleksi, id);
  const kumpulan = writeBatch(db);
  if (Object.keys(kolom).length > 0) kumpulan.update(tujuan, kolom);
  for (const [kunci, { buang, tambah }] of Object.entries(daftar)) {
    if (buang.length > 0) kumpulan.update(tujuan, { [kunci]: arrayRemove(...buang) });
    if (tambah.length > 0) kumpulan.update(tujuan, { [kunci]: arrayUnion(...tambah) });
  }
  return kumpulan.commit().catch((galat: unknown) => {
    // Dihapus dari perangkat lain selagi diubah di sini. Ketikan pengguna lebih berharga daripada penghapusannya.
    if (galat instanceof FirestoreError && galat.code === 'not-found') return pulihkan();
    throw galat;
  });
}
