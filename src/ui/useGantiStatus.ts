import { beriBonusTugas, cabutBonusTugas, hadiahTugas, ID_AWAL, makhlukAktif } from '../data/harian';
import { useData } from '../data/PenyediaData';
import { ubahStatus } from '../data/tugas';
import type { StatusTugas, Tugas } from '../data/tipe';
import { useKabar, useTulis } from './Kabar';

/** Mengganti status tugas beserta hadiahnya. Membatalkannya juga mencabut hadiah itu. */
export function useGantiStatus(): (tugas: Tugas, status: StatusTugas) => void {
  const { uid, harian, makhluk } = useData();
  const tulis = useTulis();
  const kabari = useKabar();

  return (tugas, status) => {
    tulis(ubahStatus(uid, tugas.id, status));
    if (tugas.status === 'dikumpulkan' && status !== 'dikumpulkan') tulis(cabutBonusTugas(uid, harian, tugas.id));
    if (status !== 'dikumpulkan' || tugas.status === 'dikumpulkan') return;

    tulis(beriBonusTugas(uid, tugas, makhlukAktif(makhluk)?.id ?? ID_AWAL));
    kabari({
      teks: `Mantap, satu tugas selesai! +${hadiahTugas(tugas, new Date()).makanan} makanan`,
      rayakan: true,
      aksi: {
        label: 'Urungkan',
        lakukan: () => {
          tulis(ubahStatus(uid, tugas.id, tugas.status));
          // Catatan di sini masih yang sebelum bonusnya ditulis, jadi hari ini disebut langsung.
          tulis(cabutBonusTugas(uid, harian, tugas.id, true));
        },
      },
    });
  };
}
