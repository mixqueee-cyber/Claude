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
          className={`block h-8 w-14 rounded-full p-1 ${nyala ? 'liat [--w:var(--color-pandan)] [--wp:var(--pekat-pandan)]' : 'lubang'}`}
        >
          <span
            className={`tombol m-0! grid size-6 place-items-center rounded-full [--dalam:2px] transition-[translate]! duration-200! ${nyala ? 'translate-x-6' : ''}`}
          >
            {nyala && (
              <svg viewBox="0 0 24 24" className="size-4.5 fill-none stroke-tinta stroke-3 [stroke-linecap:round] [stroke-linejoin:round]">
                <path d="M6 12.5l4 4 8-9" />
              </svg>
            )}
          </span>
        </span>
        <span className="text-[0.8125rem]/tight font-medium">{nyala ? 'Nyala' : 'Mati'}</span>
      </span>
    </button>
  );
}
