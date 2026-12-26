import { Tombol } from '../../ui/Tombol';
import { keluar } from './keluar';

/** Pengganti seluruh aplikasi saat datanya tidak bisa dibuka. Navigasi tidak ada di sini, jadi jalan keluarnya harus ada. */
export function DataGagal({ ditolak }: { ditolak: boolean }) {
  return (
    <main className="mx-auto max-w-lg px-4 pt-[calc(4.5rem+env(safe-area-inset-top))] pb-10">
      <h1 className="mb-3 text-judul leading-tight font-extrabold">Datamu belum bisa dibuka</h1>
      <div role="alert" className="mb-5">
        {ditolak ? (
          <p>
            Kamu berhasil masuk, tetapi Firebase menolak membuka datanya. Biasanya karena aturan aksesnya belum dipasang.
            Buka Firebase, pilih <strong>Firestore Database → Rules</strong>, isi dengan aturan dari file{' '}
            <strong>firestore.rules</strong>, klik <strong>Publish</strong>, lalu coba lagi.
          </p>
        ) : (
          <p>Coba lagi dulu. Kalau tetap gagal, keluar lalu masuk lagi saat ada internet.</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Tombol ragam="utama" onClick={() => window.location.reload()}>
          Coba lagi
        </Tombol>
        <Tombol ikon="keluar" onClick={keluar}>
          Keluar
        </Tombol>
      </div>
    </main>
  );
}
