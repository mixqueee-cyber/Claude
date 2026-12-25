import type { Rute } from '../../halaman';
import { DaftarTugas } from './DaftarTugas';
import { RincianTugas } from './RincianTugas';

export function HalamanTugas({ bagian: [id] }: Rute) {
  if (!id) return <DaftarTugas />;
  return <RincianTugas key={id} id={id} />;
}
