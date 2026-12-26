/** Paha ayam: makanan makhluk. */
export const GambarMakanan = ({ className = 'size-6' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className={`shrink-0 overflow-visible ${className}`}>
    <path fill="var(--isi-kertas)" stroke="#aeb8dc" strokeWidth="1.2" d="M22 24l5 5-11 11c1 5-4 8-7 5-1-1-1-2-1-3-1 0-2 0-3-1-3-3 0-8 5-7z" />
    <path fill="var(--isi-oranye)" d="M27 7c8-5 17-2 18 7 1 10-8 20-18 21-5 0-9-3-9-8 0-8 3-15 9-20z" />
    <path fill="#8a3b12" opacity=".22" d="M45 13c1 11-8 21-18 22-5 0-8-2-9-6 10 3 23-4 27-16z" />
    <path fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" d="M24 17c2-4 5-6 9-7" />
  </svg>
);

export const GambarKoin = ({ className = 'size-6' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className={`shrink-0 overflow-visible ${className}`}>
    <circle fill="#c98a1b" cx="24" cy="26" r="20" />
    <circle fill="var(--isi-kuning)" cx="24" cy="23" r="20" />
    <circle fill="none" stroke="#c98a1b" strokeOpacity=".55" strokeWidth="2.5" cx="24" cy="23" r="15" />
    <path fill="#b8770f" opacity=".85" d="M15 18c0-2 1-3 3-3h4l3 3h6c2 0 3 1 3 3v8c0 2-1 3-3 3H18c-2 0-3-1-3-3z" />
    <path fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" d="M10 17c2-5 6-8 11-9" />
  </svg>
);

/** Pulau kecil tempat makhluk berdiri. Permukaannya di y = 26. */
export const Pulau = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 240 120" className={`overflow-visible ${className}`}>
    <defs>
      <linearGradient id="tanah-pulau" x1="0" y1="0" x2=".25" y2="1">
        <stop offset="0" stopColor="#d79a78" />
        <stop offset=".55" stopColor="#b0705f" />
        <stop offset="1" stopColor="#7d4a58" />
      </linearGradient>
      <radialGradient id="rumput-pulau" cx=".35" cy=".1" r="1">
        <stop offset="0" stopColor="#d3f59f" />
        <stop offset=".5" stopColor="#93d97c" />
        <stop offset="1" stopColor="#53b27b" />
      </radialGradient>
    </defs>
    <path fill="url(#tanah-pulau)" d="M16 34c2 22 20 30 32 42 9 9 14 28 28 32 12 3 14-12 26-10 13 3 14 20 28 18 15-3 14-24 28-34 16-11 56-18 66-48z" />
    <path fill="#fff" opacity=".18" d="M34 50c6 12 16 16 24 26-2-12-10-20-24-26zM96 62c4 8 8 14 8 24 5-9 2-19-8-24z" />
    <ellipse fill="#e9b894" cx="146" cy="72" rx="8" ry="5" opacity=".55" />
    <ellipse fill="#e9b894" cx="78" cy="84" rx="6" ry="4" opacity=".5" />
    <path fill="#4aa574" d="M10 30c0 12 8 18 16 14 4 8 14 8 18 0 6 10 18 9 22-1 6 12 20 11 25 0 6 12 21 12 27 0 5 11 19 12 25 0 5 10 17 10 22 0 5 8 15 8 19 0 8 5 46 2 46-13z" />
    <ellipse fill="url(#rumput-pulau)" cx="120" cy="26" rx="112" ry="20" />
    <g>
      <path fill="none" stroke="#3f9468" strokeWidth="2.5" strokeLinecap="round" d="M34 22l-3-9M38 22l2-10M196 18l-2-9M200 19l4-8" />
      <path fill="var(--isi-kertas)" d="M208 24c0-6 8-6 8 0v7h-8z" />
      <path fill="var(--isi-merah)" d="M200 24c0-12 24-12 24 0 0 3-24 3-24 0z" />
      <circle fill="#fff" cx="208" cy="19" r="2" />
      <circle fill="#fff" cx="216" cy="21" r="1.5" />
      <circle fill="var(--isi-kuning)" cx="31" cy="12" r="3.5" />
      <circle fill="var(--isi-ungu)" cx="41" cy="11" r="3.5" />
    </g>
  </svg>
);
