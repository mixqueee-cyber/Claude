import { useId, useRef, useState, type ReactNode } from 'react';
import type { Langkah } from '../data/tipe';
import { useKetikan } from './ketikan';
import { ISIAN } from './Kolom';
import { Tombol, TombolIkon } from './Tombol';

type Isi = {
  langkah: Langkah[];
  /** Teksnya bisa beberapa baris kalau ditempel sekaligus. */
  tambah: (teks: string) => void;
  ubahTeks: (id: string, teks: string) => void;
  hapus: (id: string) => void;
  /** Kosong berarti belum bisa dicentang, misalnya di form tugas baru. */
  centang?: (id: string, selesai: boolean) => void;
  /** Baris bisa diubah dan dibuang. */
  mengubah: boolean;
  /** Tampil di bawah daftarnya, misalnya ajakan setelah semuanya selesai. */
  children?: ReactNode;
};

/** Checklist di dalam tugas. Mencentang cukup dengan mengetuk barisnya. */
export function DaftarLangkah({ langkah, tambah, ubahTeks, hapus, centang, mengubah, children }: Isi) {
  return (
    <div>
      {langkah.length > 0 && (
        <ul className="mb-2">
          {langkah.map((satu) =>
            mengubah ? (
              <BarisUbah key={satu.id} langkah={satu} ubahTeks={ubahTeks} hapus={hapus} />
            ) : (
              <BarisCentang key={satu.id} langkah={satu} centang={(selesai) => centang?.(satu.id, selesai)} />
            ),
          )}
        </ul>
      )}
      {children}
      <TambahLangkah tambah={tambah} pertama={langkah.length === 0} />
    </div>
  );
}

function BarisCentang({ langkah, centang }: { langkah: Langkah; centang: (selesai: boolean) => void }) {
  return (
    <li className="muncul border-b border-garis last:border-0">
      <label className="group flex min-h-12 cursor-pointer items-center gap-3 py-2.5 outline-offset-2 has-focus-visible:rounded-kecil has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta">
        <input
          type="checkbox"
          checked={langkah.selesai}
          onChange={(event) => centang(event.target.checked)}
          className="peer sr-only"
        />
        <svg aria-hidden="true" viewBox="0 0 24 24" className="centang size-6 shrink-0" data-selesai={langkah.selesai}>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <path d="M7 12.4l3.4 3.4L17.2 8.6" pathLength={1} />
        </svg>
        <span
          className={`min-w-0 decoration-2 transition-colors ${langkah.selesai ? 'text-redup line-through decoration-redup/50' : ''}`}
        >
          {langkah.teks}
        </span>
      </label>
    </li>
  );
}

function BarisUbah({ langkah, ubahTeks, hapus }: { langkah: Langkah } & Pick<Isi, 'ubahTeks' | 'hapus'>) {
  const [teks, setTeks] = useState(langkah.teks);
  const rapi = teks.trim();
  useKetikan(rapi !== langkah.teks);

  function simpan() {
    // Mengosongkan lalu pergi bukan berarti ingin menghapusnya. Untuk itu ada tombolnya sendiri.
    if (!rapi) setTeks(langkah.teks);
    else if (rapi !== langkah.teks) ubahTeks(langkah.id, rapi);
  }

  return (
    <li className="muncul flex items-center gap-1 py-1">
      <input
        type="text"
        aria-label={`Ubah langkah: ${langkah.teks}`}
        autoComplete="off"
        value={teks}
        onChange={(event) => setTeks(event.target.value)}
        onBlur={simpan}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          simpan();
        }}
        className={ISIAN}
      />
      <TombolIkon ikon="hapus" nama={`Buang langkah: ${langkah.teks}`} onClick={() => hapus(langkah.id)} />
    </li>
  );
}

function TambahLangkah({ tambah, pertama }: { tambah: (teks: string) => void; pertama: boolean }) {
  const id = useId();
  const [teks, setTeks] = useState('');
  const refIsian = useRef<HTMLInputElement>(null);
  useKetikan(teks.trim() !== '');

  function kirim() {
    refIsian.current?.focus();
    if (!teks.trim()) return;
    tambah(teks);
    setTeks('');
  }

  // Bukan <form>, karena daftar ini juga dipakai di dalam form tugas baru.
  return (
    <div className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        Tambah langkah
      </label>
      <input
        id={id}
        ref={refIsian}
        type="text"
        autoComplete="off"
        enterKeyHint="done"
        placeholder={pertama ? 'Misalnya: cari 5 jurnal' : 'Langkah berikutnya'}
        value={teks}
        onChange={(event) => setTeks(event.target.value)}
        onPaste={(event) => {
          const tempelan = event.clipboardData.getData('text');
          // <input> menggabungkan baris yang ditempel. Daftar dari chat lebih berguna sebagai beberapa langkah.
          if (!tempelan.trim().includes('\n')) return;
          event.preventDefault();
          tambah(tempelan);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          kirim();
        }}
        className={`${ISIAN} min-w-0 flex-1`}
      />
      <Tombol onClick={kirim}>Tambah</Tombol>
    </div>
  );
}

/** Kemajuan checklist: angka dan batang kecil. */
export function Kemajuan({ selesai, semua, className = '' }: { selesai: number; semua: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 tabular-nums ${className}`}>
      <span aria-hidden="true" className="h-1.5 w-10 overflow-hidden rounded-full bg-garis">
        <span
          className="block h-full origin-left rounded-full bg-tinta transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${semua ? selesai / semua : 0})` }}
        />
      </span>
      {selesai}/{semua} langkah
    </span>
  );
}
