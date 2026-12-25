import { signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { version } from '../../../package.json';
import { auth } from '../../data/firebase';
import { useData } from '../../data/PenyediaData';
import { kembali } from '../../halaman';
import { bisaNotifikasi, kirimUji, mintaIzin, statusIzin, terapkanRencana, type StatusIzin } from '../../perangkat/notifikasi';
import { Dialog } from '../../ui/Dialog';
import { Bagian, Halaman } from '../../ui/Halaman';
import { useKabar } from '../../ui/Kabar';
import { Tombol } from '../../ui/Tombol';
import { usePengaturanPengingat } from '../pengingat/pengaturan';
import { PengaturanPengingat } from './PengaturanPengingat';

/** Pengingat di HP ini ikut dibatalkan, karena tugasnya milik akun yang keluar. */
async function keluar() {
  await terapkanRencana([]).catch(() => {});
  await signOut(auth);
}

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
        <Tombol ikon="keluar" onClick={() => (tertahan > 0 ? setBertanya(true) : keluar())}>
          Keluar
        </Tombol>
      </Bagian>
      {bisaNotifikasi && <PengingatDiHp />}
      <p className="text-kecil text-redup">CariDut versi {version}</p>
      {bertanya && <TanyaKeluar tertahan={tertahan} tutup={() => setBertanya(false)} />}
    </Halaman>
  );
}

function PengingatDiHp() {
  const kabari = useKabar();
  const [pengaturan, ubah] = usePengaturanPengingat();
  const [izin, setIzin] = useState<StatusIzin>();

  // Izinnya bisa diubah di pengaturan Android selama aplikasi ini terbuka.
  useEffect(() => {
    const periksa = () => void statusIzin().then(setIzin);
    periksa();
    document.addEventListener('visibilitychange', periksa);
    return () => document.removeEventListener('visibilitychange', periksa);
  }, []);

  if (!izin) return null;
  return (
    <PengaturanPengingat
      pengaturan={pengaturan}
      ubah={ubah}
      izin={izin}
      mintaIzin={() => void mintaIzin().then(setIzin)}
      kirimUji={async () => {
        const terkirim = await kirimUji().catch(() => false);
        kabari({
          teks: terkirim
            ? 'Terjadwal. Yang pertama muncul 5 menit lagi, tutup saja aplikasinya.'
            : 'Pengingat uji gagal dijadwalkan. Periksa izin notifikasinya.',
        });
      }}
    />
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
        <Tombol ragam="utama" onClick={keluar}>
          {tertahan > 0 ? 'Tetap keluar' : 'Keluar'}
        </Tombol>
        <Tombol onClick={tutup}>Batal</Tombol>
      </div>
    </Dialog>
  );
}
