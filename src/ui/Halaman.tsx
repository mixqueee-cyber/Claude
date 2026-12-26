import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useData } from '../data/PenyediaData';
import type { Warna } from '../data/tipe';
import { useHash } from '../halaman';
import { Pemandangan, suasana, type NamaPemandangan } from './gambar/Pemandangan';
import { Ikon, type NamaIkon } from './Ikon';
import { TautanIkon, TautanTombol } from './Tombol';

type Isi = {
  judul: string;
  /** Satu baris di bawah judul, misalnya tanggal atau nama dosen. */
  keterangan?: ReactNode;
  /** Warna halaman: warna menu, atau warna matkul yang sedang dibuka. Kosong berarti netral. */
  warna?: Warna;
  /** Langit di belakang judul. Kalau kosong, mengikuti `warna`. */
  pemandangan?: NamaPemandangan;
  /** Menampilkan tombol kembali. Dipanggil saat ditekan. */
  kembali?: { nama: string; ke: () => void };
  /** Baris tab map dari `BarisTab`. */
  tab?: ReactNode;
  /** Pengganti tombol Kotak Masuk, cari, dan pengaturan di kanan atas. */
  aksi?: ReactNode;
  /** Aksi utama. Mengambang di HP, di samping judul di laptop. */
  utama?: { teks: string; href: string; ikon?: NamaIkon };
  /** Gambar yang berdiri di tepi lembaran, atau di atas baris tab. Hanya hiasan. */
  gambar?: ReactNode;
  /** Isi pita yang tinggi di bawah judul, misalnya kandang makhluk. */
  panggung?: ReactNode;
  /** Stiker matkul di kanan pita. */
  stiker?: ReactNode;
  /** Isi memakai seluruh lebar laptop, misalnya untuk dua kolom. */
  lebar?: boolean;
  children: ReactNode;
};

/** Kerangka setiap halaman: pita berwarna di atas, tab map, lalu lembaran putih berisi konten. */
export function Halaman({ judul, keterangan, warna, pemandangan, kembali, tab, aksi, utama, gambar, panggung, stiker, lebar, children }: Isi) {
  const refJudul = useRef<HTMLHeadingElement>(null);
  usePosisi(refJudul);

  const latar = pemandangan ?? warna ?? 'netral';
  const { tanah, gelap } = suasana(latar);
  useLayoutEffect(() => {
    const akar = document.documentElement;
    akar.style.setProperty('--pita', warna ? `var(--color-${warna})` : 'var(--color-abu)');
    akar.style.setProperty('--pita-pekat', warna ? `var(--pekat-${warna})` : 'var(--pekat-abu)');
    akar.style.setProperty('--tanah', tanah);
    akar.toggleAttribute('data-gelap', gelap);
  }, [warna, tanah, gelap]);

  useEffect(() => {
    document.title = `${judul} · CariDut`;
  }, [judul]);

  const panjang = judul.length > 15;

  return (
    <div className="flex min-h-dvh flex-col bg-lembar md:bg-(--tanah) md:pl-52">
      <header
        className={`relative isolate flex flex-col px-4 text-(--tinta-pita) pt-[calc(1.25rem+env(safe-area-inset-top))] md:px-8 ${gambar ? TINGGI_BERGAMBAR[tab || kembali ? 'tinggi' : 'polos'] : ''}`}
      >
        <Pemandangan nama={latar} polos={panggung !== undefined} />
        {kembali && (
          <button
            type="button"
            onClick={kembali.ke}
            className="-mt-2 mb-1 -ml-1 inline-flex min-h-11 items-center gap-1 rounded-sedang pr-3 font-semibold hover:underline"
          >
            <Ikon nama="kembali" />
            {kembali.nama}
          </button>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1
              ref={refJudul}
              tabIndex={-1}
              className={`font-extrabold text-balance font-stretch-[118%] ${panjang ? 'text-judul-panjang' : 'text-judul max-sm:text-[min(2.125rem,8.3vw)]'}`}
            >
              {judul}
            </h1>
            {keterangan && <p className={gambar ? 'mt-1 max-w-[calc(100vw-13rem)] md:max-w-none' : 'mt-1'}>{keterangan}</p>}
          </div>
          {/* Di atas gambar, supaya tombolnya selalu bisa ditekan walaupun gambarnya bersinggungan. */}
          <div className="relative z-1 -mt-1 -mr-2 flex shrink-0 items-center md:mr-0 md:gap-1">
            {stiker}
            {aksi ?? (
              <>
                <IkonKotakMasuk />
                <TautanIkon ikon="cari" nama="Cari" href="#/cari" />
                <TautanIkon ikon="pengaturan" nama="Pengaturan" href="#/pengaturan" />
              </>
            )}
            {utama && <TombolUtama {...utama} className="hidden! min-h-11 md:ml-2 md:inline-flex!" />}
          </div>
        </div>
        {panggung}
        {gambar && (
          <div
            className={`gambar-halaman absolute right-3 w-38 md:w-50 ${utama ? 'md:right-74' : 'md:right-46'} ${tab ? 'bottom-11 md:bottom-0' : 'bottom-0'}`}
          >
            {gambar}
          </div>
        )}
        {tab ? <div className="relative mt-auto -ml-1 pt-4 md:-ml-3">{tab}</div> : <div className="h-5" />}
      </header>
      <main
        id="lembaran"
        className={`relative flex-1 bg-lembar px-4 pt-6 shadow-[0_-14px_30px_-18px_rgb(34_38_80/0.45)] md:rounded-tr-none md:px-8 md:pt-7 md:pb-12 ${utama ? 'pb-[calc(var(--tinggi-menu)+6rem)]' : 'pb-[calc(var(--tinggi-menu)+2.5rem)]'} ${
          tab ? 'rounded-tr-lembar md:rounded-tr-none' : 'rounded-t-lembar md:rounded-tr-none'
        }`}
      >
        <div className={lebar ? 'max-w-6xl' : 'max-w-3xl'}>{children}</div>
        {/* Di HP tombolnya mengambang di atas lembaran. Kalau berada di dalam pita, lembaran ini menutupinya. */}
        {utama && (
          <TombolUtama
            {...utama}
            className="fixed! right-4 bottom-[calc(var(--tinggi-menu)+0.75rem)] z-10 min-h-14 rounded-besar! px-5! md:hidden!"
          />
        )}
      </main>
    </div>
  );
}

// Tinggi pita saat ada gambar, supaya kepala Dut tidak menabrak tombol cari dan pengaturan di HP.
const TINGGI_BERGAMBAR = { polos: 'min-h-40 md:min-h-36', tinggi: 'min-h-50 md:min-h-37' } as const;

function TombolUtama({ teks, href, ikon = 'tambah', className }: NonNullable<Isi['utama']> & { className: string }) {
  return (
    <TautanTombol ragam="utama" ikon={ikon} href={href} className={className}>
      {teks}
    </TautanTombol>
  );
}

function IkonKotakMasuk() {
  const jumlah = useData().kotakMasuk.length;
  return (
    <span className="relative">
      <TautanIkon ikon="kotak-masuk" nama={jumlah > 0 ? `Kotak Masuk, ${jumlah} link` : 'Kotak Masuk'} href="#/kotak-masuk" />
      {jumlah > 0 && (
        <span
          aria-hidden="true"
          className="pantul pointer-events-none absolute top-0.5 right-0 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-(--gambar-merah) px-1 text-[0.75rem]/none font-bold text-tinta tabular-nums shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_1px_3px_rgb(34_38_80/0.35)]"
        >
          {jumlah > 99 ? '99+' : jumlah}
        </span>
      )}
    </span>
  );
}

const posisi = new Map<string, number>();
let jalurSebelumnya: string | undefined;

/** Pindah halaman mulai dari atas. Kembali dari rincian ke daftarnya melanjutkan posisi gulir terakhir. */
function usePosisi(refJudul: RefObject<HTMLHeadingElement | null>) {
  // Parameter seperti ?tab= atau ?q= bukan perpindahan halaman, jadi gulir dan fokusnya dibiarkan.
  const jalur = useHash().split('?', 1)[0]!;
  useLayoutEffect(() => {
    const dari = jalurSebelumnya;
    jalurSebelumnya = jalur;
    if (dari !== undefined && dari !== jalur) {
      window.scrollTo(0, dari.startsWith(`${jalur}/`) ? (posisi.get(jalur) ?? 0) : 0);
      refJudul.current?.focus({ preventScroll: true });
    }
    const catat = () => posisi.set(jalur, window.scrollY);
    window.addEventListener('scroll', catat, { passive: true });
    return () => window.removeEventListener('scroll', catat);
  }, [jalur, refJudul]);
}

/** Judul bagian di dalam lembaran. */
type IsiBagian = { judul: string; aksi?: ReactNode; /** Isinya di atas kartu putih. */ kartu?: boolean; children: ReactNode };

export function Bagian({ judul, aksi, kartu, children }: IsiBagian) {
  return (
    <section className="muncul mb-8">
      <div className="mb-1.5 flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-bagian font-bold font-stretch-[108%]">{judul}</h2>
        {aksi}
      </div>
      {kartu ? <div className="kartu px-4 py-3">{children}</div> : children}
    </section>
  );
}

/** Dipakai kalau sebuah daftar kosong. Jelaskan apa yang bisa dilakukan, bukan hanya bahwa isinya kosong. */
export function Kosong({ children, aksi, gambar }: { children: ReactNode; aksi?: ReactNode; gambar?: ReactNode }) {
  return (
    <div className="muncul max-w-md py-6">
      {gambar && <div className="mb-4 w-52 border-b-[3px] border-garis">{gambar}</div>}
      <p className="text-redup">{children}</p>
      {aksi && <div className="mt-4">{aksi}</div>}
    </div>
  );
}

/** Warna matkul untuk kelas `bg-(--w)` dan `liat`. */
export const gayaWarna = (warna: Warna | undefined) =>
  ({
    '--w': warna ? `var(--color-${warna})` : 'var(--color-abu)',
    '--wp': warna ? `var(--pekat-${warna})` : 'var(--pekat-abu)',
  }) as CSSProperties;
