import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useData } from '../data/PenyediaData';
import { HALAMAN, type IdHalaman } from '../halaman';
import { Ikon } from './Ikon';

/** Menu berbentuk tab map. Di HP menggantung di bawah, di laptop menempel di sisi lembaran. */
export function Navigasi({ aktif }: { aktif: IdHalaman }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const menu = ref.current!;
    const pengukur = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--tinggi-menu', `${menu.offsetHeight}px`),
    );
    pengukur.observe(menu);
    return () => pengukur.disconnect();
  }, []);

  return (
    <nav
      ref={ref}
      aria-label="Utama"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-garis bg-kertas px-2 pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:flex md:w-52 md:flex-col md:border-0 md:bg-transparent md:pt-7 md:pr-0 md:pl-4"
    >
      <p className="hidden pb-6 pl-3 text-[1.625rem]/none font-extrabold font-stretch-[118%] md:block">CariDut</p>
      <ul className="grid grid-cols-5 pb-2 md:grid-cols-1 md:gap-1 md:pb-0">
        {HALAMAN.map(({ id, judul }) => {
          const dipilih = id === aktif;
          return (
            <li key={id}>
              <a
                href={`#/${id}`}
                aria-current={dipilih ? 'page' : undefined}
                className={`-mt-px flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-b-besar text-[0.8125rem]/tight whitespace-nowrap font-stretch-[84%] transition-colors active:scale-95 md:mt-0 md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-l-besar md:rounded-r-none md:px-3 md:text-isi md:font-stretch-[100%] ${
                  dipilih
                    ? 'bg-(--pita) font-bold md:bg-kertas'
                    : 'font-medium text-redup hover:text-tinta md:font-semibold md:text-tinta/80'
                }`}
              >
                <span className={dipilih ? 'pantul' : ''}>
                  <Ikon nama={id} />
                </span>
                {judul}
              </a>
            </li>
          );
        })}
      </ul>
      <StatusSinkron />
    </nav>
  );
}

/** Muncul hanya kalau ada perubahan yang benar-benar tertahan, bukan sekejap di setiap penyimpanan. */
function StatusSinkron() {
  const { matkul, tugas, kotakMasuk } = useData();
  const jumlah = [...matkul, ...tugas, ...kotakMasuk].filter((satu) => satu.belumTerkirim).length;
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    if (jumlah === 0) {
      setTampil(false);
      return;
    }
    const pewaktu = setTimeout(() => setTampil(true), 2000);
    return () => clearTimeout(pewaktu);
  }, [jumlah > 0]);

  return (
    <p
      role="status"
      className="-mt-1 pb-1.5 text-center text-kecil text-redup empty:hidden md:mt-auto md:pr-3 md:pb-6 md:pl-3 md:text-left md:text-tinta"
    >
      {tampil && `${jumlah} perubahan menunggu internet`}
    </p>
  );
}
