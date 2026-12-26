import type { FirestoreError } from 'firebase/firestore';
import { createContext, use, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import {
  bacaHarian,
  bacaHiasan,
  bacaLinkMasuk,
  bacaMakhluk,
  bacaMatkul,
  bacaRutinitas,
  bacaTugas,
} from './baca';
import { pantau } from './koleksi';
import type { CatatanHarian, HiasanMilik, LinkMasuk, Makhluk, Matkul, Rutinitas, Tugas } from './tipe';

type Kiriman = { belumTerkirim: boolean };

export type Data = {
  uid: string;
  /** Diurutkan menurut nama. */
  matkul: Matkul[];
  tugas: Tugas[];
  /** Terbaru dulu. */
  kotakMasuk: LinkMasuk[];
  /** Termasuk yang diarsipkan, sesuai urutan buatannya. */
  rutinitas: Rutinitas[];
  /** Satu per tanggal, paling lama dulu. */
  harian: (CatatanHarian & Kiriman)[];
  /** Paling lama dulu. */
  makhluk: Makhluk[];
  hiasan: (HiasanMilik & Kiriman)[];
};

const KonteksData = createContext<Data | null>(null);

/** Semua data pengguna, langsung dari perangkat dan ikut berubah saat ada perubahan dari cloud. */
export function useData(): Data {
  const data = use(KonteksData);
  if (!data) throw new Error('useData hanya bisa dipakai di dalam PenyediaData.');
  return data;
}

/** Berapa perubahan yang masih menunggu internet, dari semua jenis data. */
export function useTertahan(): number {
  const { uid: _, ...semua } = useData();
  return Object.values(semua).reduce((jumlah, isi) => jumlah + isi.filter(({ belumTerkirim }) => belumTerkirim).length, 0);
}

type Isi = {
  uid: string;
  /** Yang tampil kalau datanya tidak bisa dibuka. `ditolak` berarti ditolak aturan akses, bukan gangguan sementara. */
  Gagal: ComponentType<{ ditolak: boolean }>;
  children: ReactNode;
};

export function PenyediaData({ uid, Gagal, children }: Isi) {
  const [data, setData] = useState<Partial<Data>>({});
  const [galat, setGalat] = useState<FirestoreError>();

  useEffect(() => {
    const simpan =
      <K extends keyof Data>(kunci: K) =>
      (isi: Data[K]) =>
        setData((lama) => ({ ...lama, [kunci]: isi }));

    const berhenti = [
      pantau(uid, 'matkul', bacaMatkul, (isi) => simpan('matkul')(isi.toSorted((a, b) => a.nama.localeCompare(b.nama, 'id'))), setGalat),
      pantau(uid, 'tugas', bacaTugas, simpan('tugas'), setGalat),
      pantau(
        uid,
        'kotakMasuk',
        bacaLinkMasuk,
        (isi) => simpan('kotakMasuk')(isi.toSorted((a, b) => b.disimpanPada.getTime() - a.disimpanPada.getTime())),
        setGalat,
      ),
      pantau(uid, 'rutinitas', bacaRutinitas, (isi) => simpan('rutinitas')(isi.toSorted((a, b) => a.urutan - b.urutan)), setGalat),
      pantau(uid, 'harian', bacaHarian, (isi) => simpan('harian')(isi.toSorted((a, b) => a.id.localeCompare(b.id))), setGalat),
      pantau(
        uid,
        'makhluk',
        bacaMakhluk,
        (isi) => simpan('makhluk')(isi.toSorted((a, b) => a.didapat.getTime() - b.didapat.getTime())),
        setGalat,
      ),
      pantau(uid, 'hiasan', bacaHiasan, simpan('hiasan'), setGalat),
    ];
    return () => berhenti.forEach((satu) => satu());
  }, [uid]);

  if (galat) return <Gagal ditolak={galat.code === 'permission-denied'} />;

  const { matkul, tugas, kotakMasuk, rutinitas, harian, makhluk, hiasan } = data;
  if (!matkul || !tugas || !kotakMasuk || !rutinitas || !harian || !makhluk || !hiasan) {
    return <p className="p-6 opacity-100 transition-opacity delay-300 starting:opacity-0">Memuat datamu…</p>;
  }
  return (
    <KonteksData value={{ uid, matkul, tugas, kotakMasuk, rutinitas, harian, makhluk, hiasan }}>{children}</KonteksData>
  );
}
