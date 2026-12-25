import { createContext, use, useEffect, useState, type ReactNode } from 'react';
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

export function PenyediaData({ uid, children }: { uid: string; children: ReactNode }) {
  const [matkul, setMatkul] = useState<Matkul[]>();
  const [tugas, setTugas] = useState<Tugas[]>();
  const [kotakMasuk, setKotakMasuk] = useState<LinkMasuk[]>();
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const catatGagal = () => setGagal(true);
    const berhenti = [
      pantau(uid, 'matkul', bacaMatkul, (isi) => setMatkul(isi.toSorted((a, b) => a.nama.localeCompare(b.nama, 'id'))), catatGagal),
      pantau(uid, 'tugas', bacaTugas, setTugas, catatGagal),
      pantau(
        uid,
        'kotakMasuk',
        bacaLinkMasuk,
        (isi) => setKotakMasuk(isi.toSorted((a, b) => b.disimpanPada.getTime() - a.disimpanPada.getTime())),
        catatGagal,
      ),
    ];
    return () => berhenti.forEach((satu) => satu());
  }, [uid]);

  if (gagal) {
    return (
      <p role="alert" className="p-6">
        Datamu gagal dimuat. Tutup aplikasi, lalu buka lagi. Kalau tetap gagal, keluar dan masuk lagi saat ada internet.
      </p>
    );
  }
  if (!matkul || !tugas || !kotakMasuk) {
    return <p className="p-6 opacity-100 transition-opacity delay-300 starting:opacity-0">Memuat datamu…</p>;
  }
  return <KonteksData value={{ uid, matkul, tugas, kotakMasuk }}>{children}</KonteksData>;
}
