import { useEffect } from 'react';
import { useHalaman } from './halaman';
import { Navigasi } from './ui/Navigasi';

export function App() {
  const halaman = useHalaman();

  useEffect(() => {
    document.title = `${halaman.judul} · Kuliahku`;
  }, [halaman]);

  return (
    <>
      <Navigasi aktif={halaman} />
      <main className="mx-auto max-w-3xl px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28 md:ml-56 md:px-8 md:pb-12">
        <h1 className="text-2xl font-semibold">{halaman.judul}</h1>
        <p className="mt-4 text-redup">Bagian ini belum dibuat.</p>
      </main>
    </>
  );
}
