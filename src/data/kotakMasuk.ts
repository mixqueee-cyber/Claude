import { arrayRemove, arrayUnion, deleteDoc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { dokumen, idBaru } from './koleksi';
import { keDokumenTugas } from './langkah';
import type { IsiTugas, LinkMasuk, Tautan } from './tipe';

export function simpanLink(uid: string, url: string, teks: string, id = idBaru(uid, 'kotakMasuk')): Promise<void> {
  return setDoc(dokumen(uid, 'kotakMasuk', id), { url, teks, disimpanPada: new Date() });
}

export function hapusLink(uid: string, id: string): Promise<void> {
  return deleteDoc(dokumen(uid, 'kotakMasuk', id));
}

export function kembalikanLink(uid: string, { id, url, teks, disimpanPada }: LinkMasuk): Promise<void> {
  return setDoc(dokumen(uid, 'kotakMasuk', id), { url, teks, disimpanPada });
}

// Memindahkan link menulis tujuan dan menghapus asalnya dalam satu paket. Kalau salah satu gagal,
// keduanya batal, jadi link tidak pernah ganda dan tidak pernah lenyap, termasuk saat offline.

export function pindahkanKe(
  uid: string,
  link: LinkMasuk,
  tujuan: { koleksi: 'tugas' | 'matkul'; id: string },
  tautan: Tautan,
): Promise<void> {
  const kumpulan = writeBatch(db);
  kumpulan.update(dokumen(uid, tujuan.koleksi, tujuan.id), { link: arrayUnion(tautan) });
  kumpulan.delete(dokumen(uid, 'kotakMasuk', link.id));
  return kumpulan.commit();
}

/** Mengurungkan `pindahkanKe`. */
export function batalkanPindah(
  uid: string,
  { id, url, teks, disimpanPada }: LinkMasuk,
  tujuan: { koleksi: 'tugas' | 'matkul'; id: string },
  tautan: Tautan,
): Promise<void> {
  const kumpulan = writeBatch(db);
  kumpulan.update(dokumen(uid, tujuan.koleksi, tujuan.id), { link: arrayRemove(tautan) });
  kumpulan.set(dokumen(uid, 'kotakMasuk', id), { url, teks, disimpanPada });
  return kumpulan.commit();
}

/** Menyimpan tugas baru yang berasal dari sebuah link di Kotak Masuk. Kalau link-nya dibuang di form, asalnya tetap ada. */
export function jadikanTugas(uid: string, asal: LinkMasuk, tugasId: string, isi: IsiTugas): Promise<void> {
  const kumpulan = writeBatch(db);
  kumpulan.set(dokumen(uid, 'tugas', tugasId), keDokumenTugas(isi));
  if (isi.link.some(({ url }) => url === asal.url)) kumpulan.delete(dokumen(uid, 'kotakMasuk', asal.id));
  return kumpulan.commit();
}
