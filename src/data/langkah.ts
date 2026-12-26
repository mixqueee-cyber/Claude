import { deleteField, updateDoc } from 'firebase/firestore';
import { dokumen, idBaru } from './koleksi';
import type { IsiTugas, Langkah, Tugas } from './tipe';

// Di cloud, langkah disimpan sebagai map per id, bukan daftar. Dengan begitu mencentang satu langkah di HP
// dan menambah langkah lain di laptop tidak saling menimpa.

type LangkahTersimpan = Omit<Langkah, 'id'>;

export function keDokumenTugas({ langkah, ...isi }: IsiTugas) {
  const tersimpan: Record<string, LangkahTersimpan> = {};
  for (const { id, ...satu } of langkah) tersimpan[id] = satu;
  return { ...isi, langkah: tersimpan };
}

/** Beberapa baris yang ditempel sekaligus menjadi beberapa langkah. Tanda daftar di depannya dibuang. */
export function pecahLangkah(teks: string): string[] {
  return teks
    .split('\n')
    .map((baris) => baris.replace(/^\s*(?:[-*•]\s*(?:\[[ xX]?\])?|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

export function langkahBaru(uid: string, teks: string, terakhir: Langkah[]): Langkah[] {
  const mulai = Math.max(0, ...terakhir.map(({ urutan }) => urutan)) + 1;
  return pecahLangkah(teks).map((satu, nomor) => ({
    id: idBaru(uid, 'tugas'),
    teks: satu,
    selesai: false,
    urutan: mulai + nomor,
  }));
}

export function tambahLangkah(uid: string, tugasId: string, langkah: Langkah[]): Promise<void> {
  return updateDoc(
    dokumen(uid, 'tugas', tugasId),
    Object.fromEntries(langkah.map(({ id, ...isi }) => [`langkah.${id}`, isi])),
  );
}

/** Mencentang langkah pertama berarti tugasnya sudah mulai dikerjakan. */
export function centangLangkah(uid: string, tugas: Tugas, id: string, selesai: boolean): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', tugas.id), {
    [`langkah.${id}.selesai`]: selesai,
    ...(selesai && tugas.status === 'belum' ? { status: 'dikerjakan' } : {}),
  });
}

export function ubahTeksLangkah(uid: string, tugasId: string, id: string, teks: string): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', tugasId), { [`langkah.${id}.teks`]: teks });
}

export function hapusLangkah(uid: string, tugasId: string, id: string): Promise<void> {
  return updateDoc(dokumen(uid, 'tugas', tugasId), { [`langkah.${id}`]: deleteField() });
}

export const hitungLangkah = ({ langkah }: Pick<Tugas, 'langkah'>) => ({
  selesai: langkah.filter(({ selesai }) => selesai).length,
  semua: langkah.length,
});
