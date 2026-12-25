import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export type LinkMasuk = {
  id: string;
  url: string;
  /** Teks asli yang ditempel, sebelum dirapikan menjadi url. */
  teks: string;
  disimpanPada: Date;
  belumTerkirim: boolean;
};

const koleksi = (uid: string) => collection(db, 'users', uid, 'kotakMasuk');

export function pantauKotakMasuk(
  uid: string,
  terima: (daftar: LinkMasuk[]) => void,
  gagal: (galat: Error) => void,
) {
  return onSnapshot(
    query(koleksi(uid), orderBy('disimpanPada', 'desc')),
    { includeMetadataChanges: true },
    (hasil) =>
      terima(
        hasil.docs.map((dokumen) => {
          const data = dokumen.data();
          return {
            id: dokumen.id,
            url: data.url,
            teks: data.teks,
            disimpanPada: data.disimpanPada.toDate(),
            belumTerkirim: dokumen.metadata.hasPendingWrites,
          };
        }),
      ),
    gagal,
  );
}

// Perubahan langsung tersimpan di perangkat. Promise baru selesai setelah sampai di cloud,
// jadi tampilan tidak boleh menunggunya: saat offline ia tidak pernah selesai.

export function simpanLink(uid: string, url: string, teks: string): Promise<void> {
  return setDoc(doc(koleksi(uid)), { url, teks, disimpanPada: new Date() });
}

export function hapusLink(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(koleksi(uid), id));
}

export function kembalikanLink(uid: string, { id, url, teks, disimpanPada }: LinkMasuk): Promise<void> {
  return setDoc(doc(koleksi(uid), id), { url, teks, disimpanPada });
}
