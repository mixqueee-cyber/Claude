import { hariHarian, kemajuanHari } from '../../data/harian';
import { useData } from '../../data/PenyediaData';
import { useSekarang } from '../../data/waktu';
import { gantiKe, type Rute } from '../../halaman';
import { BarisTab, PanelTab, type Tab } from '../../ui/BarisTab';
import { langitSekarang } from '../../ui/gambar/Pemandangan';
import { Halaman } from '../../ui/Halaman';
import { AturKebiasaan } from './AturKebiasaan';
import { DaftarKebiasaan } from './DaftarKebiasaan';
import { FormKebiasaan } from './FormKebiasaan';
import { Kandang } from './Kandang';
import { Panggung } from './Panggung';
import { PilihTelur } from './PilihTelur';
import { RincianMakhluk } from './RincianMakhluk';

export function Harian({ bagian: [bagian, id], param }: Rute) {
  if (bagian === 'atur') return <AturKebiasaan />;
  if (bagian === 'baru') return <FormKebiasaan key="baru" />;
  if (bagian === 'ubah' && id) return <FormKebiasaan key={id} id={id} />;
  if (bagian === 'makhluk' && id) return <RincianMakhluk key={id} id={id} />;
  return <Beranda tab={param.get('tab') === 'kandang' ? 'kandang' : 'hari-ini'} />;
}

type IdTab = 'hari-ini' | 'kandang';

function Beranda({ tab }: { tab: IdTab }) {
  const { rutinitas, harian, makhluk } = useData();
  const sekarang = useSekarang();
  const hari = hariHarian(sekarang);
  const { selesai, semua } = kemajuanHari(rutinitas, harian, hari);

  if (makhluk.length === 0) return <PilihTelur />;

  const pilihan: Tab<IdTab>[] = [
    { id: 'hari-ini', judul: 'Kebiasaan' },
    { id: 'kandang', judul: 'Kandang', jumlah: makhluk.length },
  ];

  return (
    <Halaman
      judul="Harian"
      warna="telang"
      pemandangan={langitSekarang(sekarang)}
      keterangan={semua > 0 ? (selesai === semua ? 'Semua beres hari ini' : `${selesai} dari ${semua} beres hari ini`) : undefined}
      panggung={<Panggung />}
      tab={<BarisTab nama="Isi Harian" tab={pilihan} aktif={tab} pilih={(baru) => gantiKe(`#/harian?tab=${baru}`)} />}
    >
      <PanelTab aktif={tab}>{tab === 'kandang' ? <Kandang /> : <DaftarKebiasaan hari={hari} />}</PanelTab>
    </Halaman>
  );
}
