import { useId, type ReactNode } from 'react';

/** Kelas untuk input, select, dan textarea. */
export const ISIAN =
  'block min-h-11 w-full rounded-sedang border-[1.5px] border-redup/70 bg-kertas px-3.5 py-2 shadow-[inset_0_2px_4px_rgb(34_38_80/0.09)] text-isi text-tinta placeholder:text-redup aria-invalid:border-bahaya';

type Atribut = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true };

type Isi = {
  label: string;
  /** Ditulis di samping label untuk kolom yang boleh dikosongkan. */
  opsional?: boolean;
  petunjuk?: string;
  galat?: string;
  /** Menerima atribut yang wajib dipasang di isiannya. */
  children: (atribut: Atribut) => ReactNode;
};

/** Satu kolom isian: label di atas, pesan galat tepat di bawah isiannya. */
export function Kolom({ label, opsional, petunjuk, galat, children }: Isi) {
  const id = useId();
  const keterangan = galat ?? petunjuk;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
        {opsional && <span className="ml-1.5 text-kecil font-normal text-redup">boleh kosong</span>}
      </label>
      {children({
        id,
        'aria-describedby': keterangan ? `${id}-ket` : undefined,
        'aria-invalid': galat ? true : undefined,
      })}
      {keterangan && (
        <p
          id={`${id}-ket`}
          role={galat ? 'alert' : undefined}
          className={`mt-1 text-kecil ${galat ? 'font-medium text-bahaya' : 'text-redup'}`}
        >
          {keterangan}
        </p>
      )}
    </div>
  );
}
