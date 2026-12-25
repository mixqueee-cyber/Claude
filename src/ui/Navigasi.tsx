import { HALAMAN, type Halaman } from '../halaman';

const IKON: Record<Halaman['id'], string> = {
  'hari-ini': 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  tugas: 'M4 6l2 2 3-3M4 13l2 2 3-3M12 7h8M12 14h8M4 20h16',
  matkul: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6',
  'kotak-masuk': 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5',
};

export function Navigasi({ aktif }: { aktif: Halaman }) {
  return (
    <nav
      aria-label="Utama"
      className="fixed inset-x-0 bottom-0 border-t border-garis bg-permukaan pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r md:px-3 md:py-5"
    >
      <p className="hidden px-3 pb-5 text-lg font-semibold md:block">Kuliahku</p>
      <ul className="grid grid-cols-4 md:grid-cols-1 md:gap-1">
        {HALAMAN.map((halaman) => {
          const dipilih = halaman.id === aktif.id;
          return (
            <li key={halaman.id}>
              <a
                href={`#/${halaman.id}`}
                aria-current={dipilih ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-md md:px-3 md:text-base ${
                  dipilih ? 'font-semibold text-aksen md:bg-latar' : 'text-redup hover:text-teks'
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-6 shrink-0 fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]"
                >
                  <path d={IKON[halaman.id]} />
                </svg>
                {halaman.judul}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
