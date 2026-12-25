import { useId } from 'react';

type Isi = { judul: string; keterangan: string; nyala: boolean; ubah: (nyala: boolean) => void };

/** Sakelar sebaris penuh. Letak bulatan, isinya, dan tulisannya ikut berubah, jadi tidak bergantung pada warna. */
export function Sakelar({ judul, keterangan, nyala, ubah }: Isi) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={nyala}
      aria-labelledby={id}
      aria-describedby={`${id}-ket`}
      onClick={() => ubah(!nyala)}
      className="flex min-h-11 w-full items-center gap-4 py-3 text-left"
    >
      <span className="min-w-0 flex-1">
        <span id={id} className="block font-semibold">
          {judul}
        </span>
        <span id={`${id}-ket`} className="mt-0.5 block text-kecil text-redup">
          {keterangan}
        </span>
      </span>
      <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-0.5">
        <span
          className={`block h-7 w-12 rounded-full border-2 border-tinta transition-colors ${nyala ? 'bg-tinta' : 'bg-kertas'}`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`size-6 transition-[translate] ${nyala ? 'translate-x-5 fill-kertas' : 'fill-none'}`}
          >
            <circle cx="12" cy="12" r="8" className="stroke-tinta stroke-2" />
            {nyala && (
              <path
                d="M8.5 12.2l2.5 2.5 4.5-5"
                className="fill-none stroke-tinta stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
              />
            )}
          </svg>
        </span>
        <span className="text-[0.8125rem]/tight font-medium">{nyala ? 'Nyala' : 'Mati'}</span>
      </span>
    </button>
  );
}
