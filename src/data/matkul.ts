import { arrayUnion, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { dokumen } from './koleksi';
import type { IsiMatkul, Tautan, Tugas } from './tipe';

// Semua fungsi tulis langsung berlaku di perangkat. Promise-nya baru selesai setelah sampai di cloud,
// jadi tampilan tidak boleh menunggunya: saat offline ia tidak pernah selesai. Pakai useTulis().

export function simpanMatkul(uid: string, id: string, isi: IsiMatkul): Promise<void> {
  return setDoc(dokumen(uid, 'matkul', id), isi);
}

/** Bagian yang tidak disebut dibiarkan, supaya perubahan dari perangkat lain tidak tertimpa. */
export function ubahMatkul(uid: string, id: string, perubahan: Partial<IsiMatkul>): Promise<void> {
  return updateDoc(dokumen(uid, 'matkul', id), perubahan);
}

/** Dua link yang ditambahkan dari dua perangkat saat offline tetap masuk keduanya. */
export function tambahTautan(uid: string, id: string, tautan: Tautan): Promise<void> {
  return updateDoc(dokumen(uid, 'matkul', id), { link: arrayUnion(tautan) });
}

/** Tugasnya tidak ikut terhapus, hanya dilepas dari matkul ini. */
export function hapusMatkul(uid: string, id: string, semuaTugas: Tugas[]): Promise<void> {
  const kumpulan = writeBatch(db);
  kumpulan.delete(dokumen(uid, 'matkul', id));
  for (const tugas of semuaTugas) {
    if (tugas.matkulId === id) kumpulan.update(dokumen(uid, 'tugas', tugas.id), { matkulId: null });
  }
  return kumpulan.commit();
}
