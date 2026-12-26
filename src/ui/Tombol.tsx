import type { ComponentProps, ReactNode } from 'react';
import { Ikon, type NamaIkon } from './Ikon';

const RAGAM = {
  /** Aksi utama. Paling banyak satu di setiap layar. */
  utama: 'tombol utama text-kertas',
  biasa: 'tombol text-tinta',
  teks: 'underline decoration-garis decoration-2 underline-offset-4 transition-colors hover:decoration-tinta',
  bahaya: 'tombol bahaya text-kertas',
} as const;

const DASAR =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sedang px-4 text-center font-semibold disabled:cursor-default';

type Umum = { ragam?: keyof typeof RAGAM; ikon?: NamaIkon; children: ReactNode };

export function Tombol({ ragam = 'biasa', ikon, children, className = '', ...sisa }: Umum & ComponentProps<'button'>) {
  return (
    <button type="button" className={`${DASAR} ${RAGAM[ragam]} ${className}`} {...sisa}>
      {ikon && <Ikon nama={ikon} className="-ml-1 size-5" />}
      {children}
    </button>
  );
}

export function TautanTombol({ ragam = 'biasa', ikon, children, className = '', ...sisa }: Umum & ComponentProps<'a'>) {
  return (
    <a className={`${DASAR} ${RAGAM[ragam]} ${className}`} {...sisa}>
      {ikon && <Ikon nama={ikon} className="-ml-1 size-5" />}
      {children}
    </a>
  );
}

const KOTAK = 'grid size-11 shrink-0 place-items-center rounded-sedang transition-[background-color,scale] hover:bg-current/12 active:scale-88';

type TanpaTeks = { ikon: NamaIkon; nama: string };

/** Tombol yang hanya berisi ikon. `nama` dibacakan pembaca layar dan muncul saat kursor di atasnya. */
export function TombolIkon({ ikon, nama, className = '', ...sisa }: TanpaTeks & ComponentProps<'button'>) {
  return (
    <button type="button" aria-label={nama} title={nama} className={`${KOTAK} ${className}`} {...sisa}>
      <Ikon nama={ikon} />
    </button>
  );
}

export function TautanIkon({ ikon, nama, className = '', ...sisa }: TanpaTeks & ComponentProps<'a'>) {
  return (
    <a aria-label={nama} title={nama} className={`${KOTAK} ${className}`} {...sisa}>
      <Ikon nama={ikon} />
    </a>
  );
}
