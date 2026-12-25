import type { IsiTugas } from '../../data/tipe';

/** Yang bisa diisi di form. Status tidak termasuk, jadi mengubah tugas tidak pernah mengembalikan statusnya. */
export type IsiForm = Omit<IsiTugas, 'status'>;

/** Hanya kolom yang diubah di form. Yang lain tidak ditulis, karena bisa saja baru berubah dari perangkat lain. */
export function kolomBerubah(awal: IsiForm, baru: IsiForm): Partial<IsiForm> {
  const kunci = Object.keys(baru) as (keyof IsiForm)[];
  return Object.fromEntries(
    kunci.filter((satu) => JSON.stringify(awal[satu]) !== JSON.stringify(baru[satu])).map((satu) => [satu, baru[satu]]),
  );
}
