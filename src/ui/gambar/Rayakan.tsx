import type { CSSProperties } from 'react';
import { Dut } from './Dut';

const WARNA = ['merah', 'kuning', 'hijau', 'biru', 'ungu', 'oranye'];

// Sebarannya tetap, bukan acak, supaya tidak pernah menumpuk di satu sisi.
const SERPIH = Array.from({ length: 22 }, (_, i) => {
  const sudut = Math.PI * (0.08 + (0.84 * ((i * 7) % 22)) / 21);
  const jauh = 90 + ((i * 37) % 80);
  return {
    '--x': `${Math.round(-Math.cos(sudut) * jauh * 1.25)}px`,
    '--y': `${Math.round(-Math.sin(sudut) * jauh)}px`,
    '--putar': `${(i * 97) % 540}deg`,
    background: `var(--gambar-${WARNA[i % WARNA.length]})`,
    animationDelay: `${(i % 5) * 25}ms`,
  } as CSSProperties;
});

/** Dut melompat dengan potongan kertas, di atas pemberitahuan bahwa sebuah tugas sudah dikumpulkan. */
export function Rayakan() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute bottom-full left-6 h-20 w-21">
      <svg viewBox="0 0 104 100" className="absolute inset-0 overflow-visible [clip-path:inset(-2rem_-1rem_0)]">
        <g className="muncul-dut [&_*]:[transform-box:view-box]">
          <Dut kiri="naik" kanan="naik" mata="senang" mulut="tawa" depan="var(--color-nangka)" belakang="var(--color-jambu)" />
        </g>
      </svg>
      {SERPIH.map((gaya, i) => (
        <span key={i} style={gaya} className="ledak absolute top-1/3 left-1/2 h-1.5 w-2.5 rounded-[2px]" />
      ))}
    </div>
  );
}
