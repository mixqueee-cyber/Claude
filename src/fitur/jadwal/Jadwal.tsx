import { useData } from '../../data/PenyediaData';
import { namaHari, useSekarang } from '../../data/waktu';
import { gantiKe, type Rute } from '../../halaman';
import { BarisTab, PanelTab, type Tab } from '../../ui/BarisTab';
import { Adegan } from '../../ui/gambar/Adegan';
import { Halaman } from '../../ui/Halaman';
import { Kalender } from './Kalender';
import { Mingguan } from './Mingguan';
import { hariTampil } from './susun';

type IdTab = 'minggu' | 'kalender';

const TAB: Tab<IdTab>[] = [
  { id: 'minggu', judul: 'Seminggu' },
  { id: 'kalender', judul: 'Kalender deadline' },
];

export function Jadwal({ param }: Rute) {
  const { matkul } = useData();
  const sekarang = useSekarang();
  const aktif: IdTab = param.get('tab') === 'kalender' ? 'kalender' : 'minggu';

  const kosong = hariTampil(matkul).filter((hari) => !matkul.some(({ jadwal }) => jadwal.some((satu) => satu.hari === hari)));
  const adaJadwal = matkul.some(({ jadwal }) => jadwal.length > 0);

  return (
    <Halaman
      judul="Jadwal"
      warna="ubi"
      pemandangan="jadwal"
      lebar
      gambar={<Adegan nama="jadwal" />}
      keterangan={
        !adaJadwal
          ? undefined
          : kosong.length > 0
            ? `${kosong.slice(0, 2).map(namaHari).join(' dan ')} kosong`
            : 'Ada kuliah setiap hari'
      }
      tab={
        <BarisTab nama="Tampilan jadwal" tab={TAB} aktif={aktif} pilih={(tab) => gantiKe(`#/jadwal?tab=${tab}`)} />
      }
    >
      <PanelTab aktif={aktif}>
        {aktif === 'minggu' ? <Mingguan sekarang={sekarang} /> : <Kalender sekarang={sekarang} param={param} />}
      </PanelTab>
    </Halaman>
  );
}
