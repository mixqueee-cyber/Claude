import { useState, type ReactNode } from 'react';
import { Dut } from './Dut';

// Semua adegan digambar di kotak 200 x 120, berdiri di garis bawahnya, supaya bisa duduk tepat di tepi lembaran putih.

type NamaAdegan = 'pagi' | 'siang' | 'malam' | 'jadwal' | 'tugas' | 'matkul' | 'kotak-masuk' | 'cari' | 'beres' | 'santai';

/** Gambar pagi, siang, atau malam, mengikuti jam. */
export function adeganWaktu(sekarang: Date): NamaAdegan {
  const jam = sekarang.getHours();
  if (jam >= 4 && jam < 11) return 'pagi';
  return jam >= 11 && jam < 18 ? 'siang' : 'malam';
}

const Bintang = ({ x, y, r = 5, tunda = 0 }: { x: number; y: number; r?: number; tunda?: number }) => (
  <path
    className="kelip fill-kertas"
    style={{ animationDelay: `${tunda}s` }}
    d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
  />
);

const Awan = ({ x, y, besar = 1, kelas = '' }: { x: number; y: number; besar?: number; kelas?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${besar})`}>
    <path className={`fill-kertas ${kelas}`} d="M8 22a9 9 0 0 1 1-18 13 13 0 0 1 24-1 10 10 0 0 1 4 19z" />
  </g>
);

const TopiTidur = () => (
  <g>
    <path className="fill-(--gambar-biru)" d="M17 42C18 20 36 5 58 8c20 3 35 16 40 38-6-9-13-14-21-14 4 4 7 8 8 13z" />
    <path className="fill-none stroke-kertas/45 stroke-[4] [stroke-linecap:round]" d="M34 27c5-7 13-10 21-9" />
    <path className="fill-none stroke-kertas stroke-[10] [stroke-linecap:round]" d="M16 44c20-4 48-3 70 4" />
    <path className="fill-none stroke-abu stroke-[2] [stroke-linecap:round]" d="M16 50c20-4 48-3 69 4" />
    <circle className="fill-kertas" cx="98" cy="49" r="7.5" />
  </g>
);

const ADEGAN: Record<NamaAdegan, () => ReactNode> = {
  pagi: () => (
    <>
      <g className="terbit">
        <g className="putar-lambat [transform-origin:48px_104px]">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} className="stroke-(--gambar-oranye) stroke-[4] [stroke-linecap:round]" d="M48 58v-10" transform={`rotate(${i * 30} 48 104)`} />
          ))}
        </g>
        <circle className="fill-(--gambar-kuning)" cx="48" cy="104" r="38" />
      </g>
      <g transform="translate(84 20)">
        <Dut kanan="depan" mata="buka">
          <g>
            <path className="uap stroke-kertas fill-none stroke-[3] [stroke-linecap:round]" d="M84 62c-3-4 3-6 0-10M92 62c-3-4 3-6 0-10" />
            <path className="fill-(--gambar-merah)" d="M77 67h21v13c0 5-3 8-8 8h-5c-5 0-8-3-8-8z" />
            <path className="stroke-(--gambar-merah) fill-none stroke-[3.5]" d="M98 71c7-1 7 10 0 9" />
          </g>
        </Dut>
      </g>
    </>
  ),
  siang: () => (
    <>
      <circle className="fill-(--gambar-kuning)" cx="70" cy="40" r="17" />
      <Awan x={12} y={36} besar={1.15} kelas="melayang" />
      <Awan x={64} y={72} besar={0.7} kelas="melayang balik" />
      <g transform="translate(94 20)">
        <Dut kanan="lambai" mulut="tawa" />
      </g>
    </>
  ),
  malam: () => (
    <>
      <path className="fill-(--gambar-kuning)" d="M54 26a27 27 0 1 0 22 42 24 24 0 0 1-22-42z" />
      <Bintang x={22} y={28} />
      <Bintang x={78} y={22} r={6.5} tunda={0.8} />
      <Bintang x={14} y={84} r={4} tunda={1.6} />
      <g transform="translate(90 20)">
        <Dut belakang="var(--color-telang)">
          <TopiTidur />
        </Dut>
      </g>
    </>
  ),
  jadwal: () => (
    <>
      <Jam />
      <g transform="translate(94 20)">
        <Dut kiri="naik" mulut="senyum" belakang="var(--color-nangka)" />
      </g>
    </>
  ),
  tugas: () => (
    <>
      <g transform="rotate(-6 46 76)">
        <path className="fill-kertas" d="M18 30h44l14 14v76H18z" />
        <path className="fill-abu" d="M62 30l14 14H62z" />
        {[54, 74, 94].map((y, i) => (
          <g key={y}>
            <rect className="fill-none stroke-tinta stroke-[2.5]" x="27" y={y - 6} width="11" height="11" rx="2.5" />
            <path className="stroke-garis stroke-[4] [stroke-linecap:round]" d={`M46 ${y}h${[20, 16, 20][i]}`} />
            {i < 2 && (
              <path
                className="coret stroke-(--gambar-hijau) fill-none stroke-[4] [stroke-linecap:round] [stroke-linejoin:round]"
                style={{ animationDelay: `${0.5 + i * 0.35}s` }}
                pathLength={1}
                d={`M28 ${y - 1}l5 5 9-12`}
              />
            )}
          </g>
        ))}
      </g>
      <g transform="translate(92 20)">
        <Dut kiri="naik" mata="buka" belakang="var(--color-nangka)">
          <g className="goyang [transform-origin:4px_44px]">
            <g transform="rotate(-24 4 44)">
              <path className="fill-(--gambar-kuning)" d="M-2 14h12v44H-2z" />
              <path className="fill-(--gambar-oranye)" d="M6 14h4v44H6z" />
              <path className="fill-(--gambar-merah)" d="M-2 14v-5c0-3 2-5 6-5s6 2 6 5v5z" />
              <path className="fill-kertas" d="M-2 58h12L4 70z" />
              <path className="fill-tinta" d="M1.6 65h4.8L4 70z" />
            </g>
          </g>
        </Dut>
      </g>
    </>
  ),
  matkul: () => (
    <>
      <Buku x={40} y={102} lebar={122} warna="var(--gambar-biru)" />
      <Buku x={54} y={84} lebar={104} warna="var(--gambar-merah)" />
      <Buku x={46} y={66} lebar={100} warna="var(--gambar-kuning)" />
      <g transform="translate(58 -2) scale(.72)">
        <Dut kaki="duduk" kanan="lambai" mulut="tawa" belakang="var(--color-jambu)" />
      </g>
      <g transform="rotate(9 176 96)">
        <path className="fill-(--gambar-ungu)" d="M168 60h15v60h-15z" />
        <path className="stroke-kertas stroke-[3]" d="M172 72h7M172 78h7" />
      </g>
    </>
  ),
  'kotak-masuk': () => (
    <>
      <path className="stroke-tinta/35 fill-none stroke-[2.5] [stroke-dasharray:1_8] [stroke-linecap:round]" d="M4 62C22 18 52 14 62 38S42 66 40 48 66 20 92 44" />
      <g className="terbang">
        <path className="fill-kertas" d="M-13-9L15 0-13 9l5-9z" />
        <path className="fill-tinta/20" d="M-8 0h23L-13 9z" />
      </g>
      <g transform="translate(92 20)">
        <Dut kiri="naik" kanan="naik" mulut="kaget" belakang="var(--color-nangka)" />
      </g>
      <path className="fill-(--gambar-merah)" d="M20 88h58l8 32H12z" />
      <path className="fill-tinta/25" d="M24 88h50l2 9H22z" />
      <path className="fill-kertas" d="M29 80h40v17H29z" transform="rotate(-3 49 88)" />
      <path className="fill-(--gambar-merah)" d="M12 97h22l4 8h22l4-8h22v23H12z" />
    </>
  ),
  cari: () => (
    <g transform="translate(50 20)">
      <Dut kanan="depan" mulut="kaget" depan="var(--color-nangka)" belakang="var(--color-jambu)">
        <g className="cari-cari">
          <path className="garis-dut stroke-[6]!" d="M79 79l11 12" />
          <circle className="fill-langit stroke-tinta stroke-[4.5]" cx="67" cy="65" r="17" />
          <ellipse className="fill-tinta" cx="67" cy="65" rx="7" ry="9.4" />
          <circle className="fill-kertas" cx="70" cy="60.5" r="2.8" />
        </g>
      </Dut>
    </g>
  ),
  beres: () => (
    <>
      {[
        [26, 40, 20, 'merah'], [44, 16, -30, 'biru'], [70, 6, 50, 'kuning'], [132, 8, 15, 'hijau'], [160, 22, -40, 'ungu'], [178, 48, 30, 'oranye'], [18, 74, -15, 'hijau'], [184, 80, 60, 'merah'],
      ].map(([x, y, putar, warna], i) => (
        <rect
          key={i}
          className="serpih"
          style={{ fill: `var(--gambar-${warna})`, animationDelay: `${i * 0.12}s` }}
          x={x}
          y={y}
          width="9"
          height="5.5"
          rx="1.5"
          transform={`rotate(${putar} ${x} ${y})`}
        />
      ))}
      <g transform="translate(48 20)" >
        <g className="lompat">
          <Dut kiri="naik" kanan="naik" mata="senang" mulut="tawa" depan="var(--color-nangka)" belakang="var(--color-jambu)" />
        </g>
      </g>
    </>
  ),
  santai: () => (
    <>
      <g className="fill-none stroke-tinta stroke-[3.5] [stroke-linecap:round] [stroke-linejoin:round]">
        <path className="zzz" d="M150 44h10l-10 12h10" />
        <path className="zzz" style={{ animationDelay: '.6s' }} d="M168 22h13l-13 15h13" />
      </g>
      <g transform="translate(44 20)">
        <Dut mata="pejam" depan="var(--color-nangka)" belakang="var(--color-ubi)">
          <TopiTidur />
        </Dut>
      </g>
    </>
  ),
};

function Buku({ x, y, lebar, warna }: { x: number; y: number; lebar: number; warna: string }) {
  return (
    <g>
      <rect style={{ fill: warna }} x={x} y={y} width={lebar} height="18" rx="4" />
      <path className="fill-kertas" d={`M${x + 10} ${y + 4}h${lebar - 10}v10h${-(lebar - 10)}z`} />
      <path className="stroke-garis stroke-[1.5]" d={`M${x + 12} ${y + 9}h${lebar - 14}`} />
    </g>
  );
}

/** Jarumnya menunjukkan jam yang sebenarnya. */
function Jam() {
  const kini = new Date();
  const menit = kini.getMinutes();
  return (
    <g>
      <path className="stroke-tinta fill-none stroke-[3.5] [stroke-linecap:round]" d="M52 8v14" />
      <circle className="fill-(--gambar-merah)" cx="52" cy="56" r="37" />
      <circle className="fill-kertas" cx="52" cy="56" r="29" />
      {[0, 90, 180, 270].map((putar) => (
        <path key={putar} className="stroke-tinta/40 stroke-[3] [stroke-linecap:round]" d="M52 32v3" transform={`rotate(${putar} 52 56)`} />
      ))}
      <g className="stroke-tinta stroke-[4] [stroke-linecap:round]">
        <path d="M52 56v-13" transform={`rotate(${(kini.getHours() % 12) * 30 + menit / 2} 52 56)`} />
        <path d="M52 56v-20" transform={`rotate(${menit * 6} 52 56)`} />
      </g>
      <path className="detik stroke-(--gambar-merah) stroke-[2] [stroke-linecap:round] [transform-origin:52px_56px]" d="M52 60v-25" />
      <circle className="fill-tinta" cx="52" cy="56" r="3.2" />
    </g>
  );
}

/**
 * Gambar kecil dengan Dut. Hanya hiasan, jadi tidak dibacakan pembaca layar. Gerakannya berhenti sendiri setelah
 * belasan detik supaya tidak menghabiskan baterai, dan mulai lagi kalau gambarnya diketuk.
 */
export function Adegan({ nama, className = '' }: { nama: NamaAdegan; className?: string }) {
  const [ulang, setUlang] = useState(0);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 120"
      onClick={() => setUlang(ulang + 1)}
      className={`adegan overflow-visible [clip-path:inset(-2rem_-2rem_0)] ${className}`}
    >
      <g key={ulang} className={ulang > 0 ? 'kejut' : undefined}>
        {ADEGAN[nama]()}
      </g>
    </svg>
  );
}
