import { hariHarian, kemajuanHari, makhlukAktif, tumbuh } from '../../data/harian';
import { useData } from '../../data/PenyediaData';
import { PotretMakhluk } from '../../ui/makhluk/Makhluk';
import { TautanTombol } from '../../ui/Tombol';
import { namaMakhluk } from '../harian/Panggung';

/** Makhluk dan kemajuan kebiasaan hari ini, sekaligus jalan pintas ke halaman Harian. */
export function KartuHarian({ sekarang }: { sekarang: Date }) {
  const { rutinitas, harian, makhluk } = useData();
  const aktif = makhlukAktif(makhluk);

  if (!aktif) {
    return (
      <div className="muncul mb-7 flex items-center gap-4 rounded-besar bg-telang/55 p-4 lg:col-span-2">
        <p className="min-w-0 flex-1">
          <strong className="block font-bold">Ada telur misterius menunggumu</strong>
          Rawat dengan kebiasaan harian, lihat makhluk aneh apa yang menetas.
        </p>
        <TautanTombol ragam="utama" href="#/harian">
          Pilih telur
        </TautanTombol>
      </div>
    );
  }

  const { selesai, semua } = kemajuanHari(rutinitas, harian, hariHarian(sekarang));
  const { level, siapMenetas } = tumbuh(aktif, harian);
  return (
    <a
      href="#/harian"
      className="muncul group mb-7 flex items-center gap-4 rounded-besar bg-telang/55 py-3 pr-4 pl-3 transition-colors hover:bg-telang lg:col-span-2"
    >
      <PotretMakhluk makhluk={aktif} harian={harian} className="w-22 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold group-hover:underline">{namaMakhluk(aktif)}</span>
        <span className="block text-kecil">{siapMenetas ? 'Siap menetas!' : aktif.menetas ? `Level ${level}` : 'Masih di dalam telur'}</span>
        {semua > 0 && (
          <>
            <span aria-hidden="true" className="mt-2 flex max-w-xs gap-1">
              {Array.from({ length: semua }, (_, nomor) => (
                <span key={nomor} className={`h-2 flex-1 rounded-full transition-colors ${nomor < selesai ? 'bg-tinta' : 'bg-kertas'}`} />
              ))}
            </span>
            <span className="mt-1 block text-kecil">
              {selesai === semua ? 'Semua kebiasaan beres' : `${selesai} dari ${semua} kebiasaan beres`}
            </span>
          </>
        )}
      </span>
    </a>
  );
}
