import { useId, type ReactNode } from 'react';
import { tumbuh, wujudDari } from '../../data/harian';
import type { Tahap, Wujud } from '../../data/makhluk';
import type { CatatanHarian, Hiasan as NamaHiasan, Makhluk } from '../../data/tipe';

// Digambar di kotak 140 x 140, telapak kakinya di y = 132. Kepala semua badan berpusat di sekitar x = 70,
// jadi tanduk, sayap, ekor, dan mata apa pun bisa dipasang di badan apa pun.

type Bentuk = {
  badan: ReactNode;
  /** Digambar di belakang badan, misalnya cangkang. */
  belakang?: ReactNode;
  /** Digambar di atas badan tetapi di bawah wajah: perut, moncong, kaki depan. */
  depan?: ReactNode;
  /** Puncak kepala, tempat tanduk berdiri. */
  atas: number;
  mata: number;
  jarakMata: number;
  mulut: number;
  /** Lebar setengah badan setinggi bahu, tempat sayap menempel. */
  bahu: number;
  leher: number;
  /** Paruh menggantikan mulut. */
  paruh?: boolean;
};

// Isiannya gradien yang didefinisikan `Gradien`, jadi setiap bagian punya sisi terang dan sisi teduh sendiri.
const utama = { fill: 'var(--isi-m)' };
const gelap = { fill: 'var(--isi-m-gelap)' };
const perut = { fill: 'var(--isi-m-perut)' };
const dua = { fill: 'var(--isi-m2)' };
const duaGelap = { fill: 'var(--isi-m2-gelap)' };
const tinta = 'var(--color-tinta)';
const garis = { fill: 'none', stroke: tinta, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const BENTUK: Record<Wujud['badan'], Bentuk> = {
  naga: {
    atas: 34, mata: 58, jarakMata: 15, mulut: 74, bahu: 32, leher: 88,
    badan: (
      <>
        <path style={gelap} d="M44 122c-10 0-13 10-6 10h16c6 0 5-10-1-10zM96 122c10 0 13 10 6 10H86c-6 0-5-10 1-10z" />
        <path style={utama} d="M70 32c20 0 34 12 34 30 0 9-3 14-3 20 4 7 6 15 5 24-1 14-14 22-36 22s-35-8-36-22c-1-9 1-17 5-24 0-6-3-11-3-20 0-18 14-30 34-30z" />
      </>
    ),
    depan: (
      <>
        <path style={perut} d="M70 84c14 0 21 9 21 22 0 14-9 21-21 21s-21-7-21-21c0-13 7-22 21-22z" />
        <path {...garis} stroke="var(--m-gelap)" strokeWidth="2.5" d="M55 98c9 3 21 3 30 0M52 109c11 3 25 3 36 0" />
        <ellipse style={perut} cx="70" cy="73" rx="19" ry="11" />
        <path fill={tinta} d="M63 68.5a2 2 0 1 0 .1 0zM77 68.5a2 2 0 1 0 .1 0z" />
        <path style={gelap} d="M34 94c-7 2-9 9-6 13 5 1 11-2 12-7zM106 94c7 2 9 9 6 13-5 1-11-2-12-7z" />
      </>
    ),
  },
  katak: {
    atas: 46, mata: 46, jarakMata: 24, mulut: 72, bahu: 40, leher: 92,
    badan: (
      <>
        <path style={gelap} d="M34 124c-16-2-20 8-10 8h26c6 0 6-7 0-9zM106 124c16-2 20 8 10 8H90c-6 0-6-7 0-9z" />
        <circle style={utama} cx="46" cy="46" r="15" />
        <circle style={utama} cx="94" cy="46" r="15" />
        <path style={utama} d="M70 46c28 0 46 14 46 40 0 28-18 44-46 44s-46-16-46-44c0-26 18-40 46-40z" />
      </>
    ),
    depan: <path style={perut} d="M70 92c22 0 32 10 32 19 0 11-14 18-32 18s-32-7-32-18c0-9 10-19 32-19z" />,
  },
  cumi: {
    atas: 22, mata: 64, jarakMata: 15, mulut: 78, bahu: 32, leher: 92,
    badan: (
      <>
        <path style={gelap} d="M42 92c-4 12-16 14-16 26 0 8 10 10 12 3 1-7 9-8 14-17zM98 92c4 12 16 14 16 26 0 8-10 10-12 3-1-7-9-8-14-17z" />
        <path style={utama} d="M50 96c-3 12-8 18-8 27 0 11 12 12 13 2 0-8 5-14 8-22h14c3 8 8 14 8 22 1 10 13 9 13-2 0-9-5-15-8-27z" />
        <path style={gelap} d="M63 100c0 10-3 16-3 24 0 11 20 11 20 0 0-8-3-14-3-24z" />
        <path style={utama} d="M70 20c22 0 36 22 36 48 0 22-14 36-36 36S34 90 34 68c0-26 14-48 36-48z" />
      </>
    ),
    depan: <path style={perut} opacity=".6" d="M50 34c-5 6-8 14-9 22 6-1 9-13 15-21 2-4-3-5-6-1z" />,
  },
  ayam: {
    atas: 34, mata: 58, jarakMata: 14, mulut: 72, bahu: 38, leher: 86, paruh: true,
    badan: (
      <>
        <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="5" d="M56 120v11M48 132h15M84 120v11M77 132h15" />
        <path style={utama} d="M70 32c18 0 28 12 30 26 10 6 15 18 15 30 0 22-18 36-45 36S25 110 25 88c0-12 5-24 15-30 2-14 12-26 30-26z" />
      </>
    ),
    depan: (
      <>
        <path style={perut} d="M70 86c18 0 26 9 26 19 0 12-12 18-26 18s-26-6-26-18c0-10 8-19 26-19z" />
        <path style={gelap} d="M26 84c-6 10-3 24 8 27 7-6 6-19-8-27zM114 84c6 10 3 24-8 27-7-6-6-19 8-27z" />
      </>
    ),
  },
  siput: {
    atas: 40, mata: 60, jarakMata: 14, mulut: 75, bahu: 30, leher: 90,
    belakang: (
      <>
        <circle style={dua} cx="98" cy="88" r="33" />
        <path {...garis} stroke="var(--m2-gelap)" strokeWidth="6" d="M98 88c4-6 13-2 12 6-1 10-14 14-22 7-10-9-5-26 8-30 18-5 32 9 31 25" />
      </>
    ),
    badan: (
      <>
        <path style={gelap} d="M30 120c-10 2-12 12-2 12h96c12 0 10-10-2-12-30-5-60-5-92 0z" />
        <path style={utama} d="M66 38c18 0 29 11 29 28 0 12-4 18-4 28 0 12 8 20 20 26v8H34c-9 0-12-8-7-14 7-8 13-13 13-22 0-9-5-14-5-26 0-17 13-28 31-28z" />
      </>
    ),
    depan: <path style={perut} d="M64 90c10 0 16 8 16 18 0 12-7 18-17 18s-17-6-17-18c0-10 8-18 18-18z" />,
  },
  kapibara: {
    atas: 38, mata: 56, jarakMata: 21, mulut: 82, bahu: 38, leher: 94,
    badan: (
      <>
        <path style={gelap} d="M42 118h16v10c0 5-16 5-16 0zM82 118h16v10c0 5-16 5-16 0z" />
        <ellipse style={gelap} cx="40" cy="42" rx="8" ry="9" />
        <ellipse style={gelap} cx="100" cy="42" rx="8" ry="9" />
        <path style={utama} d="M52 36h36c14 0 21 8 22 21l3 41c1 18-10 26-26 26H53c-16 0-27-8-26-26l3-41c1-13 8-21 22-21z" />
      </>
    ),
    depan: (
      <>
        <path style={perut} d="M56 62h28c10 0 14 6 14 14s-5 14-14 14H56c-9 0-14-6-14-14s4-14 14-14z" />
        <path style={gelap} d="M61 64h18c4 0 5 3 3 6l-5 6c-4 4-10 4-14 0l-5-6c-2-3-1-6 3-6z" />
        <path fill={tinta} d="M65 68.5a2 2 0 1 0 .1 0zM75 68.5a2 2 0 1 0 .1 0z" />
      </>
    ),
  },
  ulat: {
    atas: 30, mata: 54, jarakMata: 14, mulut: 68, bahu: 30, leher: 82,
    badan: (
      <>
        <path {...garis} strokeWidth="4.5" d="M44 126l-4 6M58 129l-2 4M82 129l2 4M96 126l4 6" />
        <ellipse style={utama} cx="70" cy="114" rx="38" ry="17" />
        <ellipse style={gelap} cx="70" cy="96" rx="33" ry="17" />
        <circle style={utama} cx="70" cy="58" r="30" />
      </>
    ),
    depan: (
      <>
        <ellipse style={perut} cx="70" cy="116" rx="18" ry="8" />
        <ellipse style={perut} opacity=".7" cx="70" cy="98" rx="15" ry="7" />
      </>
    ),
  },
  hantu: {
    atas: 28, mata: 58, jarakMata: 15, mulut: 76, bahu: 34, leher: 90,
    badan: <path style={utama} d="M70 26c23 0 37 16 37 40v48c0 9-7 11-12 4-4-6-9-5-12 1-4 7-10 7-13 0-3-7-9-7-13 0-3-6-8-7-12-1-5 7-12 5-12-4V66c0-24 14-40 37-40z" />,
    depan: (
      <>
        <path style={perut} opacity=".7" d="M48 42c-5 5-7 12-7 20 6 0 7-11 12-17 3-4-2-6-5-3z" />
        <path style={gelap} d="M34 82c-9 0-14 6-12 11 6 2 12-1 14-5zM106 82c9 0 14 6 12 11-6 2-12-1-14-5z" />
      </>
    ),
  },
  ketupat: {
    atas: 30, mata: 66, jarakMata: 15, mulut: 82, bahu: 36, leher: 100,
    belakang: <path {...garis} stroke="var(--m-gelap)" strokeWidth="6" d="M62 116c-10 8-14 4-22 12M78 116c10 8 14 4 22 12" />,
    badan: <path style={utama} d="M62 30c5-5 11-5 16 0l32 37c5 6 5 12 0 18l-32 37c-5 5-11 5-16 0L30 85c-5-6-5-12 0-18z" />,
    depan: (
      <>
        <path {...garis} stroke="var(--m-gelap)" strokeWidth="5" opacity=".55" d="M44 52l46 54M56 39l46 54M34 66l44 50M96 52l-46 54M84 39L38 93M106 66l-44 50" />
        <path style={perut} d="M70 50c17 0 29 9 29 24s-12 23-29 23-29-8-29-23 12-24 29-24z" />
      </>
    ),
  },
  roti: {
    atas: 36, mata: 66, jarakMata: 16, mulut: 82, bahu: 38, leher: 100,
    badan: (
      <>
        <path style={gelap} d="M48 120h13v9c0 5-13 5-13 0zM79 120h13v9c0 5-13 5-13 0z" />
        <path style={gelap} d="M46 34h48c16 0 24 10 20 22-1 5-5 8-7 10v50c0 6-4 9-9 9H42c-5 0-9-3-9-9V66c-2-2-6-5-7-10-4-12 4-22 20-22z" />
      </>
    ),
    depan: (
      <>
        <path style={perut} d="M48 41h44c11 0 16 6 14 14-1 4-5 6-7 8v48c0 4-2 6-6 6H47c-4 0-6-2-6-6V63c-2-2-6-4-7-8-2-8 3-14 14-14z" />
        <path style={dua} d="M47 41h46c10 0 13 7 9 12-4 4-7-1-11 3s-6 8-10 4-6-5-11-1-9 5-12 0-6-2-11-4c-9-4-11-14 0-14z" />
      </>
    ),
  },
  kaktus: {
    atas: 26, mata: 54, jarakMata: 14, mulut: 70, bahu: 28, leher: 86,
    badan: (
      <>
        <path {...garis} stroke="var(--m-gelap)" strokeWidth="15" d="M44 88H34c-7 0-9-5-9-11V66M96 82h10c7 0 9-5 9-11v-9" />
        <path style={utama} d="M70 24c17 0 28 12 28 28v60H42V52c0-16 11-28 28-28z" />
      </>
    ),
    depan: (
      <>
        <path {...garis} stroke="var(--m-gelap)" strokeWidth="3" opacity=".6" d="M54 34v66M86 34v66M70 84v18" />
        <path {...garis} stroke="var(--color-kertas)" strokeWidth="2.5" d="M46 44l-5-3M46 78l-5 2M94 46l5-3M94 74l5 2M60 92l-3 4M80 92l3 4" />
        <path style={duaGelap} d="M36 100h68c3 0 4 2 4 4v5H32v-5c0-2 1-4 4-4z" />
        <path style={dua} d="M36 109h68l-6 21c-1 2-2 3-4 3H46c-2 0-3-1-4-3z" />
      </>
    ),
  },
  jeli: {
    atas: 44, mata: 72, jarakMata: 17, mulut: 88, bahu: 42, leher: 104,
    badan: <path style={utama} d="M70 42c27 0 43 18 44 44 0 12 8 16 12 26 5 13-3 20-14 20H28c-11 0-19-7-14-20 4-10 12-14 12-26 1-26 17-44 44-44z" />,
    depan: (
      <>
        <path style={perut} opacity=".55" d="M44 56c-8 7-12 17-12 28 8-2 9-14 18-23 5-5-1-9-6-5z" />
        <circle style={perut} opacity=".7" cx="98" cy="104" r="6" />
        <circle style={perut} opacity=".7" cx="108" cy="90" r="3.5" />
        <circle style={perut} opacity=".7" cx="40" cy="114" r="4.5" />
        <path fill="var(--isi-oranye)" d="M62 112c6-6 15-5 20 0l7-5v11l-7-4c-5 5-14 5-20-2z" />
      </>
    ),
  },
  ufo: {
    atas: 24, mata: 54, jarakMata: 14, mulut: 70, bahu: 44, leher: 92,
    belakang: <path className="cahaya-ufo" fill="var(--gambar-kuning)" opacity=".45" d="M52 104h36l16 30H36z" />,
    badan: (
      <>
        <path style={utama} d="M70 22c22 0 35 15 35 38v26H35V60c0-23 13-38 35-38z" />
        <ellipse style={gelap} cx="70" cy="92" rx="56" ry="17" />
      </>
    ),
    depan: (
      <>
        <path style={perut} opacity=".55" d="M50 34c-7 5-10 13-11 22 7 0 9-10 16-18 4-4-1-7-5-4z" />
        <ellipse style={dua} cx="70" cy="86" rx="46" ry="10" />
        {[28, 49, 70, 91, 112].map((x, i) => (
          <circle key={x} className="lampu-ufo" style={{ animationDelay: `${i * 0.18}s` }} fill="var(--gambar-kuning)" cx={x} cy={[95, 101, 103, 101, 95][i]} r="4" />
        ))}
      </>
    ),
  },
  pisang: {
    atas: 22, mata: 54, jarakMata: 12, mulut: 68, bahu: 30, leher: 88,
    badan: (
      <>
        <path style={gelap} d="M52 122h12v8c0 4-12 4-12 0zM76 122h12v8c0 4-12 4-12 0z" />
        <path style={perut} d="M70 22c14 0 24 16 24 40v40H46V62c0-24 10-40 24-40z" />
        <path style={utama} d="M42 84c8-6 16-2 28 8 12-10 20-14 28-8 3 26-6 42-28 42S39 110 42 84z" />
      </>
    ),
    depan: (
      <>
        <path style={utama} d="M46 82C34 78 22 84 14 100c14 4 26 0 34-8zM94 82c12-4 24 2 32 18-14 4-26 0-34-8z" />
        <path {...garis} stroke="var(--m-gelap)" strokeWidth="3" opacity=".6" d="M70 94v28M54 92c0 12 3 22 8 28M86 92c0 12-3 22-8 28" />
      </>
    ),
  },
};

const KEPALA: Record<Wujud['kepala'], ReactNode> = {
  // Digambar dengan puncak kepala di titik (0, 0).
  naga: (
    <>
      <path style={dua} d="M-14 6C-24 0-29-12-25-26c4 9 10 14 19 20zM14 6C24 0 29-12 25-26c-4 9-10 14-19 20z" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2.5" d="M-23-11l5-3M-20-4l6-4M23-11l-5-3M20-4l-6-4" />
      <path style={duaGelap} d="M-6 5L0-9l6 14z" />
    </>
  ),
  jamur: (
    <>
      <path style={dua} d="M-32 9C-32-14-16-26 0-26S32-14 32 9c0 5-64 5-64 0z" />
      <path fill="var(--isi-kertas)" d="M-32 8c10 6 54 6 64 0-1 7-63 7-64 0z" opacity=".55" />
      <circle fill="var(--isi-kertas)" cx="-14" cy="-7" r="6" />
      <circle fill="var(--isi-kertas)" cx="8" cy="-15" r="4.5" />
      <circle fill="var(--isi-kertas)" cx="18" cy="-1" r="5" />
    </>
  ),
  bunga: (
    <>
      <path {...garis} stroke="var(--gambar-hijau)" strokeWidth="4.5" d="M0 6V-8" />
      <path fill="var(--isi-hijau)" d="M0 1c5-9 13-8 16-6-2 6-9 10-16 6z" />
      {[0, 72, 144, 216, 288].map((putar) => (
        <ellipse key={putar} style={dua} cx="0" cy="-28" rx="7" ry="9" transform={`rotate(${putar} 0 -18)`} />
      ))}
      <circle fill="var(--isi-kuning)" cx="0" cy="-18" r="6" />
    </>
  ),
  unicorn: (
    <>
      <path fill="var(--isi-kuning)" d="M-9 7L0-32 9 7z" />
      <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="3" d="M-6-3l10-5M-4-12l7-4M-7 5l14-6" />
      <path style={dua} d="M-9 8c-12-4-17-14-14-20 3 4 7 4 10 3-1 5 1 8 4 9z" />
    </>
  ),
  kelinci: (
    <>
      <path style={utama} d="M-8 8C-24 0-26-34-18-38S0-14-1 6zM8 8C24 0 32-24 27-34S2-14 1 6z" />
      <path style={dua} d="M-9 0c-7-6-10-26-7-30s9 14 8 28zM9 0c7-5 14-19 12-26S8-12 7-2z" />
    </>
  ),
  antena: (
    <>
      <path {...garis} strokeWidth="4" d="M-9 5c-2-12-6-18-14-22M9 5c2-12 6-18 14-22" />
      <circle style={dua} cx="-25" cy="-19" r="7.5" />
      <circle style={dua} cx="25" cy="-19" r="7.5" />
      <circle fill="var(--isi-kertas)" cx="-27.5" cy="-21.5" r="2.2" />
      <circle fill="var(--isi-kertas)" cx="22.5" cy="-21.5" r="2.2" />
    </>
  ),
  jambul: <path fill="var(--isi-merah)" d="M-18 8C-24-6-17-15-10-10-10-23 3-25 5-13 11-20 21-14 16-4c5 1 5 9 2 12-10 3-26 3-36 0z" />,
  hiu: (
    <>
      <path style={dua} d="M-17 8C-13-12-1-25 18-30 11-18 12-4 19 8z" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2.5" d="M-4 0c2-6 5-11 9-15M5 2c1-4 2-7 4-10" />
    </>
  ),
  ceplok: (
    <>
      <path fill="var(--isi-kertas)" d="M-31 7c-5-9 5-13 9-19 6-9 17-7 22-2 7-6 21-4 23 6 9 2 11 14 3 17-3 8-13 4-18 6-9 4-17-1-22 1-9 3-16-3-17-9z" />
      <circle fill="var(--isi-kuning)" cx="-1" cy="-7" r="10" />
      <ellipse fill="#fff" opacity=".7" cx="-4.5" cy="-11" rx="3.4" ry="2.2" />
    </>
  ),
  awan: (
    <>
      <path {...garis} className="hujan" stroke="var(--gambar-biru)" strokeWidth="3.5" d="M-15-14l-2 7M-3-13l-2 7M9-14l-2 7M19-13l-2 7" />
      <path fill="var(--isi-kertas)" d="M-24-18a10 10 0 0 1 2-20 15 15 0 0 1 28-4 12 12 0 0 1 16 12 8 8 0 0 1-2 12z" />
    </>
  ),
  baling: (
    <>
      <path style={dua} d="M-24 8C-24-10-13-18 0-18S24-10 24 8c-14 4-34 4-48 0z" />
      <path style={duaGelap} d="M-8 10C-9-6-5-14 0-18 5-14 9-6 8 10z" />
      <path {...garis} strokeWidth="4" d="M0-18v-9" />
      <g className="baling">
        <ellipse fill="var(--isi-merah)" cx="-13" cy="-28" rx="13" ry="4" />
        <ellipse fill="var(--isi-biru)" cx="13" cy="-28" rx="13" ry="4" />
      </g>
      <circle fill="var(--isi-kuning)" cx="0" cy="-28" r="3.6" />
    </>
  ),
  cabai: (
    <>
      <path fill="var(--isi-merah)" d="M-22 3C-19 9-8 8-7 1-6-9-15-15-20-32c-9 11-8 25-2 35zM22 3C19 9 8 8 7 1 6-9 15-15 20-32c9 11 8 25 2 35z" />
      <path fill="var(--isi-hijau)" d="M-24 4c2-5 18-6 19-1 0 7-17 9-19 1zM24 4C22-1 6-2 5 3c0 7 17 9 19 1z" />
      <path {...garis} stroke="#fff" strokeWidth="2.5" opacity=".55" d="M-19-5c-3-6-3-11-2-16M15-5c1-5 3-9 4-14" />
    </>
  ),
  eskrim: (
    <>
      <path fill="var(--isi-oranye)" d="M-13-15L6-48 20-13z" />
      <path {...garis} stroke="var(--color-kertas)" strokeWidth="2" opacity=".6" d="M-5-26l19 7M1-38l10 5M-4-15L10-33" />
      <path style={dua} d="M-22 4c-6-14 5-23 18-23C14-19 27-13 25 2c0 7-6 4-7 8-1 6-8 5-8 0-1-5-6-4-8 0-3 7-11 6-12-1-1-4-9 0-12-5z" />
      <circle fill="var(--isi-kertas)" cx="-9" cy="-8" r="3" />
      <circle fill="var(--isi-merah)" cx="12" cy="-4" r="3" />
    </>
  ),
  kristal: (
    <>
      <path style={duaGelap} d="M-24 7l-5-16 7-13 9 12-2 17zM24 7l5-16-7-13-9 12 2 17z" />
      <path style={dua} d="M-12 8l-3-25L0-38l15 21-3 25z" />
      <path fill="#fff" opacity=".45" d="M-7 6l-3-22L0-32v38z" />
    </>
  ),
  gurita: (
    <>
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="6" d="M-14-3c-8 2-8 8-15 8M-7 0c-2 6-7 6-9 12M7 0c2 6 7 6 9 12M14-3c8 2 8 8 15 8" />
      <path style={dua} d="M0-36c13 0 20 9 20 20C20-5 11 3 0 3S-20-5-20-16c0-11 7-20 20-20z" />
      <circle fill={tinta} cx="-7" cy="-14" r="2.8" />
      <circle fill={tinta} cx="7" cy="-14" r="2.8" />
      <path {...garis} strokeWidth="2.2" d="M-3-8c2 2 4 2 6 0" />
    </>
  ),
  lilin: (
    <>
      <path fill="var(--isi-kertas)" d="M-9 8v-29c0-4 18-4 18 0V8z" />
      <path style={dua} d="M-9-20c0-4 18-4 18 0v9c-1 4-5 3-5-1s-4-3-4 1-1 10-4 8-1-8-5-8z" />
      <path {...garis} strokeWidth="2.5" d="M0-23v-4" />
      <path className="api-lilin" fill="var(--isi-oranye)" d="M0-46c6 7 8 12 5 17-2 4-8 4-10 0-3-5-1-10 5-17z" />
      <path fill="var(--isi-kuning)" d="M0-37c3 4 4 7 2 9-1 2-3 2-4 0-2-2-1-5 2-9z" />
    </>
  ),
};

// Digambar untuk sisi kanan dengan pangkal di (0, 0), lalu dicerminkan ke kiri.
const SAYAP: Record<Exclude<Wujud['sayap'], 'tanpa' | 'roket'>, ReactNode> = {
  capung: (
    <>
      <ellipse style={perut} opacity=".85" cx="24" cy="-17" rx="27" ry="8.5" transform="rotate(-32 24 -17)" />
      <ellipse style={perut} opacity=".85" cx="26" cy="5" rx="24" ry="7.5" transform="rotate(8 26 5)" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2" opacity=".7" d="M0-2l42-28M2 2l44 6M18-13l4 6M28-20l4 6" />
    </>
  ),
  daun: (
    <>
      <path fill="var(--isi-hijau)" d="M-6 4C0-22 18-36 42-34 42-10 24 8-6 4z" />
      <path fill="var(--isi-hijau)" d="M-4 6c14-6 28 0 34 14-14 6-28 2-34-14z" />
      <path {...garis} stroke="var(--color-kertas)" strokeWidth="2.5" opacity=".7" d="M0 1C12-12 24-22 36-29M14-11l2-11M22-18l11 2" />
    </>
  ),
  kipas: (
    <>
      <path {...garis} strokeWidth="5" d="M-6 2l14-8" />
      <circle fill="var(--isi-kertas)" cx="24" cy="-14" r="20" />
      <g className="baling-kipas">
        {[0, 120, 240].map((putar) => (
          <ellipse key={putar} style={dua} cx="24" cy="-23" rx="5.5" ry="9" transform={`rotate(${putar} 24 -14)`} />
        ))}
      </g>
      <circle fill="none" stroke={tinta} strokeWidth="3" cx="24" cy="-14" r="20" />
      <circle fill={tinta} cx="24" cy="-14" r="3.5" />
    </>
  ),
  balon: (
    <>
      <path {...garis} strokeWidth="2" d="M-4 2C4-14 10-22 14-32M-4 2c14-8 26-10 34-18" />
      <path fill="var(--isi-merah)" d="M14-32l-3 4h6zM15-62c10 0 15 8 14 16-1 9-8 15-15 14S1-41 2-49s5-13 13-13z" />
      <path fill="var(--isi-biru)" d="M30-16l-3 4h6zM33-42c9 1 13 8 12 15s-8 12-14 11-12-8-11-15 5-12 13-11z" />
      <ellipse fill="#fff" opacity=".6" cx="9" cy="-52" rx="3" ry="5" transform="rotate(25 9 -52)" />
      <ellipse fill="#fff" opacity=".6" cx="27" cy="-33" rx="2.5" ry="4" transform="rotate(25 27 -33)" />
    </>
  ),
  kelelawar: (
    <>
      <path style={dua} d="M-6 6C4-18 20-30 36-32c-3 7-2 12 2 17-7 0-11 3-13 9-6-3-11-1-14 5-4 5-9 8-17 7z" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2.5" d="M-2 4C8-12 20-24 34-30M0 5c8-5 16-9 24-11" />
    </>
  ),
  burung: (
    <>
      <path fill="var(--isi-kertas)" d="M-6 8C-2-12 10-26 30-30c8 0 8 6 3 9 6 0 7 7 1 9 4 2 3 8-3 9 1 4-3 7-8 6-8 6-18 7-29-3z" />
      <path {...garis} stroke="var(--color-abu)" strokeWidth="3" d="M10-6c7-1 14-4 22-9M8 1c7 0 14-1 21-4" />
    </>
  ),
  kupu: (
    <>
      <path style={dua} d="M-6 2C0-24 18-36 31-31c12 5 6 25-11 30 13 0 18 11 11 19C22 27 2 20-6 6z" />
      <circle fill="var(--isi-kertas)" opacity=".75" cx="21" cy="-17" r="6" />
      <circle fill="var(--isi-kertas)" opacity=".75" cx="19" cy="10" r="4" />
    </>
  ),
};

const EKOR: Record<Exclude<Wujud['ekor'], 'tanpa'>, ReactNode> = {
  // Pangkalnya di (0, 0), menjulur ke kanan.
  naga: (
    <>
      <path {...garis} stroke="var(--m-gelap)" strokeWidth="11" d="M-8 4c14 4 26 1 29-12" />
      <path style={dua} d="M9-6c1-9 6-17 14-22 5 7 8 15 7 25-8-4-14-5-21-3z" />
    </>
  ),
  api: (
    <>
      <path {...garis} stroke="var(--m-gelap)" strokeWidth="9" d="M-8 4c12 4 22 1 25-9" />
      <path fill="var(--isi-oranye)" d="M17 0C5-6 6-18 14-23c0 5 3 6 5 4 0-7 3-12 8-15-1 8 9 12 8 23 0 9-9 14-18 11z" />
      <path fill="var(--isi-kuning)" d="M20-2c-6-3-6-9-2-12 2 3 4 2 5-2 4 4 6 7 5 10-1 4-4 5-8 4z" />
    </>
  ),
  ikan: (
    <>
      <path {...garis} stroke="var(--m-gelap)" strokeWidth="11" d="M-8 4c10 3 18 1 22-6" />
      <path style={dua} d="M12-1C14-14 20-24 32-28c0 8-1 12-4 16 6 0 9 2 13 6-9 7-20 9-29 5z" />
    </>
  ),
  pompom: (
    <>
      <path {...garis} stroke="var(--m-gelap)" strokeWidth="7" d="M-8 4c10 3 18 0 21-8" />
      <circle style={dua} cx="17" cy="-12" r="12" />
      <circle fill="var(--isi-kertas)" opacity=".5" cx="13" cy="-16" r="3.5" />
    </>
  ),
  colokan: (
    <>
      <path {...garis} strokeWidth="4.5" d="M-8 4c10 6 18 3 18-5s8-9 13-6" />
      <path style={dua} d="M20-17l15-5 6 18-15 5c-5 1-10-14-6-18z" />
      <path {...garis} strokeWidth="3.5" d="M38-17l7-2.5M41-8l7-2.5" />
    </>
  ),
  kalajengking: (
    <>
      {[[2, 4, 8], [14, 2, 7.5], [24, -5, 7], [30, -16, 6.5], [30, -28, 6]].map(([x, y, r]) => (
        <circle key={x! + y!} style={gelap} cx={x} cy={y} r={r} />
      ))}
      <path style={dua} d="M34-34c4-9-6-18-20-15 4 2 5 6 4 9 4 9 13 11 16 6z" />
    </>
  ),
  rubah: (
    <>
      <path fill="var(--isi-oranye)" d="M-10 8C10 14 18 2 16-12 14-26 26-36 40-36c6 18 2 48-24 52C4 18-6 16-10 8z" />
      <path fill="var(--isi-kertas)" d="M40-36c3 8 3 18 0 27-5-4-8-1-11-5-3 2-8 1-12-3 1-12 11-19 23-19z" />
    </>
  ),
  pancing: (
    <>
      <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="4" d="M-6 6C10 2 24-12 34-34" />
      <path {...garis} strokeWidth="1.8" d="M34-34c8 8 9 18 9 28" />
      <path fill="var(--isi-biru)" d="M43-8c8 1 11 8 9 14l5 6h-9c-8 2-13-4-12-11 1-5 3-9 7-9z" />
      <circle fill={tinta} cx="44" cy="-1" r="1.8" />
    </>
  ),
  kunci: (
    <g className="putar-kunci">
      <path {...garis} stroke="var(--color-redup)" strokeWidth="6" d="M-8 2h22" />
      <path fill="var(--isi-kuning)" fillRule="evenodd" d="M14-3c-3-10 4-17 12-15 7 2 9 9 4 14 7 3 8 12 2 17-7 5-16 0-18-9zm8-3a4 4 0 1 0 .1 0zm3 15a4 4 0 1 0 .1 0z" />
    </g>
  ),
  ular: (
    <>
      <path {...garis} stroke="var(--gambar-hijau)" strokeWidth="11" d="M-8 6c16 8 28 0 24-10S24-26 34-24" />
      <path fill="var(--isi-hijau)" d="M28-34c12-5 24 0 24 9 0 8-13 12-23 8-7-3-8-14-1-17z" />
      <circle fill={tinta} cx="40" cy="-28" r="2.4" />
      <path {...garis} stroke="var(--gambar-merah)" strokeWidth="2.2" d="M51-23l7-1M58-24l3-3M58-24l3 2" />
    </>
  ),
};

function Mata({ jenis, y, jarak }: { jenis: Wujud['mata']; y: number; jarak: number }) {
  const satu = (x: number, dy: number, r: number) => (
    <g key={`${x}${dy}`}>
      <ellipse fill={tinta} cx={x} cy={y + dy} rx={r * 0.84} ry={r} />
      <circle fill="var(--isi-kertas)" cx={x + r * 0.3} cy={y + dy - r * 0.38} r={r * 0.32} />
    </g>
  );
  if (jenis === 'satu')
    return (
      <g className="kedip-makhluk">
        <circle fill="var(--isi-kertas)" cx="70" cy={y - 1} r="14.5" />
        <circle fill={tinta} cx="70" cy={y} r="8.5" />
        <circle fill="var(--isi-kertas)" cx="73" cy={y - 3.5} r="2.8" />
      </g>
    );
  if (jenis === 'banyak')
    return (
      <g className="kedip-makhluk">
        {[[-jarak - 5, 1, 5.5], [jarak + 5, 1, 5.5], [-jarak * 0.42, -4, 7.5], [jarak * 0.42, -4, 7.5], [0, -17, 4.5]].map(([dx, dy, r]) => (
          <g key={dx}>
            <circle fill="#fff" cx={70 + dx!} cy={y + dy!} r={r! + 2} />
            <circle fill={tinta} cx={70 + dx! * 0.9} cy={y + dy!} r={r! * 0.62} />
          </g>
        ))}
      </g>
    );
  if (jenis === 'tangkai')
    return (
      <g className="goyang-tangkai">
        {[-1, 1].map((sisi) => (
          <g key={sisi}>
            <path {...garis} stroke="var(--m-gelap)" strokeWidth="6" d={`M${70 + sisi * (jarak + 2)} ${y - 4}q${sisi * 12}-14 ${sisi * 10}-28`} />
            <circle fill="#fff" cx={70 + sisi * (jarak + 12)} cy={y - 34} r="10" />
            <circle fill={tinta} cx={70 + sisi * (jarak + 11)} cy={y - 33} r="5.4" />
            <circle fill="#fff" cx={72 + sisi * (jarak + 11)} cy={y - 35.5} r="1.8" />
          </g>
        ))}
      </g>
    );
  if (jenis === 'bintang')
    return (
      <>
        {[-jarak, jarak].map((dx) => (
          <path key={dx} fill="var(--isi-kuning)" stroke={tinta} strokeWidth="2.6" strokeLinejoin="round" transform={`translate(${70 + dx} ${y})`} d="M0-10.5l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L0 5.3l-6.4 3.6 1.5-7.1-5.4-4.9 7.2-.8z" />
        ))}
      </>
    );
  if (jenis === 'kancing')
    return (
      <>
        {[-jarak, jarak].map((dx, i) => (
          <g key={dx} transform={`translate(${70 + dx} ${y})`}>
            <circle fill={i ? 'var(--isi-merah)' : 'var(--isi-biru)'} stroke={tinta} strokeWidth="2.6" r="9.5" />
            <path {...garis} strokeWidth="2.6" d="M-3-3l6 6M3-3l-6 6" />
          </g>
        ))}
      </>
    );
  if (jenis === 'kucing')
    return (
      <g className="kedip-makhluk">
        {[-jarak, jarak].map((dx) => (
          <g key={dx}>
            <ellipse fill="var(--isi-kuning)" stroke={tinta} strokeWidth="2.6" cx={70 + dx} cy={y} rx="9" ry="9.5" />
            <ellipse fill={tinta} cx={70 + dx} cy={y} rx="2.6" ry="7.6" />
            <circle fill="#fff" cx={72.5 + dx} cy={y - 4} r="1.8" />
          </g>
        ))}
      </g>
    );
  if (jenis === 'ngantuk')
    return <path {...garis} strokeWidth="3.6" d={`M${70 - jarak - 6} ${y}c3 4 9 4 12 0M${70 + jarak - 6} ${y}c3 4 9 4 12 0`} />;
  if (jenis === 'juling')
    return (
      <g className="kedip-makhluk">
        <circle fill="var(--isi-kertas)" cx={70 - jarak} cy={y - 1} r="12" />
        <circle fill={tinta} cx={70 - jarak + 2} cy={y} r="6" />
        <circle fill="var(--isi-kertas)" cx={70 + jarak} cy={y} r="7.5" />
        <circle fill={tinta} cx={70 + jarak - 1.5} cy={y} r="3.8" />
      </g>
    );
  return (
    <g className="kedip-makhluk">
      {satu(70 - jarak, 0, 6.6)}
      {satu(70 + jarak, 0, 6.6)}
      {jenis === 'tiga' && satu(70, -12, 5)}
    </g>
  );
}

function Mulut({ jenis, y, paruh }: { jenis: Wujud['mulut']; y: number; paruh?: boolean }) {
  if (paruh)
    return (
      <>
        <path fill="var(--isi-oranye)" d={`M58 ${y - 3}c6-7 18-7 24 0-4 6-20 6-24 0z`} />
        <path fill="var(--isi-merah)" d={`M61 ${y + 1}c5 3 13 3 18 0-2 8-16 8-18 0z`} />
      </>
    );
  const senyum = <path {...garis} strokeWidth="3.4" d={`M62 ${y}c4 5 12 5 16 0`} />;
  if (jenis === 'taring')
    return (
      <>
        <path fill="var(--isi-kertas)" d={`M63.5 ${y + 1.5}l2.5 6.5 3-5zM76.5 ${y + 1.5}l-2.5 6.5-3-5z`} />
        {senyum}
      </>
    );
  if (jenis === 'lidah')
    return (
      <>
        <path fill="var(--isi-merah)" d={`M66 ${y + 2.5}h8v5c0 5-8 5-8 0z`} />
        {senyum}
      </>
    );
  if (jenis === 'nyengir')
    return (
      <>
        <path fill="#fff" stroke={tinta} strokeWidth="3" strokeLinejoin="round" d={`M56 ${y - 2}h28c0 9-6 13-14 13s-14-4-14-13z`} />
        <path {...garis} strokeWidth="2" d={`M63 ${y - 1}v10M70 ${y - 1}v12M77 ${y - 1}v10`} />
      </>
    );
  if (jenis === 'kumis')
    return (
      <>
        <path fill={tinta} d={`M70 ${y}c-4-5-11-5-14 0-2 3-6 3-8 1 1 8 17 10 22 3 5 7 21 5 22-3-2 2-6 2-8-1-3-5-10-5-14 0z`} />
        <path {...garis} strokeWidth="2.8" d={`M66 ${y + 9}c2 2 6 2 8 0`} />
      </>
    );
  if (jenis === 'zigzag') return <path {...garis} strokeWidth="3.4" d={`M57 ${y + 1}l5 5 5-6 5 6 5-6 5 6 3-4`} />;
  if (jenis === 'permen')
    return (
      <g className="permen">
        <circle fill="var(--isi-merah)" cx="74" cy={y + 5} r="10" />
        <ellipse fill="#fff" opacity=".7" cx="70.5" cy={y + 1} rx="3" ry="2" />
      </g>
    );
  if (jenis === 'o') return <ellipse fill={tinta} cx="70" cy={y + 2} rx="4" ry="4.8" />;
  return senyum;
}

const TITIK = [[50, 100, 5], [88, 104, 6], [96, 84, 4], [44, 78, 4], [58, 116, 4], [84, 46, 3.5], [52, 44, 4]] as const;

function Corak({ jenis, id }: { jenis: Wujud['corak']; id: string }) {
  if (jenis === 'polos') return null;
  if (jenis === 'galaksi')
    return (
      <g clipPath={`url(#${id})`}>
        <ellipse fill="var(--m2)" opacity=".4" cx="52" cy="104" rx="40" ry="18" transform="rotate(-24 52 104)" />
        <ellipse fill="var(--gambar-biru)" opacity=".35" cx="96" cy="66" rx="34" ry="14" transform="rotate(-24 96 66)" />
        {[[42, 58], [54, 118], [88, 40], [102, 92], [36, 90], [92, 118], [62, 38], [108, 70]].map(([x, y], i) => (
          <circle key={x} className="kelip" style={{ animationDelay: `${i * 0.4}s` }} fill="#fff" cx={x} cy={y} r={i % 3 ? 1.4 : 2.4} />
        ))}
      </g>
    );
  if (jenis === 'lava')
    return (
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="var(--gambar-merah)" strokeWidth="6" d="M26 96l14 6 4 14M40 102l14-6M114 88l-13 8-2 16M101 96l-12-4M40 46l10 8-2 10" />
        <path stroke="var(--gambar-kuning)" strokeWidth="2.6" d="M26 96l14 6 4 14M40 102l14-6M114 88l-13 8-2 16M101 96l-12-4M40 46l10 8-2 10" />
      </g>
    );
  if (jenis === 'sisik' || jenis === 'catur')
    return (
      <g clipPath={`url(#${id})`} opacity=".55">
        {Array.from({ length: 8 }, (_, baris) =>
          Array.from({ length: 10 }, (_, kolom) => {
            const x = 14 + kolom * 13 + (jenis === 'sisik' && baris % 2 ? 6.5 : 0);
            const y = 26 + baris * 13;
            if (jenis === 'catur') return (baris + kolom) % 2 ? null : <rect key={`${baris}${kolom}`} style={gelap} x={x} y={y} width="13" height="13" />;
            return <path key={`${baris}${kolom}`} fill="none" stroke="var(--m-gelap)" strokeWidth="2.6" d={`M${x} ${y}a6.5 6.5 0 0 0 13 0`} />;
          }),
        )}
      </g>
    );
  return (
    <g clipPath={`url(#${id})`}>
      {jenis === 'belang'
        ? [44, 64, 84, 104, 124].map((y) => (
            <path key={y} fill="none" stroke="var(--m-gelap)" strokeWidth="6" strokeLinecap="round" d={`M16 ${y}c10 1 17 4 22 8M124 ${y}c-10 1-17 4-22 8`} />
          ))
        : TITIK.map(([x, y, r]) =>
            jenis === 'totol' ? (
              <circle key={x} style={gelap} cx={x} cy={y} r={r} />
            ) : (
              <path
                key={x}
                fill="var(--isi-kertas)"
                opacity=".85"
                d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
              />
            ),
          )}
    </g>
  );
}

// Digambar dengan tangan di (0, 0), di sisi kanan.
const PEGANGAN: Record<Exclude<Wujud['pegangan'], 'tanpa'>, ReactNode> = {
  boba: (
    <g transform="translate(4 -4) rotate(8)">
      <path {...garis} stroke="var(--gambar-merah)" strokeWidth="4" d="M3-16l4-18" />
      <path fill="var(--isi-kertas)" d="M-11-16h24l-3 32c0 3-2 4-4 4h-10c-2 0-4-1-4-4z" />
      <path fill="var(--isi-oranye)" d="M-10-8h22l-2 24c0 3-2 4-4 4h-10c-2 0-4-1-4-4z" />
      <path style={dua} d="M-13-20h28v5h-28z" />
      {[[-4, 14], [2, 16], [7, 13], [-1, 10], [5, 8]].map(([x, y]) => (
        <circle key={`${x}`} fill={tinta} cx={x} cy={y} r="2.4" />
      ))}
    </g>
  ),
  tongkat: (
    <g transform="rotate(18)">
      <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="5" d="M0 18v-42" />
      <path className="kelip" fill="var(--isi-kuning)" d="M0-52l4.5 9.5 10.5 1.3-7.7 7.2 2 10.4L0-28.7l-9.3 5.1 2-10.4-7.7-7.2 10.5-1.3z" />
    </g>
  ),
  payung: (
    <g transform="rotate(10)">
      <path {...garis} strokeWidth="4" d="M0-40v56c0 7 9 7 9 1" />
      <path style={dua} d="M-30-30c2-20 14-30 30-30s28 10 30 30c-5-5-11-5-15 0-5-5-10-5-15 0-5-5-10-5-15 0-4-5-10-5-15 0z" />
      <path style={duaGelap} d="M-10-32c1-14 5-24 10-28 5 4 9 14 10 28-3-2-7-2-10 2-3-4-7-4-10-2z" />
    </g>
  ),
  tinju: <path fill="var(--isi-merah)" d="M-8-4c-4-14 6-22 16-20 11 2 15 11 12 20-1 5-4 8-8 9v7H-4V5c-2-2-3-5-4-9z" />,
  capit: (
    <>
      <path {...garis} stroke="var(--gambar-merah)" strokeWidth="8" d="M-6 6l8-6" />
      <path fill="var(--isi-merah)" d="M-2-2c-4-14 4-26 16-28-3 8-2 12 1 16 5-1 8-4 11-10 6 14-2 28-16 28-6 0-10-2-12-6z" />
    </>
  ),
  gitar: (
    <g transform="translate(-10 8) rotate(-38)">
      <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="5" d="M8 0h38" />
      <path fill={tinta} d="M44-5h10v10H44z" />
      <path style={dua} d="M-20 0c0-12 10-15 17-9 5 3 8 1 12 2 6 3 6 11 0 14-4 1-7-1-12 2-7 6-17 3-17-9z" />
      <circle fill={tinta} cx="-3" cy="0" r="4" />
      <path {...garis} stroke="var(--color-kertas)" strokeWidth="1.4" d="M-13-1.5h58M-13 1.5h58" />
    </g>
  ),
};

/** Sarung tinju dan capit dipakai di dua tangan, yang lain di satu tangan. */
function Pegangan({ jenis, bahu, y }: { jenis: Exclude<Wujud['pegangan'], 'tanpa'>; bahu: number; y: number }) {
  const kembar = jenis === 'tinju' || jenis === 'capit';
  return (
    <>
      <g transform={`translate(${70 - bahu - 6} ${y + 14}) scale(-1 1)`}>{PEGANGAN[jenis]}</g>
      {kembar && <g transform={`translate(${70 + bahu + 6} ${y + 14})`}>{PEGANGAN[jenis]}</g>}
    </>
  );
}

const UKURAN: Record<Tahap, { badan: number; kepala: number }> = {
  telur: { badan: 1, kepala: 0 },
  bayi: { badan: 0.68, kepala: 0.62 },
  remaja: { badan: 0.85, kepala: 0.85 },
  dewasa: { badan: 1, kepala: 1 },
  bermahkota: { badan: 1, kepala: 1 },
};

type Isi = { wujud: Wujud; tahap: Exclude<Tahap, 'telur'>; id: string; hiasan?: NamaHiasan | null };

/** Satu makhluk, dirangkai dari bagian-bagiannya. Bayi belum bersayap dan berekor. */
export function GambarMakhluk({ wujud, tahap, id, hiasan }: Isi) {
  const bentuk = BENTUK[wujud.badan];
  const ukuran = UKURAN[tahap];
  const lengkap = tahap === 'dewasa' || tahap === 'bermahkota';
  const melayang = wujud.badan === 'hantu' || wujud.badan === 'ufo';
  return (
    <g transform={`translate(70 132) scale(${ukuran.badan}) translate(-70 -132)`}>
      <ellipse fill="var(--color-tinta)" opacity=".18" cx="70" cy="132" rx={bentuk.bahu + 12} ry="6" />
      <clipPath id={id}>{bentuk.badan}</clipPath>
      <g className={melayang ? 'melayang-makhluk' : 'napas-makhluk'}>
        {hiasan === 'jubah' && <Jubah bahu={bentuk.bahu} y={bentuk.leher} />}
        {lengkap && wujud.sayap !== 'tanpa' && <Sayap jenis={wujud.sayap} bahu={bentuk.bahu} y={bentuk.leher} />}
        {tahap !== 'bayi' && wujud.ekor !== 'tanpa' && (
          <g className="kibas" style={{ transformOrigin: `${70 + bentuk.bahu}px 116px` }}>
            <g transform={`translate(${70 + bentuk.bahu - 4} 114)`}>{EKOR[wujud.ekor]}</g>
          </g>
        )}
        {bentuk.belakang}
        {wujud.kepala === 'kelinci' && <Hiasan jenis="kelinci" y={bentuk.atas} besar={ukuran.kepala} />}
        {bentuk.badan}
        <Corak jenis={wujud.corak} id={id} />
        {/* Bayangan di bagian bawah badan, supaya terlihat bulat. */}
        <rect clipPath={`url(#${id})`} fill="var(--isi-teduh)" width="140" height="140" />
        {bentuk.depan}
        {wujud.kepala !== 'kelinci' && hiasan !== 'toga' && <Hiasan jenis={wujud.kepala} y={bentuk.atas} besar={ukuran.kepala} />}
        <ellipse fill="var(--isi-merah)" opacity=".5" cx={70 - bentuk.jarakMata - 9} cy={bentuk.mata + 12} rx="5.5" ry="3.3" />
        <ellipse fill="var(--isi-merah)" opacity=".5" cx={70 + bentuk.jarakMata + 9} cy={bentuk.mata + 12} rx="5.5" ry="3.3" />
        {/* Mata tunggal lebih besar, jadi dinaikkan supaya tidak menabrak moncong atau paruh. */}
        <Mata jenis={wujud.mata} y={bentuk.mata - (wujud.mata === 'satu' ? 6 : 0)} jarak={bentuk.jarakMata} />
        <Mulut jenis={wujud.mulut} y={bentuk.mulut} paruh={bentuk.paruh} />
        {tahap !== 'bayi' && wujud.pegangan !== 'tanpa' && <Pegangan jenis={wujud.pegangan} bahu={bentuk.bahu} y={bentuk.leher} />}
        {hiasan && hiasan !== 'jubah' && <Aksesori nama={hiasan} wujud={wujud} bentuk={bentuk} />}
        {tahap === 'bermahkota' && <Mahkota y={bentuk.atas} />}
      </g>
    </g>
  );
}

const Jubah = ({ bahu, y }: { bahu: number; y: number }) => (
  <path fill="var(--isi-merah)" d={`M${70 - bahu + 4} ${y - 8}h${bahu * 2 - 8}l18 ${132 - y}c-12 8-20-2-28 2s-14 4-22 0-16 4-28-2z`} />
);

type Letak = Pick<Bentuk, 'atas' | 'mata' | 'jarakMata' | 'leher' | 'bahu'>;

function Aksesori({ nama, wujud, bentuk }: { nama: Exclude<NamaHiasan, 'jubah'>; wujud: Pick<Wujud, 'mata'>; bentuk: Letak }) {
  const { atas, mata, jarakMata, leher, bahu } = bentuk;
  if (nama === 'kacamata') {
    const kaca = { fill: 'var(--gambar-biru)', fillOpacity: 0.3, stroke: tinta, strokeWidth: 3.5 };
    if (wujud.mata === 'satu') return <circle {...kaca} cx="70" cy={mata - 7} r="17" />;
    return (
      <>
        <circle {...kaca} cx={70 - jarakMata} cy={mata} r="12" />
        <circle {...kaca} cx={70 + jarakMata} cy={mata} r="12" />
        <path {...garis} strokeWidth="3.5" d={`M${70 - jarakMata + 12} ${mata - 2}q${jarakMata - 12}-4 ${2 * (jarakMata - 12)} 0`} />
      </>
    );
  }
  if (nama === 'pita')
    return (
      <g transform={`translate(70 ${leher + 1})`}>
        <path fill="var(--isi-merah)" d="M0 0C-8-10-20-11-20-7v14c0 4 12 3 20-7zM0 0C8-10 20-11 20-7V7C20 11 8 10 0 0z" />
        <circle fill="var(--isi-kuning)" r="4.5" />
      </g>
    );
  if (nama === 'syal')
    return (
      <g transform={`translate(70 ${leher - 2})`}>
        <path fill="var(--isi-kuning)" d="M12 2h13l4 26-13 3z" />
        <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="3" d="M15 20l13-2" />
        <rect fill="var(--isi-kuning)" x={-bahu + 1} y="-6" width={bahu * 2 - 2} height="13" rx="6.5" />
        <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="3" d={`M${-bahu + 12}-5v11M-6-5V6M${bahu - 14}-5v11`} />
      </g>
    );
  if (nama === 'headphone')
    return (
      <>
        <path {...garis} strokeWidth="5" d={`M${70 - bahu + 1} ${mata}C${70 - bahu} ${atas - 12} ${70 + bahu} ${atas - 12} ${70 + bahu - 1} ${mata}`} />
        <rect fill="var(--isi-ungu)" x={70 - bahu - 7} y={mata - 7} width="13" height="22" rx="6" />
        <rect fill="var(--isi-ungu)" x={70 + bahu - 6} y={mata - 7} width="13" height="22" rx="6" />
      </>
    );
  return (
    <g transform={`translate(70 ${atas - 2})`}>
      <path fill="var(--color-redup)" d="M-17-3h34V8c-10 6-24 6-34 0z" />
      <path fill={tinta} d="M0-20L38-6 0 8-38-6z" />
      <path {...garis} stroke="var(--gambar-kuning)" strokeWidth="3" d="M0-6l27 5v13" />
      <circle fill="var(--isi-kuning)" cx="27" cy="14" r="4" />
    </g>
  );
}


/** Potongan gambar untuk toko: satu hiasan tanpa makhluknya. */
const BINGKAI_HIASAN: Record<NamaHiasan, string> = {
  kacamata: '32 47 76 50',
  pita: '40 42 60 50',
  syal: '30 50 80 56',
  headphone: '24 42 92 56',
  jubah: '20 34 100 106',
  toga: '26 42 88 56',
};

export const IkonHiasan = ({ nama, className = '' }: { nama: NamaHiasan; className?: string }) => (
  <svg aria-hidden="true" viewBox={BINGKAI_HIASAN[nama]} className={className}>
    {nama === 'jubah' ? (
      <Jubah bahu={30} y={50} />
    ) : (
      <Aksesori nama={nama} wujud={{ mata: 'dua' }} bentuk={{ atas: 70, mata: 72, jarakMata: 17, leher: 66, bahu: 34 }} />
    )}
  </svg>
);

type IsiSvg = { makhluk: Pick<Makhluk, 'benih' | 'hiasan'>; tahap: Tahap; retak?: 0 | 1 | 2; className?: string };

/** Makhluk atau telurnya sebagai satu gambar. */
export function SvgMakhluk({ makhluk, tahap, retak, className = '' }: IsiSvg) {
  const id = useId();
  const wujud = wujudDari(makhluk);
  return (
    <svg aria-hidden="true" viewBox="0 0 140 140" className={`makhluk overflow-visible ${className}`} style={warnaMakhluk(wujud, id)}>
      <Gradien wujud={wujud} id={id} />
      {tahap === 'telur' ? (
        <GambarTelur wujud={wujud} id={id} retak={retak} />
      ) : (
        <GambarMakhluk wujud={wujud} tahap={tahap} id={id} hiasan={makhluk.hiasan} />
      )}
    </svg>
  );
}

/** Seperti `SvgMakhluk`, dengan tahap dan retakan yang dihitung dari makanannya. */
export function PotretMakhluk({ makhluk, harian, className }: { makhluk: Makhluk; harian: CatatanHarian[]; className?: string }) {
  const { tahap, terisi, butuh, siapMenetas } = tumbuh(makhluk, harian);
  return <SvgMakhluk makhluk={makhluk} tahap={tahap} retak={siapMenetas ? 2 : terisi > butuh / 2 ? 1 : 0} className={className} />;
}

const Hiasan = ({ jenis, y, besar }: { jenis: Wujud['kepala']; y: number; besar: number }) => (
  <g transform={`translate(70 ${y}) scale(${besar})`}>{KEPALA[jenis]}</g>
);

function Sayap({ jenis, bahu, y }: { jenis: Exclude<Wujud['sayap'], 'tanpa'>; bahu: number; y: number }) {
  if (jenis === 'roket')
    return (
      <g>
        {[-1, 1].map((sisi) => (
          <g key={sisi} transform={`translate(${70 + sisi * (bahu + 6)} ${y - 8})`}>
            <path className="api-roket" fill="var(--isi-oranye)" d="M-7 24C-6 38 0 44 0 48c0-4 6-10 7-24z" />
            <path className="api-roket" fill="var(--isi-kuning)" d="M-3.5 24c0 8 3.5 12 3.5 16 0-4 3.5-8 3.5-16z" />
            <path fill="var(--color-redup)" d="M-9 20h18l2 6h-22z" />
            <path fill="var(--isi-kertas)" d="M-10 21V-6c0-10 4-16 10-20 6 4 10 10 10 20v27z" />
            <path fill="var(--isi-merah)" d="M-9.5-10c1-8 5-13 9.5-16 4.5 3 8.5 8 9.5 16z" />
            <circle fill="var(--isi-biru)" cx="0" cy="2" r="4.5" />
          </g>
        ))}
      </g>
    );
  return (
    <>
      <g className="kepak" style={{ transformOrigin: `${70 + bahu - 4}px ${y}px` }}>
        <g transform={`translate(${70 + bahu - 4} ${y})`}>{SAYAP[jenis]}</g>
      </g>
      <g className="kepak kiri" style={{ transformOrigin: `${70 - bahu + 4}px ${y}px` }}>
        <g transform={`translate(${70 - bahu + 4} ${y}) scale(-1 1)`}>{SAYAP[jenis]}</g>
      </g>
    </>
  );
}

const Mahkota = ({ y }: { y: number }) => (
  <g transform={`translate(70 ${y - 34})`} className="ayun-mahkota">
    <path fill="var(--isi-kuning)" d="M-15 8l-3-19 10 8L0-15 8-3l10-8-3 19z" />
    <path fill="var(--isi-oranye)" d="M-15 8h30v5h-30z" />
    <circle fill="var(--isi-merah)" cx="0" cy="0" r="3" />
  </g>
);

/** Telurnya memakai warna dan corak isinya, jadi bisa ditebak-tebak. */
export function GambarTelur({ wujud, id, retak = 0 }: { wujud: Wujud; id: string; /** 0 utuh, 1 mulai retak, 2 siap menetas. */ retak?: 0 | 1 | 2 }) {
  const kulit = <path style={utama} d="M70 34c22 0 38 32 38 58 0 25-16 40-38 40s-38-15-38-40c0-26 16-58 38-58z" />;
  return (
    <>
    <ellipse fill="var(--color-tinta)" opacity=".18" cx="70" cy="132" rx="34" ry="6" />
    <g className={retak === 2 ? 'telur-gelisah' : 'telur'}>
      <clipPath id={id}>{kulit}</clipPath>
      {kulit}
      <g clipPath={`url(#${id})`}>
        {wujud.corak === 'belang' || wujud.corak === 'polos' ? (
          <path fill="none" stroke="var(--m2)" strokeWidth="10" d="M28 88l11-11 11 11 11-11 11 11 11-11 11 11 11-11 11 11" />
        ) : (
          [[50, 70, 7], [86, 62, 6], [70, 92, 9], [96, 96, 7], [46, 106, 7], [78, 120, 6]].map(([x, y, r]) =>
            wujud.corak === 'bintang' ? (
              <path key={x} fill="var(--isi-kertas)" d={`M${x} ${y! - r!}q${r! * 0.25} ${r! * 0.75} ${r} ${r}q${-r! * 0.75} ${r! * 0.25} ${-r!} ${r}q${-r! * 0.25} ${-r! * 0.75} ${-r!} ${-r!}q${r! * 0.75} ${-r! * 0.25} ${r} ${-r!}z`} />
            ) : (
              <circle key={x} style={dua} cx={x} cy={y} r={r} />
            ),
          )
        )}
      </g>
      <rect clipPath={`url(#${id})`} fill="var(--isi-teduh)" width="140" height="140" />
      <path fill="#fff" opacity=".6" d="M52 54c-6 9-10 20-11 31 6-2 9-19 17-31 3-6-3-6-6 0z" />
      {retak > 0 && <path {...garis} strokeWidth="3.5" d={retak === 2 ? 'M40 78l10 7 6-11 9 13 9-14 8 12 8-10 9 6' : 'M62 48l6 9-5 6 8 8'} />}
    </g>
    </>
  );
}

const lch = (l: number, c: number, h: number) => `oklch(${l.toFixed(3)} ${c} ${((h % 360) + 360) % 360})`;

const NADA = ['m', 'm-gelap', 'm-perut', 'm2', 'm2-gelap'] as const;
type Nada = (typeof NADA)[number];

function nadaMakhluk({ rona, ronaDua, kelangkaan }: Wujud): Record<Nada, [number, number, number]> {
  const ajaib = kelangkaan === 'ajaib';
  return {
    m: [ajaib ? 0.5 : 0.78, ajaib ? 0.16 : 0.13, rona],
    'm-gelap': [ajaib ? 0.4 : 0.66, ajaib ? 0.15 : 0.14, rona - 8],
    'm-perut': [ajaib ? 0.84 : 0.93, 0.06, rona + 40],
    m2: [0.74, 0.155, ronaDua],
    'm2-gelap': [0.59, 0.15, ronaDua - 8],
  };
}

/** Warna makhluk dan gradiennya sebagai variabel CSS, untuk elemen <svg> pembungkusnya. */
export function warnaMakhluk(wujud: Wujud, id: string) {
  const nada = nadaMakhluk(wujud);
  return Object.fromEntries(
    NADA.flatMap((nama) => [
      [`--${nama}`, lch(...nada[nama])],
      [`--isi-${nama}`, `url(#${id}-${nama})`],
    ]),
  ) as React.CSSProperties;
}

/** Cahaya datang dari kiri atas: sisi itu lebih terang dan hangat, sisi lawannya lebih gelap dan dingin. */
export function Gradien({ wujud, id }: { wujud: Wujud; id: string }) {
  const nada = nadaMakhluk(wujud);
  return (
    <defs>
      {NADA.map((nama) => {
        const [l, c, h] = nada[nama];
        return (
          <radialGradient key={nama} id={`${id}-${nama}`} cx=".32" cy=".2" r=".95">
            <stop offset="0" stopColor={lch(Math.min(0.97, l + 0.11), c * 0.8, h + 14)} />
            <stop offset=".45" stopColor={lch(l, c, h)} />
            <stop offset="1" stopColor={lch(l - 0.13, c * 1.05, h - 16)} />
          </radialGradient>
        );
      })}
    </defs>
  );
}
