import { arrayUnion, deleteDoc, FirestoreError, setDoc, updateDoc } from 'firebase/firestore';
import { dokumen } from './koleksi';
import type { IsiMatkul, Tautan, Tugas } from './tipe';

// Semua fungsi tulis langsung berlaku di perangkat. Promise-nya baru selesai setelah sampai di cloud,
// jadi tampilan tidak boleh menunggunya: saat offline ia tidak pernah selesai. Pakai useTulis().

export function simpanMatkul(uid: string, id: string, isi: IsiMatkul): Promise<void> {
  return setDoc(dokumen(uid, 'matkul', id), isi);
}

/** Dua link yang ditambahkan dari dua perangkat saat offline tetap masuk keduanya. */
export function tambahTautan(uid: string, id: string, tautan: Tautan): Promise<void> {
  return updateDoc(dokumen(uid, 'matkul', id), { link: arrayUnion(tautan) });
}

/** Tugasnya tidak ikut terhapus, hanya dilepas dari matkul ini. */
export async function hapusMatkul(uid: string, id: string, semuaTugas: Tugas[]): Promise<void> {
  // Ditulis terpisah, bukan satu paket: tugas yang sudah dihapus dari perangkat lain tidak boleh ikut
  // menggagalkan penghapusan matkulnya.
  const lepas = semuaTugas
    .filter(({ matkulId }) => matkulId === id)
    .map((tugas) => updateDoc(dokumen(uid, 'tugas', tugas.id), { matkulId: null }).catch(abaikanYangHilang));
  await Promise.all([deleteDoc(dokumen(uid, 'matkul', id)), ...lepas]);
}

function abaikanYangHilang(galat: unknown) {
  if (!(galat instanceof FirestoreError && galat.code === 'not-found')) throw galat;
}
