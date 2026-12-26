import { signInWithEmailAndPassword } from 'firebase/auth';
import { useLayoutEffect, useState, type SubmitEvent } from 'react';
import { auth } from '../../data/firebase';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Dut } from '../../ui/gambar/Dut';
import { Tombol } from '../../ui/Tombol';
import { pesanGalatMasuk } from './pesanGalat';

export function Masuk() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [galat, setGalat] = useState('');
  const [memproses, setMemproses] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--pita', 'var(--color-nangka)');
    document.title = 'Masuk · CariDut';
  }, []);

  async function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setGalat('');
    setMemproses(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (sebab) {
      setGalat(pesanGalatMasuk(sebab));
      setMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col pt-[env(safe-area-inset-top)] md:justify-center">
      <div className="flex flex-1 flex-col justify-end px-5 pt-10 pb-34 md:flex-none">
        <h1 className="text-[3.5rem]/none font-extrabold font-stretch-[122%]">CariDut</h1>
        <p className="mt-2 text-besar">Tugas, link, dan jadwal kuliahmu dalam satu map.</p>
      </div>
      <TumpukanMap />
      <section className="relative z-1 bg-kertas px-5 pt-5 pb-[calc(2rem+env(safe-area-inset-bottom))] md:rounded-b-besar">
        <h2 className="absolute bottom-full left-0 flex min-h-11 items-center rounded-t-besar bg-kertas px-5 font-bold">
          Masuk
        </h2>
        <form onSubmit={kirim} className="space-y-4">
          <Kolom label="Email">
            {(atribut) => (
              <input
                {...atribut}
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={ISIAN}
              />
            )}
          </Kolom>
          <Kolom label="Password">
            {(atribut) => (
              <input
                {...atribut}
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={ISIAN}
              />
            )}
          </Kolom>
          {galat && (
            <p role="alert" className="font-medium text-bahaya">
              {galat}
            </p>
          )}
          <Tombol type="submit" ragam="utama" disabled={memproses} className="w-full">
            {memproses ? 'Memeriksa…' : 'Masuk'}
          </Tombol>
        </form>
      </section>
    </main>
  );
}

/** Map-map berwarna di belakang lembar masuk. */
function TumpukanMap() {
  return (
    <div aria-hidden="true" className="relative h-28">
      <svg viewBox="0 0 104 100" className="gambar-halaman absolute bottom-[4.6rem] left-[7%] w-40 overflow-visible">
        <g className="[&_*]:[transform-box:view-box]">
          <Dut kanan="lambai" kiri="turun" mulut="tawa" belakang="var(--color-ubi)" kaki="tanpa" />
        </g>
      </svg>
      {[
        { warna: 'bg-langit', atas: 'top-0', kiri: 'left-[66%]' },
        { warna: 'bg-pandan', atas: 'top-6', kiri: 'left-[42%]' },
        { warna: 'bg-jambu', atas: 'top-12', kiri: 'left-[18%]' },
      ].map(({ warna, atas, kiri }) => (
        <div key={warna} className={`map-muncul absolute inset-x-0 bottom-0 ${atas}`}>
          <span className={`absolute top-0 h-8 w-24 rounded-t-besar ${kiri} ${warna}`} />
          <span className={`absolute inset-x-0 top-7 bottom-0 rounded-t-besar ${warna}`} />
        </div>
      ))}
    </div>
  );
}
