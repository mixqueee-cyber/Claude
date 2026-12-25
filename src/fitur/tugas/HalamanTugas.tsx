import type { Rute } from '../../halaman';
import { DaftarTugas } from './DaftarTugas';
import { RincianTugas } from './RincianTugas';
import { TugasBaru } from './TugasBaru';
import { UbahTugas } from './UbahTugas';

export function HalamanTugas({ bagian: [id, aksi], param }: Rute) {
  if (!id) return <DaftarTugas />;
  if (id === 'baru') return <TugasBaru key={`${param}`} param={param} />;
  if (aksi === 'ubah') return <UbahTugas key={id} id={id} param={param} />;
  return <RincianTugas key={id} id={id} />;
}
