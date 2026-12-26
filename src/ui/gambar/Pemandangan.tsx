import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Warna } from '../../data/tipe';

export type NamaPemandangan =
  | 'pagi' | 'siang' | 'sore' | 'malam'
  | 'jadwal' | 'tugas' | 'matkul' | 'kotak-masuk' | 'netral'
  | Warna;

type Palet = {
  /** Atas, tengah, dan kaki langit. */
  langit: [string, string, string];
  /** Bukit jauh, tengah, dan dekat. Yang dekat menyambung ke sisi menu di laptop. */
  bukit: [string, string, string];
  gelap?: true;
};

const PALET: Partial<Record<NamaPemandangan, Palet>> = {
  pagi: { langit: ['#9fdcff', '#ffe9c8', '#ffcdb8'], bukit: ['#c8ecc0', '#a2dfa6', '#84d2a0'] },
  siang: { langit: ['#73c9ff', '#b9e6ff', '#fff3cb'], bukit: ['#c5edab', '#9bdd92', '#7fd190'] },
  sore: { langit: ['#ff9fb6', '#ffbd93', '#ffe29c'], bukit: ['#f0a6a6', '#e895a8', '#e0a0b8'] },
  malam: { langit: ['#161b48', '#2f387e', '#6560b2'], bukit: ['#4a55a2', '#37428b', '#29326f'], gelap: true },
  jadwal: { langit: ['#bda2ff', '#dfc9ff', '#ffe2ee'], bukit: ['#dcbcf7', '#cda6f1', '#c59bee'] },
  tugas: { langit: ['#ff9bb8', '#ffc3cd', '#ffecd4'], bukit: ['#ffc9b9', '#ffb0b8', '#ffa3b6'] },
  matkul: { langit: ['#74dcc0', '#b3f0d4', '#fdf6c4'], bukit: ['#a9e8b6', '#8bdcab', '#79d3a5'] },
  'kotak-masuk': { langit: ['#6cc2ff', '#aee0ff', '#f2faff'], bukit: ['#ffffff', '#e8f5ff', '#c8e7ff'] },
  netral: { langit: ['#c3cdf0', '#dfe5f8', '#f6f7fe'], bukit: ['#ccd5f1', '#bac6ea', '#b7c3e9'] },
};

const paletDari = (nama: NamaPemandangan): Palet =>
  PALET[nama] ?? {
    // Halaman tugas dan matkul memakai warna matkulnya.
    langit: [`var(--pekat-${nama})`, `var(--color-${nama})`, `color-mix(in oklab, var(--color-${nama}), white 60%)`],
    bukit: [
      `color-mix(in oklab, var(--color-${nama}), white 25%)`,
      `var(--color-${nama})`,
      `color-mix(in oklab, var(--color-${nama}), var(--pekat-${nama}) 60%)`,
    ],
  };

/** Langit Hari Ini dan Harian mengikuti jam di perangkat. */
export function langitSekarang(sekarang: Date): 'pagi' | 'siang' | 'sore' | 'malam' {
  const jam = sekarang.getHours() + sekarang.getMinutes() / 60;
  if (jam < 4.5 || jam >= 18.25) return 'malam';
  if (jam < 10) return 'pagi';
  return jam < 15.75 ? 'siang' : 'sore';
}

/** Dipasang di elemen paling luar halaman: warna tanah, dan apakah tulisan di pita harus putih. */
export const suasana = (nama: NamaPemandangan) => {
  const { bukit, gelap } = paletDari(nama);
  return { tanah: bukit[2], gelap: gelap === true };
};

const Awan = ({ x, y, s = 1, balik = false, tembus = 0.9 }: { x: number; y: number; s?: number; balik?: boolean; tembus?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={tembus}>
    <path className={`hanyut ${balik ? 'balik' : ''}`} fill="var(--isi-kertas)" d="M12 34a14 14 0 0 1 1-28 20 20 0 0 1 37-2 15 15 0 0 1 21 8 11.5 11.5 0 0 1-2 22z" />
  </g>
);
const Pohon = ({ x, y, s = 1, warna = 'hijau' }: { x: number; y: number; s?: number; warna?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill="#a8745f" d="M-2.5-12h5V4h-5z" />
    <circle fill={`var(--isi-${warna})`} cy="-22" r="14" />
    <circle fill={`var(--isi-${warna})`} cx="-8" cy="-14" r="8" />
  </g>
);
const Pensil = ({ x, y, s = 1, putar = 0 }: { x: number; y: number; s?: number; putar?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${s})`}>
    <path fill="var(--isi-kuning)" d="M-7-52H7V6H-7z" />
    <path fill="var(--gambar-oranye)" d="M2-52h5V6H2z" opacity=".7" />
    <path fill="#ffe7cd" d="M-7-52L0-68l7 16z" />
    <path fill="#222650" d="M-2.7-62L0-68l2.7 6z" />
  </g>
);
const Buku = ({ x, y, w = 14, h = 46, warna, putar = 0 }: { x: number; y: number; w?: number; h?: number; warna: string; putar?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${putar})`}>
    <rect fill={`var(--isi-${warna})`} x={-w / 2} y={-h} width={w} height={h + 8} rx="3" />
    <path stroke="#fff" strokeOpacity=".75" strokeWidth="2.5" d={`M${-w / 2 + 3} ${-h + 9}h${w - 6}M${-w / 2 + 3} ${-h + 14}h${w - 6}`} />
  </g>
);
const JamKecil = ({ x, y, r = 15, warna = 'merah' }: { x: number; y: number; r?: number; warna?: string }) => (
  <g className="mengapung">
    <circle fill={`var(--isi-${warna})`} cx={x} cy={y} r={r} />
    <circle fill="var(--isi-kertas)" cx={x} cy={y} r={r * 0.74} />
    <path stroke="#222650" strokeWidth={r * 0.15} strokeLinecap="round" fill="none" d={`M${x} ${y - r * 0.45}V${y}l${r * 0.32} ${r * 0.2}`} />
  </g>
);
const Amplop = ({ x, y, putar, s = 1 }: { x: number; y: number; putar: number; s?: number }) => (
  <g className="mengapung">
    <g transform={`translate(${x} ${y}) rotate(${putar}) scale(${s})`}>
      <rect fill="var(--isi-kertas)" x="-17" y="-11" width="34" height="23" rx="3.5" />
      <path fill="none" stroke="var(--gambar-merah)" strokeWidth="2.4" strokeLinejoin="round" d="M-15-9L0 3l15-12" />
    </g>
  </g>
);
const BINTANG = [[232, 30, 1.6], [262, 84, 1.1], [318, 22, 1.2], [352, 58, 1.7], [388, 26, 1], [446, 88, 1.3], [505, 100, 1], [548, 82, 1.6], [120, 40, 1.4], [60, 84, 1.1], [170, 96, 1.2], [650, 36, 1.6], [700, 78, 1.1], [752, 28, 1.3], [602, 58, 1]] as const;

type Hiasan = { /** Matahari atau bulan. Hanya satu, jadi tidak ikut dicerminkan. */ surya?: ReactNode; jauh?: ReactNode; dekat?: ReactNode };

// Di HP yang terlihat hanya x 205 sampai 595. Judul ada di kiri, jadi tidak ada benda di belakangnya.
const HIASAN: Partial<Record<NamaPemandangan, Hiasan>> = {
  pagi: {
    surya: <circle fill="var(--isi-kuning)" cx="446" cy="150" r="36" />,
    jauh: <><Awan x={640} y={26} s={0.9} balik /></>,
    dekat: <><Pohon x={352} y={172} s={0.9} /><Pohon x={378} y={178} s={0.6} /><Pohon x={690} y={172} s={1.1} /></>,
  },
  siang: {
    surya: <><circle fill="var(--isi-kuning)" cx="462" cy="112" r="23" /><Awan x={462} y={104} s={0.6} /></>,
    jauh: <><Awan x={640} y={24} s={1.05} /></>,
    dekat: <><Pohon x={340} y={174} /><Pohon x={368} y={180} s={0.62} /><Pohon x={700} y={172} /></>,
  },
  sore: {
    surya: <circle fill="var(--isi-kuning)" cx="440" cy="146" r="42" />,
    jauh: <><Awan x={420} y={84} s={0.6} tembus={0.65} /><Awan x={650} y={30} s={0.9} tembus={0.7} /></>,
    dekat: <><Pohon x={328} y={176} warna="oranye" /><Pohon x={354} y={181} s={0.6} warna="merah" /><Pohon x={700} y={172} warna="oranye" /></>,
  },
  malam: {
    surya: <path fill="var(--isi-kuning)" d="M462 88a25 25 0 1 0 23 34 22 22 0 0 1-23-34z" />,
    jauh: (
      <>
        {BINTANG.map(([x, y, r], i) => <circle key={x} className="kelip" style={{ animationDelay: `${(i * 0.37) % 3}s` }} fill="#fff" cx={x} cy={y} r={r} />)}
        <Awan x={620} y={48} s={0.8} tembus={0.18} />
      </>
    ),
    dekat: <><Pohon x={336} y={175} warna="biru" /><Pohon x={362} y={181} s={0.6} warna="ungu" /><Pohon x={700} y={172} warna="biru" /></>,
  },
  jadwal: {
    jauh: <><JamKecil x={436} y={104} r={12} warna="kuning" /><JamKecil x={660} y={52} r={20} /><Awan x={720} y={80} s={0.7} tembus={0.7} balik /></>,
  },
  tugas: {
    jauh: <><Awan x={640} y={26} tembus={0.8} balik /></>,
    dekat: <><Pensil x={352} y={172} s={0.62} putar={-6} /><Pensil x={374} y={176} s={0.45} putar={9} /><Pensil x={690} y={170} s={0.95} putar={5} /><Pensil x={716} y={176} s={0.66} putar={-8} /></>,
  },
  matkul: {
    surya: <circle fill="var(--isi-kuning)" cx="398" cy="112" r="17" />,
    jauh: <><Awan x={650} y={30} balik tembus={0.85} /></>,
    dekat: <><Buku x={338} y={176} warna="merah" h={30} w={11} putar={-4} /><Buku x={352} y={178} warna="biru" h={38} w={11} /><Buku x={365} y={180} warna="kuning" h={26} w={10} putar={7} /><Buku x={690} y={172} warna="ungu" /><Buku x={707} y={174} warna="kuning" h={56} /><Buku x={725} y={176} warna="merah" h={40} putar={8} /></>,
  },
  'kotak-masuk': {
    jauh: <><Amplop x={668} y={56} putar={10} /><Awan x={720} y={84} s={0.8} balik /></>,
  },
};

// Kedua ujungnya mendatar, supaya sambungan dengan cerminannya tidak menjadi lekukan tajam.
const BUKIT = [
  'M0 146c60 0 120-26 210-2s120 14 190-12 130-24 200 4 130-2 200-2V222H0z',
  'M0 168c60 0 130-16 200-6s130 18 200 2 130-22 210 0 130 2 190 2V222H0z',
  'M0 186c70 0 150-8 220 0s130 6 200-2 150-10 210 0 120 2 170 2V222H0z',
];
const AWAN_BUKIT = [
  'M0 158c30-26 70-22 86-2 22-26 74-24 90 2 30-20 66-14 84 6 20-24 70-26 92 0 26-26 80-22 98 4 26-24 70-20 88 0 24-24 76-22 94 2 26-22 60-20 84-4 20-20 60-18 84-2v76H0z',
  'M0 178c34-20 72-16 92 0 26-20 72-18 94 2 30-18 70-14 88 2 26-20 72-18 94 0 30-20 76-16 96 2 28-20 72-16 92 0 28-18 70-16 92 2 30-18 70-14 92-2 24-10 40-8 60-4v44H0z',
  'M0 194c50-12 90-10 130 0 50-14 100-10 140 2 46-14 100-12 140 0 50-14 100-10 140 0 60-14 110-8 250-2v30H0z',
];

/**
 * Gambar selebar 800 dan cerminannya di kiri dan kanan, jadi pas untuk HP maupun laptop yang lebar. Hiasan tidak
 * dicerminkan ke kiri, karena di sana ada menu dan judul.
 */
const Bentang = ({ kiri = false, children }: { kiri?: boolean; children: ReactNode }) => (
  <>
    <g transform="translate(400 0)">{children}</g>
    {kiri && <g transform="translate(400 0) scale(-1 1)">{children}</g>}
    <g transform="translate(2000 0) scale(-1 1)">{children}</g>
  </>
);

type Isi = { nama: NamaPemandangan; /** Hanya langit dan bukit, untuk halaman yang punya panggung sendiri di depannya. */ polos?: boolean; /** Tanpa pelebaran ke belakang menu laptop. */ lebarPenuh?: boolean };

/** Matahari atau bulan yang berdiri sendiri, untuk dipasang di belakang makhluk. */
export const Surya = ({ nama, className = '' }: { nama: NamaPemandangan; className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
    {nama === 'malam' ? (
      <path fill="var(--isi-kuning)" d="M56 8a43 43 0 1 0 38 58A38 38 0 0 1 56 8z" />
    ) : (
      <circle fill="var(--isi-kuning)" cx="50" cy="50" r="46" />
    )}
  </svg>
);

/** Langit dan bukit berlapis di belakang judul halaman. Lapisannya bergeser berbeda-beda saat halaman digulir. */
export function Pemandangan({ nama, polos = false, lebarPenuh = false }: Isi) {
  const ref = useRef<SVGSVGElement>(null);
  const { langit, bukit } = paletDari(nama);
  const hiasan = HIASAN[nama];
  const garis = nama === 'kotak-masuk' ? AWAN_BUKIT : BUKIT;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let antre = 0;
    const gulir = () => {
      antre ||= requestAnimationFrame(() => {
        antre = 0;
        ref.current?.style.setProperty('--gulir', String(Math.min(260, window.scrollY)));
      });
    };
    const tunjuk = ({ clientX, pointerType }: PointerEvent) => {
      if (pointerType === 'mouse') ref.current?.style.setProperty('--tunjuk', (clientX / window.innerWidth - 0.5).toFixed(3));
    };
    window.addEventListener('scroll', gulir, { passive: true });
    window.addEventListener('pointermove', tunjuk, { passive: true });
    return () => {
      cancelAnimationFrame(antre);
      window.removeEventListener('scroll', gulir);
      window.removeEventListener('pointermove', tunjuk);
    };
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 1600 220"
      preserveAspectRatio="xMidYMax slice"
      className={`pemandangan pointer-events-none absolute inset-0 -z-1 size-full ${lebarPenuh ? '' : 'md:-left-52 md:w-[calc(100%+13rem)]'}`}
      style={{ background: `linear-gradient(${langit[0]}, ${langit[1]} 58%, ${langit[2]})` } as CSSProperties}
    >
      <g className="lapis-jauh">
        {hiasan?.jauh && <Bentang kiri={nama === 'malam'}>{hiasan.jauh}</Bentang>}
        {!polos && hiasan?.surya && <g transform="translate(400 0)">{hiasan.surya}</g>}
      </g>
      <g className="lapis-satu" fill={bukit[0]}>
        <Bentang kiri>
          <path d={garis[0]} />
        </Bentang>
      </g>
      <g className="lapis-dua" fill={bukit[1]}>
        <Bentang kiri>
          <path d={garis[1]} />
        </Bentang>
      </g>
      <g className="lapis-tiga">
        {!polos && hiasan?.dekat && <Bentang>{hiasan.dekat}</Bentang>}
        <Bentang kiri>
          <path fill={bukit[2]} d={garis[2]} />
        </Bentang>
      </g>
    </svg>
  );
}
