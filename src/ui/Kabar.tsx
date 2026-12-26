import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Rayakan } from './gambar/Rayakan';
import { TombolIkon } from './Tombol';

export type Kabar = {
  teks: string;
  aksi?: { label: string; lakukan: () => void };
  /** Dut ikut senang, untuk tugas yang selesai. */
  rayakan?: boolean;
};

const KonteksKabar = createContext<(kabar: Kabar) => void>(() => {});

/** Memberi tahu hasil sebuah aksi, misalnya "Makalah dihapus" dengan tombol Urungkan. */
export const useKabar = () => use(KonteksKabar);

/** Menjalankan perubahan data. Tampilan tidak menunggu, dan penolakan dari cloud selalu diberitahukan. */
export function useTulis(): (perubahan: Promise<void>) => void {
  const kabari = useKabar();
  return useCallback(
    (perubahan) => {
      perubahan.catch(() => kabari({ teks: 'Perubahan terakhir ditolak dan tidak tersimpan. Coba lagi.' }));
    },
    [kabari],
  );
}

export function PenyediaKabar({ children }: { children: ReactNode }) {
  const [kabar, setKabar] = useState<Kabar & { nomor: number }>();
  const kabari = useCallback((baru: Kabar) => setKabar((lama) => ({ ...baru, nomor: (lama?.nomor ?? 0) + 1 })), []);

  useEffect(() => {
    if (!kabar) return;
    const pewaktu = setTimeout(() => setKabar(undefined), 7000);
    return () => clearTimeout(pewaktu);
  }, [kabar]);

  return (
    <KonteksKabar value={kabari}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--tinggi-menu)+4.75rem)] z-20 md:right-8 md:bottom-8 md:left-auto md:w-96"
      >
        {kabar && (
          <div
            key={kabar.nomor}
            className="pointer-events-auto relative flex flex-wrap items-center justify-end gap-x-2 rounded-sedang bg-tinta py-1 pr-1 pl-4 text-kertas transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0"
          >
            {kabar.rayakan && <Rayakan />}
            <p className="min-w-0 flex-1 basis-[9em] py-2"><span className="line-clamp-3">{kabar.teks}</span></p>
            {kabar.aksi && (
              <button
                type="button"
                className="min-h-11 rounded-sedang px-3 font-bold text-nangka focus-visible:outline-nangka"
                onClick={() => {
                  kabar.aksi?.lakukan();
                  setKabar(undefined);
                }}
              >
                {kabar.aksi.label}
              </button>
            )}
            <TombolIkon
              ikon="tutup"
              nama="Tutup pemberitahuan"
              className="focus-visible:outline-nangka"
              onClick={() => setKabar(undefined)}
            />
          </div>
        )}
      </div>
    </KonteksKabar>
  );
}
