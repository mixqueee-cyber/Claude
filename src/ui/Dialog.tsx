import { useEffect, useId, useRef, type ReactNode } from 'react';
import { TombolIkon } from './Tombol';

/** Lembar kecil di atas halaman: dari bawah di HP, di tengah di laptop. Tampil selama komponennya ada. */
export function Dialog({ judul, tutup, children }: { judul: string; tutup: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const mulaiDiLuar = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={tutup}
      // Menyeret pilihan teks dari isian sampai ke luar dialog bukan berarti ingin menutupnya.
      onPointerDown={(event) => (mulaiDiLuar.current = event.target === event.currentTarget)}
      onClick={(event) => {
        if (mulaiDiLuar.current && event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-besar bg-kertas text-tinta transition-[opacity,translate] duration-200 backdrop:bg-tinta/50 starting:open:translate-y-6 starting:open:opacity-0 md:m-auto md:max-w-md md:rounded-besar"
    >
      <div className="px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:px-6 md:pt-4 md:pb-6">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 id={id} className="text-besar font-extrabold font-stretch-[112%]">
            {judul}
          </h2>
          <TombolIkon ikon="tutup" nama="Tutup" className="-mr-2" onClick={() => ref.current?.close()} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
