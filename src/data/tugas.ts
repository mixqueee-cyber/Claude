import { arrayUnion, deleteDoc, setDoc, updateDoc } from 'firebase/firestore';
import { dokumen } from './koleksi';
import type { IsiTugas, StatusTugas, Tautan, Tugas } from './tipe';

export function simpanTugas(uid: string, id: string, isi: IsiTugas): Promise<void> {
  return setDoc(dokumen(uid, 'tugas', id), isi);
}

/** Hanya menulis kolom yang diberikan, jadi perubahan lain dari perangkat yang sedang offline tidak tertimpa. */
export function ubahTugas(uid: string, id: string, perubahan: Partial<IsiTugas>): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', id), perubahan);
}

export function tambahLink(uid: string, id: string, tautan: Tautan): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', id), { link: arrayUnion(tautan) });
}

export function ubahStatus(uid: string, id: string, status: StatusTugas): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', id), { status });
}

export function hapusTugas(uid: string, id: string): Promise<void> {
  return deleteDoc(dokumen(uid, 'tugas', id));
}

/** Mengembalikan tugas yang baru saja dihapus. */
export function kembalikanTugas(uid: string, { id, belumTerkirim: _, ...isi }: Tugas): Promise<void> {
  return simpanTugas(uid, id, isi);
}
