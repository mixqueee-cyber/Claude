import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTertahan } from '../data/PenyediaData';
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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-lembar from-35% to-transparent px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-(--tinta-pita) *:pointer-events-auto md:inset-y-0 md:right-auto md:flex md:w-52 md:flex-col md:bg-none md:pt-7 md:pr-0 md:pl-4"
    >
      <p className="hidden pb-6 pl-3 text-[1.625rem]/none font-extrabold font-stretch-[118%] md:block">CariDut</p>
      <ul className="grid grid-cols-5 rounded-[26px] bg-kertas px-1.5 py-1.5 shadow-[inset_0_1.5px_0_#fff,0_0_0_1px_rgb(34_38_80/0.05),0_14px_28px_-8px_rgb(34_38_80/0.38)] md:grid-cols-1 md:gap-1 md:rounded-none md:bg-transparent md:p-0 md:shadow-none">
        {HALAMAN.map(({ id, judul }) => {
          const dipilih = id === aktif;
          return (
            <li key={id}>
              <a
                href={`#/${id}`}
                aria-current={dipilih ? 'page' : undefined}
                className={`flex min-h-13 flex-col items-center justify-end gap-0.5 rounded-besar text-[0.8125rem]/tight whitespace-nowrap font-stretch-[84%] transition-[color,background-color,scale] active:scale-94 md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-r-none md:px-3 md:text-isi md:font-stretch-[100%] ${
                  dipilih
                    ? 'font-bold text-tinta md:bg-lembar md:shadow-[0_8px_18px_-10px_rgb(34_38_80/0.5)]'
                    : 'font-medium text-redup md:font-semibold md:text-(--tinta-pita) md:hover:bg-kertas/25'
                }`}
              >
                <span
                  className={
                    dipilih
                      ? 'gelembung-menu liat -mt-7 grid size-12 place-items-center rounded-full [--w:var(--pita)] [--wp:var(--pita-pekat)] md:mt-0 md:size-9'
                      : 'grid size-6 place-items-center md:size-9'
                  }
                >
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
  const jumlah = useTertahan();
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
      className="mt-1.5 text-center text-kecil font-medium text-redup empty:hidden md:mt-auto md:pr-3 md:pb-6 md:pl-3 md:text-left md:text-(--tinta-pita)"
    >
      {tampil && `${jumlah} perubahan menunggu internet`}
    </p>
  );
}
