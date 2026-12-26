import { useId, useRef, useState } from 'react';
import type { Hari, Jadwal } from '../../data/tipe';
import { NAMA_HARI } from '../../data/waktu';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol, TombolIkon } from '../../ui/Tombol';
import { galatJadwal } from './jadwal';

type Isi = {
  jadwal: Jadwal[];
  ubah: (jadwal: Jadwal[]) => void;
  /** Tampilkan yang keliru. Dinyalakan setelah form dicoba disimpan, supaya tidak menyela saat jam sedang diketik. */
  periksa: boolean;
};

export function IsianJadwal({ jadwal, ubah, periksa }: Isi) {
  // Setiap baris punya kunci tetap, supaya jam yang baru setengah diketik tidak pindah saat baris lain dibuang.
  const [kunci, setKunci] = useState(() => jadwal.map((_, nomor) => nomor));
  const kunciBerikutnya = useRef(jadwal.length);
  const refTambah = useRef<HTMLButtonElement>(null);

  function tambah() {
    setKunci([...kunci, kunciBerikutnya.current++]);
    ubah([...jadwal, { hari: 1, mulai: '', selesai: '', ruang: '' }]);
  }

  function buang(nomor: number) {
    setKunci(kunci.toSpliced(nomor, 1));
    ubah(jadwal.toSpliced(nomor, 1));
    refTambah.current?.focus();
  }

  return (
    <>
      {jadwal.map((satu, nomor) => (
        <BarisJadwal
          key={kunci[nomor]}
          nomor={nomor + 1}
          jadwal={satu}
          galat={periksa ? galatJadwal(satu) : undefined}
          ubah={(perubahan) => ubah(jadwal.with(nomor, { ...satu, ...perubahan }))}
          buang={() => buang(nomor)}
        />
      ))}
      <Tombol ref={refTambah} ikon="tambah" onClick={tambah}>
        Tambah jadwal
      </Tombol>
    </>
  );
}

type Baris = {
  nomor: number;
  jadwal: Jadwal;
  galat: string | undefined;
  ubah: (perubahan: Partial<Jadwal>) => void;
  buang: () => void;
};

function BarisJadwal({ nomor, jadwal, galat, ubah, buang }: Baris) {
  const idGalat = useId();
  const jam = {
    type: 'time',
    'aria-describedby': galat ? idGalat : undefined,
    // Di HP ikon jamnya dibuang supaya "10:00 AM" tetap muat. Pemilih jamnya terbuka dengan mengetuk isiannya.
    className: `${ISIAN} tabular-nums max-md:[&::-webkit-calendar-picker-indicator]:hidden`,
  };
  const salah = (keliru: boolean) => (galat && keliru ? true : undefined);

  return (
    <fieldset className="mb-4 border-b border-garis pb-4">
      <legend className="sr-only">Jadwal {nomor}</legend>
      <div className="grid grid-cols-[1fr_6.75rem_6.75rem] gap-x-2 gap-y-3 md:grid-cols-[8rem_9rem_9rem_1fr]">
        <Kolom label="Hari">
          {(atribut) => (
            <select
              {...atribut}
              value={jadwal.hari}
              onChange={(event) => ubah({ hari: Number(event.target.value) as Hari })}
              className={ISIAN}
            >
              {NAMA_HARI.map((nama, urutan) => (
                <option key={nama} value={urutan + 1}>
                  {nama}
                </option>
              ))}
            </select>
          )}
        </Kolom>
        <Kolom label="Mulai">
          {({ id }) => (
            <input
              {...jam}
              id={id}
              aria-invalid={salah(!jadwal.mulai)}
              value={jadwal.mulai}
              onChange={(event) => ubah({ mulai: event.target.value })}
            />
          )}
        </Kolom>
        <Kolom label="Selesai">
          {({ id }) => (
            <input
              {...jam}
              id={id}
              aria-invalid={salah(!jadwal.selesai || !!jadwal.mulai)}
              value={jadwal.selesai}
              onChange={(event) => ubah({ selesai: event.target.value })}
            />
          )}
        </Kolom>
        <div className="col-span-full flex items-end gap-1 md:col-span-1">
          <div className="min-w-0 flex-1">
            <Kolom label="Ruang" opsional>
              {(atribut) => (
                <input
                  {...atribut}
                  type="text"
                  autoComplete="off"
                  value={jadwal.ruang}
                  onChange={(event) => ubah({ ruang: event.target.value })}
                  className={ISIAN}
                />
              )}
            </Kolom>
          </div>
          <TombolIkon ikon="hapus" nama={`Buang jadwal ${nomor}`} onClick={buang} />
        </div>
      </div>
      {galat && (
        <p id={idGalat} role="alert" className="mt-2 text-kecil font-medium text-bahaya">
          {galat}
        </p>
      )}
    </fieldset>
  );
}
