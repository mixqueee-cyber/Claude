import { collection, doc, onSnapshot, type FirestoreError } from 'firebase/firestore';
import { db } from './firebase';

export type NamaKoleksi = 'matkul' | 'tugas' | 'kotakMasuk' | 'rutinitas' | 'harian' | 'makhluk' | 'hiasan';

export const koleksi = (uid: string, nama: NamaKoleksi) => collection(db, 'users', uid, nama);
export const dokumen = (uid: string, nama: NamaKoleksi, id: string) => doc(koleksi(uid, nama), id);

/** Id untuk data baru, supaya layarnya bisa langsung dibuka tanpa menunggu cloud. */
export const idBaru = (uid: string, nama: NamaKoleksi) => doc(koleksi(uid, nama)).id;

/** Memantau satu koleksi. Dipanggil lagi setiap ada perubahan, juga saat perubahan sampai ke cloud. */
export function pantau<T extends object>(
  uid: string,
  nama: NamaKoleksi,
  baca: (id: string, isi: Record<string, unknown>) => T | null,
  terima: (daftar: (T & { belumTerkirim: boolean })[]) => void,
  gagal: (galat: FirestoreError) => void,
) {
  return onSnapshot(
    koleksi(uid, nama),
    { includeMetadataChanges: true },
    (hasil) =>
      terima(
        hasil.docs.flatMap((satu) => {
          const isi = baca(satu.id, satu.data());
          return isi ? { ...isi, belumTerkirim: satu.metadata.hasPendingWrites } : [];
        }),
      ),
    gagal,
  );
}
