import { signOut } from 'firebase/auth';
import { useState } from 'react';
import { version } from '../../../package.json';
import { auth } from '../../data/firebase';
import { useData } from '../../data/PenyediaData';
import { kembali } from '../../halaman';
import { Dialog } from '../../ui/Dialog';
import { Bagian, Halaman } from '../../ui/Halaman';
import { Tombol } from '../../ui/Tombol';

export function Pengaturan() {
  const { matkul, tugas, kotakMasuk } = useData();
  const tertahan = [...matkul, ...tugas, ...kotakMasuk].filter(({ belumTerkirim }) => belumTerkirim).length;
  const [bertanya, setBertanya] = useState(false);

  return (
    <Halaman judul="Pengaturan" kembali={{ nama: 'Kembali', ke: () => kembali('#/hari-ini') }} aksi={<></>}>
      <Bagian judul="Akun">
        <p className="mb-3">
          Masuk sebagai <strong className="font-semibold">{auth.currentUser?.email}</strong>
        </p>
        <Tombol ikon="keluar" onClick={() => (tertahan > 0 ? setBertanya(true) : signOut(auth))}>
          Keluar
        </Tombol>
      </Bagian>
      <p className="text-kecil text-redup">CariDut versi {version}</p>
      {bertanya && <TanyaKeluar tertahan={tertahan} tutup={() => setBertanya(false)} />}
    </Halaman>
  );
}

function TanyaKeluar({ tertahan, tutup }: { tertahan: number; tutup: () => void }) {
  return (
    <Dialog judul="Keluar sekarang?" tutup={tutup}>
      {tertahan > 0 ? (
        <p>
          <strong className="font-semibold">{tertahan} perubahan belum terkirim</strong> karena menunggu internet. Semuanya
          tetap tersimpan di perangkat ini, lalu terkirim saat kamu masuk lagi di sini dengan akun yang sama. Untuk masuk
          lagi kamu butuh internet.
        </p>
      ) : (
        <p>Semua perubahan sudah terkirim.</p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Tombol ragam="utama" onClick={() => signOut(auth)}>
          {tertahan > 0 ? 'Tetap keluar' : 'Keluar'}
        </Tombol>
        <Tombol onClick={tutup}>Batal</Tombol>
      </div>
    </Dialog>
  );
}
