import { signOut } from 'firebase/auth';
import { useEffect } from 'react';
import { auth } from './data/firebase';
import { Masuk } from './fitur/akun/Masuk';
import { useAkun } from './fitur/akun/useAkun';
import { KotakMasuk } from './fitur/kotak-masuk/KotakMasuk';
import { useHalaman } from './halaman';
import { Navigasi } from './ui/Navigasi';

export function App() {
  const akun = useAkun();
  if (akun === undefined) return <p className="p-6 text-redup">Memuat…</p>;
  if (akun === null) return <Masuk />;
  return <Utama uid={akun.uid} />;
}

function Utama({ uid }: { uid: string }) {
  const halaman = useHalaman();

  useEffect(() => {
    document.title = `${halaman.judul} · Kuliahku`;
  }, [halaman]);

  return (
    <>
      <Navigasi aktif={halaman} />
      <main className="mx-auto max-w-3xl px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28 md:ml-56 md:px-8 md:pb-12">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">{halaman.judul}</h1>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="min-h-11 rounded-md px-3 text-redup hover:text-teks"
          >
            Keluar
          </button>
        </header>
        {halaman.id === 'kotak-masuk' ? (
          <KotakMasuk uid={uid} />
        ) : (
          <p className="mt-4 text-redup">Bagian ini belum dibuat.</p>
        )}
      </main>
    </>
  );
}
