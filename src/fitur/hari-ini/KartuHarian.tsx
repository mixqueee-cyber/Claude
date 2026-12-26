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
      <div className="muncul mb-7 flex items-center gap-4 liat rounded-besar p-4 pb-5 lg:col-span-2 [--w:var(--color-telang)] [--wp:var(--pekat-telang)]">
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
      className="muncul liat group mt-3 mb-8 flex items-center gap-4 rounded-besar pt-3 pr-5 pb-4 pl-4 transition-[translate] hover:-translate-y-1 active:translate-y-0.5 lg:col-span-2 [--w:var(--color-telang)] [--wp:var(--pekat-telang)]"
    >
      <PotretMakhluk makhluk={aktif} harian={harian} className="-mt-9 -mb-1 w-28 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold group-hover:underline">{namaMakhluk(aktif)}</span>
        <span className="block text-kecil">{siapMenetas ? 'Siap menetas!' : aktif.menetas ? `Level ${level}` : 'Masih di dalam telur'}</span>
        {semua > 0 && (
          <>
            <span aria-hidden="true" className="mt-2 flex max-w-xs gap-1">
              {Array.from({ length: semua }, (_, nomor) => (
                <span key={nomor} className={`h-2.5 flex-1 rounded-full transition-colors ${nomor < selesai ? 'bg-tinta' : 'bg-kertas/80 shadow-[inset_0_1px_2px_rgb(34_38_80/0.25)]'}`} />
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
