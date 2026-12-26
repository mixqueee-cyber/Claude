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

const utama = { fill: 'var(--m)' };
const gelap = { fill: 'var(--m-gelap)' };
const perut = { fill: 'var(--m-perut)' };
const dua = { fill: 'var(--m2)' };
const duaGelap = { fill: 'var(--m2-gelap)' };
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
      <path fill="var(--color-kertas)" d="M-32 8c10 6 54 6 64 0-1 7-63 7-64 0z" opacity=".55" />
      <circle fill="var(--color-kertas)" cx="-14" cy="-7" r="6" />
      <circle fill="var(--color-kertas)" cx="8" cy="-15" r="4.5" />
      <circle fill="var(--color-kertas)" cx="18" cy="-1" r="5" />
    </>
  ),
  bunga: (
    <>
      <path {...garis} stroke="var(--gambar-hijau)" strokeWidth="4.5" d="M0 6V-8" />
      <path fill="var(--gambar-hijau)" d="M0 1c5-9 13-8 16-6-2 6-9 10-16 6z" />
      {[0, 72, 144, 216, 288].map((putar) => (
        <ellipse key={putar} style={dua} cx="0" cy="-28" rx="7" ry="9" transform={`rotate(${putar} 0 -18)`} />
      ))}
      <circle fill="var(--gambar-kuning)" cx="0" cy="-18" r="6" />
    </>
  ),
  unicorn: (
    <>
      <path fill="var(--gambar-kuning)" d="M-9 7L0-32 9 7z" />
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
      <circle fill="var(--color-kertas)" cx="-27.5" cy="-21.5" r="2.2" />
      <circle fill="var(--color-kertas)" cx="22.5" cy="-21.5" r="2.2" />
    </>
  ),
  jambul: <path fill="var(--gambar-merah)" d="M-18 8C-24-6-17-15-10-10-10-23 3-25 5-13 11-20 21-14 16-4c5 1 5 9 2 12-10 3-26 3-36 0z" />,
  hiu: (
    <>
      <path style={dua} d="M-17 8C-13-12-1-25 18-30 11-18 12-4 19 8z" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2.5" d="M-4 0c2-6 5-11 9-15M5 2c1-4 2-7 4-10" />
    </>
  ),
};

// Digambar untuk sisi kanan dengan pangkal di (0, 0), lalu dicerminkan ke kiri.
const SAYAP: Record<Exclude<Wujud['sayap'], 'tanpa' | 'roket'>, ReactNode> = {
  kelelawar: (
    <>
      <path style={dua} d="M-6 6C4-18 20-30 36-32c-3 7-2 12 2 17-7 0-11 3-13 9-6-3-11-1-14 5-4 5-9 8-17 7z" />
      <path {...garis} stroke="var(--m2-gelap)" strokeWidth="2.5" d="M-2 4C8-12 20-24 34-30M0 5c8-5 16-9 24-11" />
    </>
  ),
  burung: (
    <>
      <path fill="var(--color-kertas)" d="M-6 8C-2-12 10-26 30-30c8 0 8 6 3 9 6 0 7 7 1 9 4 2 3 8-3 9 1 4-3 7-8 6-8 6-18 7-29-3z" />
      <path {...garis} stroke="var(--color-abu)" strokeWidth="3" d="M10-6c7-1 14-4 22-9M8 1c7 0 14-1 21-4" />
    </>
  ),
  kupu: (
    <>
      <path style={dua} d="M-6 2C0-24 18-36 31-31c12 5 6 25-11 30 13 0 18 11 11 19C22 27 2 20-6 6z" />
      <circle fill="var(--color-kertas)" opacity=".75" cx="21" cy="-17" r="6" />
      <circle fill="var(--color-kertas)" opacity=".75" cx="19" cy="10" r="4" />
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
      <path fill="var(--gambar-oranye)" d="M17 0C5-6 6-18 14-23c0 5 3 6 5 4 0-7 3-12 8-15-1 8 9 12 8 23 0 9-9 14-18 11z" />
      <path fill="var(--gambar-kuning)" d="M20-2c-6-3-6-9-2-12 2 3 4 2 5-2 4 4 6 7 5 10-1 4-4 5-8 4z" />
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
      <circle fill="var(--color-kertas)" opacity=".5" cx="13" cy="-16" r="3.5" />
    </>
  ),
  colokan: (
    <>
      <path {...garis} strokeWidth="4.5" d="M-8 4c10 6 18 3 18-5s8-9 13-6" />
      <path style={dua} d="M20-17l15-5 6 18-15 5c-5 1-10-14-6-18z" />
      <path {...garis} strokeWidth="3.5" d="M38-17l7-2.5M41-8l7-2.5" />
    </>
  ),
};

function Mata({ jenis, y, jarak }: { jenis: Wujud['mata']; y: number; jarak: number }) {
  const satu = (x: number, dy: number, r: number) => (
    <g key={`${x}${dy}`}>
      <ellipse fill={tinta} cx={x} cy={y + dy} rx={r * 0.84} ry={r} />
      <circle fill="var(--color-kertas)" cx={x + r * 0.3} cy={y + dy - r * 0.38} r={r * 0.32} />
    </g>
  );
  if (jenis === 'satu')
    return (
      <g className="kedip-makhluk">
        <circle fill="var(--color-kertas)" cx="70" cy={y - 1} r="14.5" />
        <circle fill={tinta} cx="70" cy={y} r="8.5" />
        <circle fill="var(--color-kertas)" cx="73" cy={y - 3.5} r="2.8" />
      </g>
    );
  if (jenis === 'ngantuk')
    return <path {...garis} strokeWidth="3.6" d={`M${70 - jarak - 6} ${y}c3 4 9 4 12 0M${70 + jarak - 6} ${y}c3 4 9 4 12 0`} />;
  if (jenis === 'juling')
    return (
      <g className="kedip-makhluk">
        <circle fill="var(--color-kertas)" cx={70 - jarak} cy={y - 1} r="12" />
        <circle fill={tinta} cx={70 - jarak + 2} cy={y} r="6" />
        <circle fill="var(--color-kertas)" cx={70 + jarak} cy={y} r="7.5" />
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
        <path fill="var(--gambar-oranye)" d={`M58 ${y - 3}c6-7 18-7 24 0-4 6-20 6-24 0z`} />
        <path fill="var(--gambar-merah)" d={`M61 ${y + 1}c5 3 13 3 18 0-2 8-16 8-18 0z`} />
      </>
    );
  const senyum = <path {...garis} strokeWidth="3.4" d={`M62 ${y}c4 5 12 5 16 0`} />;
  if (jenis === 'taring')
    return (
      <>
        <path fill="var(--color-kertas)" d={`M63.5 ${y + 1.5}l2.5 6.5 3-5zM76.5 ${y + 1.5}l-2.5 6.5-3-5z`} />
        {senyum}
      </>
    );
  if (jenis === 'lidah')
    return (
      <>
        <path fill="var(--gambar-merah)" d={`M66 ${y + 2.5}h8v5c0 5-8 5-8 0z`} />
        {senyum}
      </>
    );
  if (jenis === 'o') return <ellipse fill={tinta} cx="70" cy={y + 2} rx="4" ry="4.8" />;
  return senyum;
}

const TITIK = [[50, 100, 5], [88, 104, 6], [96, 84, 4], [44, 78, 4], [58, 116, 4], [84, 46, 3.5], [52, 44, 4]] as const;

function Corak({ jenis, id }: { jenis: Wujud['corak']; id: string }) {
  if (jenis === 'polos') return null;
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
                fill="var(--color-kertas)"
                opacity=".85"
                d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
              />
            ),
          )}
    </g>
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
  const melayang = wujud.badan === 'hantu';
  return (
    <g transform={`translate(70 132) scale(${ukuran.badan}) translate(-70 -132)`}>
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
        {bentuk.depan}
        {wujud.kepala !== 'kelinci' && hiasan !== 'toga' && <Hiasan jenis={wujud.kepala} y={bentuk.atas} besar={ukuran.kepala} />}
        <ellipse fill="var(--gambar-merah)" opacity=".5" cx={70 - bentuk.jarakMata - 9} cy={bentuk.mata + 12} rx="5.5" ry="3.3" />
        <ellipse fill="var(--gambar-merah)" opacity=".5" cx={70 + bentuk.jarakMata + 9} cy={bentuk.mata + 12} rx="5.5" ry="3.3" />
        {/* Mata tunggal lebih besar, jadi dinaikkan supaya tidak menabrak moncong atau paruh. */}
        <Mata jenis={wujud.mata} y={bentuk.mata - (wujud.mata === 'satu' ? 6 : 0)} jarak={bentuk.jarakMata} />
        <Mulut jenis={wujud.mulut} y={bentuk.mulut} paruh={bentuk.paruh} />
        {hiasan && hiasan !== 'jubah' && <Aksesori nama={hiasan} wujud={wujud} bentuk={bentuk} />}
        {tahap === 'bermahkota' && <Mahkota y={bentuk.atas} />}
      </g>
    </g>
  );
}

const Jubah = ({ bahu, y }: { bahu: number; y: number }) => (
  <path fill="var(--gambar-merah)" d={`M${70 - bahu + 4} ${y - 8}h${bahu * 2 - 8}l18 ${132 - y}c-12 8-20-2-28 2s-14 4-22 0-16 4-28-2z`} />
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
        <path fill="var(--gambar-merah)" d="M0 0C-8-10-20-11-20-7v14c0 4 12 3 20-7zM0 0C8-10 20-11 20-7V7C20 11 8 10 0 0z" />
        <circle fill="var(--gambar-kuning)" r="4.5" />
      </g>
    );
  if (nama === 'syal')
    return (
      <g transform={`translate(70 ${leher - 2})`}>
        <path fill="var(--gambar-kuning)" d="M12 2h13l4 26-13 3z" />
        <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="3" d="M15 20l13-2" />
        <rect fill="var(--gambar-kuning)" x={-bahu + 1} y="-6" width={bahu * 2 - 2} height="13" rx="6.5" />
        <path {...garis} stroke="var(--gambar-oranye)" strokeWidth="3" d={`M${-bahu + 12}-5v11M-6-5V6M${bahu - 14}-5v11`} />
      </g>
    );
  if (nama === 'headphone')
    return (
      <>
        <path {...garis} strokeWidth="5" d={`M${70 - bahu + 1} ${mata}C${70 - bahu} ${atas - 12} ${70 + bahu} ${atas - 12} ${70 + bahu - 1} ${mata}`} />
        <rect fill="var(--gambar-ungu)" x={70 - bahu - 7} y={mata - 7} width="13" height="22" rx="6" />
        <rect fill="var(--gambar-ungu)" x={70 + bahu - 6} y={mata - 7} width="13" height="22" rx="6" />
      </>
    );
  return (
    <g transform={`translate(70 ${atas - 2})`}>
      <path fill="var(--color-redup)" d="M-17-3h34V8c-10 6-24 6-34 0z" />
      <path fill={tinta} d="M0-20L38-6 0 8-38-6z" />
      <path {...garis} stroke="var(--gambar-kuning)" strokeWidth="3" d="M0-6l27 5v13" />
      <circle fill="var(--gambar-kuning)" cx="27" cy="14" r="4" />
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
    <svg aria-hidden="true" viewBox="0 0 140 140" className={`makhluk overflow-visible ${className}`} style={warnaMakhluk(wujud)}>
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
            <path className="api-roket" fill="var(--gambar-oranye)" d="M-7 24C-6 38 0 44 0 48c0-4 6-10 7-24z" />
            <path className="api-roket" fill="var(--gambar-kuning)" d="M-3.5 24c0 8 3.5 12 3.5 16 0-4 3.5-8 3.5-16z" />
            <path fill="var(--color-redup)" d="M-9 20h18l2 6h-22z" />
            <path fill="var(--color-kertas)" d="M-10 21V-6c0-10 4-16 10-20 6 4 10 10 10 20v27z" />
            <path fill="var(--gambar-merah)" d="M-9.5-10c1-8 5-13 9.5-16 4.5 3 8.5 8 9.5 16z" />
            <circle fill="var(--gambar-biru)" cx="0" cy="2" r="4.5" />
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
    <path fill="var(--gambar-kuning)" d="M-15 8l-3-19 10 8L0-15 8-3l10-8-3 19z" />
    <path fill="var(--gambar-oranye)" d="M-15 8h30v5h-30z" />
    <circle fill="var(--gambar-merah)" cx="0" cy="0" r="3" />
  </g>
);

/** Telurnya memakai warna dan corak isinya, jadi bisa ditebak-tebak. */
export function GambarTelur({ wujud, id, retak = 0 }: { wujud: Wujud; id: string; /** 0 utuh, 1 mulai retak, 2 siap menetas. */ retak?: 0 | 1 | 2 }) {
  const kulit = <path style={utama} d="M70 34c22 0 38 32 38 58 0 25-16 40-38 40s-38-15-38-40c0-26 16-58 38-58z" />;
  return (
    <g className={retak === 2 ? 'telur-gelisah' : 'telur'}>
      <clipPath id={id}>{kulit}</clipPath>
      {kulit}
      <g clipPath={`url(#${id})`}>
        {wujud.corak === 'belang' || wujud.corak === 'polos' ? (
          <path fill="none" stroke="var(--m2)" strokeWidth="10" d="M28 88l11-11 11 11 11-11 11 11 11-11 11 11 11-11 11 11" />
        ) : (
          [[50, 70, 7], [86, 62, 6], [70, 92, 9], [96, 96, 7], [46, 106, 7], [78, 120, 6]].map(([x, y, r]) =>
            wujud.corak === 'bintang' ? (
              <path key={x} fill="var(--color-kertas)" d={`M${x} ${y! - r!}q${r! * 0.25} ${r! * 0.75} ${r} ${r}q${-r! * 0.75} ${r! * 0.25} ${-r!} ${r}q${-r! * 0.25} ${-r! * 0.75} ${-r!} ${-r!}q${r! * 0.75} ${-r! * 0.25} ${r} ${-r!}z`} />
            ) : (
              <circle key={x} style={dua} cx={x} cy={y} r={r} />
            ),
          )
        )}
      </g>
      <path fill="var(--color-kertas)" opacity=".45" d="M52 54c-6 9-10 20-11 31 6-2 9-19 17-31 3-6-3-6-6 0z" />
      {retak > 0 && <path {...garis} strokeWidth="3.5" d={retak === 2 ? 'M40 78l10 7 6-11 9 13 9-14 8 12 8-10 9 6' : 'M62 48l6 9-5 6 8 8'} />}
    </g>
  );
}

const lch = (l: number, c: number, h: number) => `oklch(${l} ${c} ${h})`;

/** Warna makhluk sebagai variabel CSS untuk elemen <svg> pembungkusnya. */
export function warnaMakhluk({ rona, ronaDua, kelangkaan }: Wujud) {
  const ajaib = kelangkaan === 'ajaib';
  return {
    '--m': lch(ajaib ? 0.6 : 0.8, ajaib ? 0.15 : 0.115, rona),
    '--m-gelap': lch(ajaib ? 0.5 : 0.69, ajaib ? 0.15 : 0.125, rona),
    '--m-perut': lch(ajaib ? 0.86 : 0.94, 0.05, (rona + 40) % 360),
    '--m2': lch(0.74, 0.14, ronaDua),
    '--m2-gelap': lch(0.6, 0.14, ronaDua),
  } as React.CSSProperties;
}
