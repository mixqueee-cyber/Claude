import { useEffect, useState } from 'react';
import { namaLink } from '../../data/namaLink';
import { alamatRapi } from './teksLink';

const TOMBOL =
  'min-h-11 flex-1 rounded-sedang px-4 font-semibold transition-colors focus-visible:outline-nangka sm:flex-none';

/**
 * Tawaran untuk link yang baru disalin di aplikasi lain. Letakkan tepat sebelum halaman: bilah ini mendorong
 * halaman ke bawah, jadi tidak menutupi judulnya, dan tetap terlihat di atas saat halamannya digulir.
 */
export function TawaranSimpan({ url, simpan, tolak }: { url: string; simpan: () => void; tolak: () => void }) {
  const nama = namaLink(url);
  const alamat = alamatRapi(url);

  // Pembaca layar hanya membacakan perubahan di dalam wadah `status` yang sudah ada, jadi isinya menyusul.
  const [diumumkan, setDiumumkan] = useState(false);
  useEffect(() => {
    const pewaktu = setTimeout(() => setDiumumkan(true), 100);
    return () => clearTimeout(pewaktu);
  }, []);

  return (
    <section
      aria-label="Link yang baru disalin"
      className="sticky top-0 z-10 -mb-[calc(0.5rem+env(safe-area-inset-top))] bg-(--pita) px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-2 transition-colors duration-200 md:-mb-2 md:ml-52 md:px-8"
    >
      <div className="flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 rounded-sedang bg-tinta py-2.5 pr-2.5 pl-4 text-kertas transition-opacity duration-200 starting:opacity-0">
        <div className="min-w-0 flex-1 basis-60">
          <p role="status" className="min-h-[1.4em] font-semibold">
            {diumumkan && `Simpan link ini? ${nama}`}
          </p>
          {alamat !== nama && <p className="truncate text-kecil">{alamat}</p>}
        </div>
        <div className="-ml-1.5 flex flex-1 gap-2 sm:ml-0 sm:flex-none">
          <button type="button" onClick={simpan} className={`${TOMBOL} bg-kertas text-tinta hover:bg-kertas/90`}>
            Simpan
          </button>
          <button type="button" onClick={tolak} className={`${TOMBOL} hover:bg-kertas/15`}>
            Jangan
          </button>
        </div>
      </div>
    </section>
  );
}
