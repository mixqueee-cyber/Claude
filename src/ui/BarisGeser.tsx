import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** Baris yang bisa digeser mendatar tanpa ikut menggeser halaman. Pilihan yang aktif selalu dibuat terlihat. */
export function BarisGeser({ aktif, className, children }: { aktif: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  // Bukan scrollIntoView, karena itu juga menggulir halaman ke atas saat kembali dari rincian.
  useLayoutEffect(() => {
    const baris = ref.current!;
    const pilihan = baris.querySelector('[aria-selected=true], [aria-pressed=true]')?.getBoundingClientRect();
    if (!pilihan) return;
    const tepi = baris.getBoundingClientRect();
    const JARAK = 16;
    if (pilihan.left < tepi.left + JARAK) baris.scrollLeft += pilihan.left - tepi.left - JARAK;
    else if (pilihan.right > tepi.right - JARAK) baris.scrollLeft += pilihan.right - tepi.right + JARAK;
  }, [aktif]);

  return (
    <div ref={ref} className={`overflow-x-auto [scrollbar-width:none] ${className}`}>
      {children}
    </div>
  );
}
