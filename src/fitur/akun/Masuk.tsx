import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState, type SubmitEvent } from 'react';
import { auth } from '../../data/firebase';
import { pesanGalatMasuk } from './pesanGalat';

const KOLOM = 'mt-1 block min-h-11 w-full rounded-md border border-redup bg-permukaan px-3';

export function Masuk() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [galat, setGalat] = useState('');
  const [memproses, setMemproses] = useState(false);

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
    <main className="mx-auto max-w-sm px-4 pt-[calc(4rem+env(safe-area-inset-top))] pb-12">
      <h1 className="text-2xl font-semibold">Masuk ke Kuliahku</h1>
      <form onSubmit={kirim} className="mt-6 space-y-4">
        <label className="block">
          Email
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={KOLOM}
          />
        </label>
        <label className="block">
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={KOLOM}
          />
        </label>
        {galat && (
          <p role="alert" className="text-bahaya">
            {galat}
          </p>
        )}
        <button
          type="submit"
          disabled={memproses}
          className="min-h-11 w-full rounded-md bg-aksen px-4 font-semibold text-white disabled:opacity-60"
        >
          {memproses ? 'Memeriksa…' : 'Masuk'}
        </button>
      </form>
    </main>
  );
}
