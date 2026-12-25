import { signOut } from 'firebase/auth';
import { auth } from '../../data/firebase';
import { kembali } from '../../halaman';
import { Bagian, Halaman } from '../../ui/Halaman';
import { Tombol } from '../../ui/Tombol';

export function Pengaturan() {
  return (
    <Halaman judul="Pengaturan" kembali={{ nama: 'Kembali', ke: () => kembali('#/hari-ini') }} aksi={<></>}>
      <Bagian judul="Akun">
        <p className="mb-3">
          Masuk sebagai <strong className="font-semibold">{auth.currentUser?.email}</strong>
        </p>
        <Tombol ikon="keluar" onClick={() => signOut(auth)}>
          Keluar
        </Tombol>
      </Bagian>
    </Halaman>
  );
}
