import type { FirestoreError } from 'firebase/firestore';
import { createContext, use, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { bacaLinkMasuk, bacaMatkul, bacaTugas } from './baca';
import { pantau } from './koleksi';
import type { LinkMasuk, Matkul, Tugas } from './tipe';

export type Data = {
  uid: string;
  /** Diurutkan menurut nama. */
  matkul: Matkul[];
  tugas: Tugas[];
  /** Terbaru dulu. */
  kotakMasuk: LinkMasuk[];
};

const KonteksData = createContext<Data | null>(null);

/** Semua data pengguna, langsung dari perangkat dan ikut berubah saat ada perubahan dari cloud. */
export function useData(): Data {
  const data = use(KonteksData);
  if (!data) throw new Error('useData hanya bisa dipakai di dalam PenyediaData.');
  return data;
}

type Isi = {
  uid: string;
  /** Yang tampil kalau datanya tidak bisa dibuka. `ditolak` berarti ditolak aturan akses, bukan gangguan sementara. */
  Gagal: ComponentType<{ ditolak: boolean }>;
  children: ReactNode;
};

export function PenyediaData({ uid, Gagal, children }: Isi) {
  const [matkul, setMatkul] = useState<Matkul[]>();
  const [tugas, setTugas] = useState<Tugas[]>();
  const [kotakMasuk, setKotakMasuk] = useState<LinkMasuk[]>();
  const [galat, setGalat] = useState<FirestoreError>();

  useEffect(() => {
    const berhenti = [
      pantau(uid, 'matkul', bacaMatkul, (isi) => setMatkul(isi.toSorted((a, b) => a.nama.localeCompare(b.nama, 'id'))), setGalat),
      pantau(uid, 'tugas', bacaTugas, setTugas, setGalat),
      pantau(
        uid,
        'kotakMasuk',
        bacaLinkMasuk,
        (isi) => setKotakMasuk(isi.toSorted((a, b) => b.disimpanPada.getTime() - a.disimpanPada.getTime())),
        setGalat,
      ),
    ];
    return () => berhenti.forEach((satu) => satu());
  }, [uid]);

  if (galat) return <Gagal ditolak={galat.code === 'permission-denied'} />;
  if (!matkul || !tugas || !kotakMasuk) {
    return <p className="p-6 opacity-100 transition-opacity delay-300 starting:opacity-0">Memuat datamu…</p>;
  }
  return <KonteksData value={{ uid, matkul, tugas, kotakMasuk }}>{children}</KonteksData>;
}
