import type { CSSProperties, ReactNode } from 'react';
import type { Stiker as StikerMatkul, StikerHarian } from '../../data/tipe';

export type NamaStiker = StikerMatkul | StikerHarian;

// Digambar di kotak 64 x 64. Garis putih di sekelilingnya dibuat dari salinan gambar yang ditebalkan.
const m = 'var(--isi-merah)';
const k = 'var(--isi-kuning)';
const h = 'var(--isi-hijau)';
const b = 'var(--isi-biru)';
const u = 'var(--isi-ungu)';
const o = 'var(--isi-oranye)';
const t = 'var(--color-tinta)';
const p = 'var(--isi-kertas)';
const garis = { fill: 'none', stroke: t, strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const GAMBAR: Record<NamaStiker, ReactNode> = {
  buku: (
    <>
      <path fill={m} d="M6 15c10-4 18-3 26 3 8-6 16-7 26-3v36c-10-3-18-2-26 4-8-6-16-7-26-4z" />
      <path fill={p} d="M11 18c8-2 14-1 19 3v28c-6-4-12-5-19-3zM53 18c-8-2-14-1-19 3v28c6-4 12-5 19-3z" />
      <path {...garis} strokeWidth={2.5} stroke="var(--color-redup)" d="M16 27c4-.6 7 0 9 1M16 34c4-.6 7 0 9 1M48 27c-4-.6-7 0-9 1M48 34c-4-.6-7 0-9 1" />
    </>
  ),
  grafik: (
    <>
      <rect fill={p} x="7" y="9" width="50" height="46" rx="6" />
      <path fill={b} d="M15 35h8v13h-8z" />
      <path fill={k} d="M28 27h8v21h-8z" />
      <path fill={m} d="M41 20h8v28h-8z" />
      <path {...garis} d="M14 27l12-9 9 3 13-9" />
    </>
  ),
  kalkulator: (
    <>
      <rect fill={u} x="13" y="5" width="38" height="54" rx="7" />
      <rect fill={p} x="19" y="11" width="26" height="12" rx="3" />
      <path {...garis} d="M36 17h4" />
      {[30, 39, 48].map((y) => [20, 29, 38].map((x) => <rect key={`${x}${y}`} fill={x === 38 ? k : p} x={x} y={y} width="6.5" height="6" rx="1.8" />))}
    </>
  ),
  timbangan: (
    <>
      <path fill={t} d="M30 10h4v42h-4z" />
      <path fill={t} d="M20 51h24c2 0 3 1 3 3v3H17v-3c0-2 1-3 3-3z" />
      <path {...garis} d="M12 18c8 0 14-3 20-3s12 3 20 3" />
      <circle fill={k} cx="32" cy="11" r="6" />
      <path {...garis} strokeWidth={2.2} d="M12 19L5 37M12 19l7 18M52 19l-7 18M52 19l7 18" />
      <path fill={o} d="M2 36h20c0 6-4 10-10 10S2 42 2 36zM42 36h20c0 6-4 10-10 10s-10-4-10-10z" />
    </>
  ),
  obrolan: (
    <>
      <path fill={b} d="M12 8h26c6 0 9 3 9 9v11c0 6-3 9-9 9H23L12 46V37c-5 0-8-3-8-9V17c0-6 3-9 8-9z" />
      <path fill={k} d="M31 26h21c5 0 8 3 8 8v9c0 5-3 8-8 8v8l-10-8H31c-5 0-8-3-8-8v-9c0-5 3-8 8-8z" />
      <path {...garis} d="M33 38.5h.1M41.5 38.5h.1M50 38.5h.1" strokeWidth={5} />
      <path {...garis} stroke="#fff" d="M13 18h22" />
    </>
  ),
  lampu: (
    <>
      <path fill={k} d="M32 5c12 0 20 8 20 19 0 9-6 13-9 20H21c-3-7-9-11-9-20C12 13 20 5 32 5z" />
      <path {...garis} stroke="var(--gambar-oranye)" d="M25 25l5 5v13M39 25l-5 5v13" />
      <path fill={t} d="M22 46h20v4c0 5-4 9-10 9s-10-4-10-9z" />
      <path {...garis} stroke="#fff" strokeWidth={2.5} d="M25 51h14" />
    </>
  ),
  labu: (
    <>
      <path fill={p} d="M24 7h16v16l14 25c3 6 0 10-6 10H16c-6 0-9-4-6-10l14-25z" />
      <path fill={h} d="M18 35h28l8 13c3 6 0 10-6 10H16c-6 0-9-4-6-10z" />
      <path {...garis} d="M21 7h22" strokeWidth={5} />
      <circle fill={p} cx="26" cy="47" r="4" />
      <circle fill={p} cx="38" cy="42" r="2.6" />
      <circle fill={p} cx="39" cy="51" r="3" />
    </>
  ),
  atom: (
    <>
      <circle fill={p} cx="32" cy="32" r="27" />
      {[0, 60, 120].map((putar) => (
        <ellipse key={putar} fill="none" stroke={`var(--gambar-${['biru', 'merah', 'ungu'][putar / 60]})`} strokeWidth="3.5" cx="32" cy="32" rx="25" ry="9.5" transform={`rotate(${putar} 32 32)`} />
      ))}
      <circle fill={k} cx="32" cy="32" r="6.5" />
    </>
  ),
  laptop: (
    <>
      <rect fill={t} x="10" y="11" width="44" height="33" rx="5" />
      <rect fill={b} x="14" y="15" width="36" height="25" rx="2" />
      <path {...garis} stroke="#fff" d="M25 22l-6 5.5 6 5.5M39 22l6 5.5-6 5.5M34 21l-4 13" strokeWidth={3} />
      <path fill={u} d="M3 46h58v2c0 4-3 6-7 6H10c-4 0-7-2-7-6z" />
    </>
  ),
  palet: (
    <>
      <path fill={o} d="M32 7c16 0 27 10 27 23 0 9-6 13-13 13-5 0-8 1-8 5 0 5 1 9-6 9C17 57 5 47 5 32S17 7 32 7z" />
      <circle fill={m} cx="18" cy="27" r="5" />
      <circle fill={k} cx="29" cy="17" r="5" />
      <circle fill={b} cx="43" cy="20" r="5" />
      <circle fill={h} cx="19" cy="41" r="5" />
    </>
  ),
  globe: (
    <>
      <circle fill={b} cx="32" cy="28" r="22" />
      <path fill={h} d="M18 13c6-4 12-4 15 0 2 4-3 6-6 8-3 3 1 6-3 8-5 2-9-1-13-4 1-5 3-9 7-12zM40 25c5-3 10-1 13 2 0 6-3 12-8 15-5 0-4-5-6-8s-3-6 1-9z" />
      <path {...garis} d="M10 48c6 6 14 8 22 8s16-2 22-8" />
      <path {...garis} d="M32 56v4M23 60h18" />
    </>
  ),
  air: (
    <>
      <path fill={p} d="M12 8h40l-5 46c0 4-3 5-6 5H23c-3 0-6-1-6-5z" />
      <path fill={b} d="M14 24c6-4 12 3 18 0s12-3 18 0l-3 29c0 4-3 6-6 6H23c-3 0-6-2-6-6z" />
      <path {...garis} stroke="#fff" d="M23 34l1 12" />
      <path {...garis} stroke="var(--gambar-merah)" strokeWidth={4.5} d="M36 26L43 3h8" />
    </>
  ),
  apel: (
    <>
      <path fill={m} d="M32 18c6-6 24-6 25 11 1 14-10 29-18 29-4 0-5-2-7-2s-3 2-7 2C17 58 6 43 7 29 8 12 26 12 32 18z" />
      <path {...garis} d="M32 18c0-6 1-9 4-13" />
      <path fill={h} d="M35 13c4-9 13-9 17-6-2 7-10 11-17 6z" />
      <path {...garis} stroke="#fff" d="M16 28c0-4 2-7 6-8" />
    </>
  ),
  barbel: (
    <>
      <path fill={t} d="M12 29h40v7H12z" />
      <rect fill={u} x="10" y="14" width="10" height="37" rx="4" />
      <rect fill={u} x="44" y="14" width="10" height="37" rx="4" />
      <rect fill={k} x="3" y="21" width="8" height="23" rx="3.5" />
      <rect fill={k} x="53" y="21" width="8" height="23" rx="3.5" />
    </>
  ),
  sepatu: (
    <>
      <path fill={o} d="M8 17c7 5 14 4 19-2 5 13 14 17 27 20 6 1 7 6 7 11H6c-3-9-1-20 2-29z" />
      <path fill={p} d="M5 45h56c1 6-1 9-5 9H11c-5 0-7-3-6-9z" />
      <path {...garis} stroke="#fff" d="M27 27l7-5M33 33l6-6" />
      <path {...garis} d="M9 50h46" strokeWidth={2.5} />
    </>
  ),
  bulan: (
    <>
      <path fill={k} d="M37 6a27 27 0 1 0 21 38A23 23 0 0 1 37 6z" />
      <path fill={u} d="M48 9q1.5 5 6.5 6.5-5 1.5-6.5 6.5-1.5-5-6.5-6.5 5-1.5 6.5-6.5zM55 26q1 3 4 4-3 1-4 4-1-3-4-4 3-1 4-4z" />
    </>
  ),
  pensil: (
    <>
      <path fill={k} d="M42 7l15 15-34 34-16 1 1-16z" />
      <path fill={o} d="M49.5 14.5L57 22 23 56l-6-6z" />
      <path fill={m} d="M42 7l4-3c2-2 5-2 7 0l7 7c2 2 2 5 0 7l-3 4z" />
      <path fill={p} d="M8 41l15 15-16 1z" />
      <path fill={t} d="M7.5 49l7 7.5-7 .5z" />
    </>
  ),
  sapu: (
    <>
      <path {...garis} strokeWidth={5} stroke="var(--gambar-oranye)" d="M53 5L33 30" />
      <path fill={h} d="M26 24l15 12-5 6-15-12z" />
      <path fill={k} d="M21 30l15 12c-2 9-8 16-17 17-6-1-11-4-15-9 8-3 14-10 17-20z" />
      <path {...garis} stroke="var(--gambar-oranye)" strokeWidth={2.8} d="M23 38c-3 7-7 12-12 16M29 43c-2 6-5 11-9 15" />
    </>
  ),
  daun: (
    <>
      <path fill={h} d="M57 6c3 27-8 45-28 45C16 51 8 43 8 33 8 17 27 8 57 6z" />
      <path {...garis} stroke="#fff" d="M46 17C32 23 22 32 15 44M31 27l-1-9M23 34l-9-3M33 27l10 3M25 34l10 5" strokeWidth={3} />
      <path {...garis} d="M15 44c-3 5-5 9-6 14" />
    </>
  ),
  hp: (
    <>
      <rect fill={t} x="15" y="4" width="34" height="56" rx="7" />
      <rect fill={b} x="19" y="11" width="26" height="40" rx="2" />
      <path fill={p} d="M26 24h12c3 0 4 2 4 4v5c0 3-2 4-4 4h-5l-5 5v-5h-2c-2 0-4-1-4-4v-5c0-2 1-4 4-4z" />
      <path {...garis} stroke="var(--gambar-merah)" strokeWidth={5} d="M8 12l48 42" />
    </>
  ),
  bebek: (
    <>
      <path fill={k} d="M31 7c10 0 16 7 16 15 0 4-2 7-3 9 7 1 12-2 15-6 4 15-3 32-24 32H22C9 57 3 49 5 39c2-8 9-11 17-10-4-3-6-7-6-11C16 11 23 7 31 7z" />
      <path fill={o} d="M17 19c-6-1-12 1-14 5 4 4 11 4 16 1z" />
      <circle fill={t} cx="26" cy="17" r="3.2" />
      <path {...garis} stroke="var(--gambar-oranye)" d="M24 42c4 7 14 8 21 1" />
    </>
  ),
  hati: (
    <>
      <path fill={m} d="M32 56C14 44 5 35 5 23 5 14 11 8 19 8c6 0 10 3 13 8 3-5 7-8 13-8 8 0 14 6 14 15 0 12-9 21-27 33z" />
      <path {...garis} stroke="#fff" d="M11 31h10l4-9 7 18 5-12 3 3h12" />
    </>
  ),
};

/** Gambar tempel di map matkul. */
export function Stiker({ nama, className = '', style }: { nama: NamaStiker; className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="-4 -4 72 72" className={`stiker shrink-0 overflow-visible ${className}`} style={style}>
      <g className="tepi-stiker">{GAMBAR[nama]}</g>
      {GAMBAR[nama]}
    </svg>
  );
}

/** Stiker besar di pita halaman tugas dan matkul. */
export const StikerPita = ({ nama }: { nama: NamaStiker }) => (
  <span className="tempel mt-1 mr-1 -mb-3 md:mr-4">
    <Stiker nama={nama} className="size-18 rotate-6 md:size-20" />
  </span>
);
