const WARNA = {
  merah: [0.72, 0.145, 12],
  kuning: [0.86, 0.14, 90],
  hijau: [0.75, 0.115, 162],
  biru: [0.74, 0.105, 242],
  ungu: [0.72, 0.115, 306],
  oranye: [0.79, 0.13, 58],
} as const;

const lch = (l: number, c: number, h: number) => `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h})`;

/**
 * Isian bergradien yang dipakai semua gambar, sebagai `var(--isi-merah)` dan seterusnya. Dipasang sekali di akar
 * aplikasi. Cahayanya selalu dari kiri atas, supaya semua gambar terasa berada di satu tempat.
 */
export function Isian() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute size-0">
      <defs>
        {Object.entries(WARNA).map(([nama, [l, c, h]]) => (
          <radialGradient key={nama} id={`isi-${nama}`} cx=".32" cy=".18" r="1">
            <stop offset="0" stopColor={lch(Math.min(0.96, l + 0.1), c * 0.78, h + 12)} />
            <stop offset=".42" stopColor={lch(l, c, h)} />
            <stop offset="1" stopColor={lch(l - 0.14, c * 1.06, h - 14)} />
          </radialGradient>
        ))}
        <radialGradient id="isi-kertas" cx=".35" cy=".15" r="1.05">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#f6f7ff" />
          <stop offset="1" stopColor="#ccd4f0" />
        </radialGradient>
        <linearGradient id="isi-teduh" x1=".3" y1="0" x2=".62" y2="1">
          <stop offset=".5" stopColor="#1c1f55" stopOpacity="0" />
          <stop offset="1" stopColor="#1c1f55" stopOpacity=".3" />
        </linearGradient>
      </defs>
    </svg>
  );
}
