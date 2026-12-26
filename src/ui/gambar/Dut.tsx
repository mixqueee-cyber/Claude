import type { ReactNode } from 'react';

type Mata = 'buka' | 'pejam' | 'senang';
type Mulut = 'senyum' | 'tawa' | 'kaget' | 'datar';
type Lengan = 'turun' | 'naik' | 'lambai' | 'depan';

export type IsiDut = {
  mata?: Mata;
  mulut?: Mulut;
  kiri?: Lengan;
  kanan?: Lengan;
  /** Warna map depan dan belakang. Di atas lembaran putih, `depan` tidak boleh putih. */
  depan?: string;
  belakang?: string;
  kaki?: 'berdiri' | 'duduk' | 'tanpa';
  /** Benda yang dipegang atau dipakai, digambar di atas badan. */
  children?: ReactNode;
};

const LENGAN_KIRI: Record<Lengan, string> = {
  turun: 'M10 66C3 70 1 76 3 82',
  naik: 'M10 62C2 57 0 48 3 40',
  lambai: 'M10 62C2 57 0 48 3 40',
  depan: 'M12 70C12 79 19 83 27 81',
};
const LENGAN_KANAN: Record<Lengan, string> = {
  turun: 'M94 66C101 70 103 76 101 82',
  naik: 'M94 62C102 57 104 48 101 40',
  lambai: 'M94 62C103 58 106 49 104 40',
  depan: 'M92 70C92 79 85 83 77 81',
};

const BADAN =
  'M10 49c0-8 4-12 11-12h21c5 0 6 3 8 7 1 2 3 3 6 3h26c8 0 12 4 12 11 2 12 2 18-1 26-1 5-5 7-11 7H20c-7 0-10-3-11-8-3-11-2-22 1-34z';

/** Dut, si map gendut dari ikon aplikasi. Digambar di kotak 104 x 100 dengan telapak kaki di y = 99. */
export function Dut({
  mata = 'buka',
  mulut = 'senyum',
  kiri = 'turun',
  kanan = 'turun',
  depan = 'var(--isi-kertas)',
  belakang = 'var(--color-jambu)',
  kaki = 'berdiri',
  children,
}: IsiDut) {
  return (
    <g>
      {kaki === 'berdiri' && <ellipse className="fill-tinta opacity-20" cx="52" cy="99" rx="44" ry="4.5" />}
      {kaki !== 'tanpa' && (
        <g className="garis-dut">
          <path className={kaki === 'duduk' ? 'ayun-kiri' : undefined} d={kaki === 'duduk' ? 'M37 88c0 7-1 10-2 15h-6' : 'M38 88v10h-6'} />
          <path className={kaki === 'duduk' ? 'ayun-kanan' : undefined} d={kaki === 'duduk' ? 'M66 88c0 7 1 10 2 15h6' : 'M66 88v10h6'} />
        </g>
      )}
      <g className="napas">
        <path className="garis-dut" d={LENGAN_KIRI[kiri]} />
        <path className={`garis-dut ${kanan === 'lambai' ? 'lambai' : ''}`} d={LENGAN_KANAN[kanan]} />
        <path fill={belakang} d="M13 36c0-6 3-9 9-9h28l5-8c2-4 5-5 9-5h16c7 0 10 3 10 10v50H13z" />
        <path fill="var(--isi-teduh)" d="M13 36c0-6 3-9 9-9h28l5-8c2-4 5-5 9-5h16c7 0 10 3 10 10v50H13z" />
        <path
          fill={depan}
          d={BADAN}
        />
        <path fill="var(--isi-teduh)" d={BADAN} />
        <ellipse className="fill-(--isi-merah) opacity-55" cx="27" cy="74" rx="6" ry="3.6" />
        <ellipse className="fill-(--isi-merah) opacity-55" cx="77" cy="74" rx="6" ry="3.6" />
        <Mata bentuk={mata} />
        <Mulut bentuk={mulut} />
        {children}
      </g>
    </g>
  );
}

function Mata({ bentuk }: { bentuk: Mata }) {
  if (bentuk === 'pejam') return <path className="garis-dut tipis" d="M33 65c2 3 7 3 9 0M62 65c2 3 7 3 9 0" />;
  if (bentuk === 'senang') return <path className="garis-dut tipis" d="M33 67c2-6 7-6 9 0M62 67c2-6 7-6 9 0" />;
  return (
    <g className="kedip">
      {[37.5, 66.5].map((x) => (
        <g key={x}>
          <ellipse className="fill-tinta" cx={x} cy="65" rx="4.2" ry="5.6" />
          <circle className="fill-kertas" cx={x + 1.5} cy="62.8" r="1.6" />
        </g>
      ))}
    </g>
  );
}

function Mulut({ bentuk }: { bentuk: Mulut }) {
  if (bentuk === 'tawa')
    return (
      <>
        <path className="fill-tinta" d="M45 72h14c0 6-3 9.5-7 9.5S45 78 45 72z" />
        <path className="fill-(--isi-merah)" d="M48 79.4c2-2.4 6-2.4 8 0-1 1.4-2.4 2.1-4 2.1s-3-.7-4-2.1z" />
      </>
    );
  if (bentuk === 'kaget') return <ellipse className="fill-tinta" cx="52" cy="76" rx="3" ry="3.8" />;
  return <path className="garis-dut tipis" d={bentuk === 'datar' ? 'M48 76h8' : 'M46.5 73.5c2 4 9 4 11 0'} />;
}
