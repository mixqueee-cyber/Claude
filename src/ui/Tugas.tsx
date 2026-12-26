import { useData } from '../data/PenyediaData';
import { ubahStatus } from '../data/tugas';
import type { StatusTugas, Tugas } from '../data/tipe';
import { jamDari, labelDeadline, tanggalPendek } from '../data/waktu';
import { hitungLangkah } from '../data/langkah';
import { Kemajuan } from './DaftarLangkah';
import { useKabar, useTulis } from './Kabar';
import { LabelMatkul } from './Matkul';

export const NAMA_STATUS: Record<StatusTugas, string> = {
  belum: 'Belum',
  dikerjakan: 'Dikerjakan',
  dikumpulkan: 'Dikumpulkan',
};

const BERIKUTNYA: Record<StatusTugas, StatusTugas> = {
  belum: 'dikerjakan',
  dikerjakan: 'dikumpulkan',
  dikumpulkan: 'belum',
};

/** Lingkaran kosong, setengah, atau penuh. Bentuknya yang membedakan, bukan warnanya. */
export function IkonStatus({ status }: { status: StatusTugas }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0">
      <circle
        cx="12"
        cy="12"
        r="10"
        className={`stroke-tinta stroke-2 ${status === 'dikumpulkan' ? 'fill-tinta' : 'fill-kertas'}`}
      />
      {status === 'dikerjakan' && <path d="M12 2a10 10 0 0 0 0 20z" className="fill-tinta" />}
      {status === 'dikumpulkan' && (
        <path
          d="M7.5 12.3l3 3 6-6.4"
          className="fill-none stroke-kertas stroke-[2.25] [stroke-linecap:round] [stroke-linejoin:round]"
        />
      )}
    </svg>
  );
}

/** Mengganti status dengan satu ketukan: belum, dikerjakan, dikumpulkan, lalu kembali ke belum. */
export function TombolStatus({ tugas }: { tugas: Tugas }) {
  const { uid } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const berikutnya = BERIKUTNYA[tugas.status];

  return (
    <button
      type="button"
      aria-label={`${tugas.judul}: ${NAMA_STATUS[tugas.status].toLowerCase()}. Tandai ${NAMA_STATUS[berikutnya].toLowerCase()}`}
      title={`Tandai ${NAMA_STATUS[berikutnya].toLowerCase()}`}
      className="grid size-11 shrink-0 place-items-center rounded-sedang transition-[scale] hover:bg-abu active:scale-80"
      onClick={() => {
        tulis(ubahStatus(uid, tugas.id, berikutnya));
        if (berikutnya !== 'dikumpulkan') return;
        kabari({
          teks: `${tugas.judul} ditandai dikumpulkan.`,
          rayakan: true,
          aksi: { label: 'Urungkan', lakukan: () => tulis(ubahStatus(uid, tugas.id, tugas.status)) },
        });
      }}
    >
      <span key={tugas.status} className="pantul">
        <IkonStatus status={tugas.status} />
      </span>
    </button>
  );
}

/** Deadline di sisi kanan baris tugas. Yang terlambat memakai satu-satunya warna keras di aplikasi. */
export function LabelWaktu({ tugas, sekarang }: { tugas: Tugas; sekarang: Date }) {
  if (!tugas.deadline) return null;
  const label =
    tugas.status === 'dikumpulkan'
      ? { utama: tanggalPendek(tugas.deadline, sekarang), rinci: jamDari(tugas.deadline), terlambat: false }
      : labelDeadline(tugas.deadline, sekarang);
  return (
    <span className="shrink-0 text-right text-kecil whitespace-nowrap tabular-nums">
      <span className={`font-semibold ${label.terlambat ? 'rounded-kecil bg-bahaya px-1.5 py-px text-kertas' : ''}`}>
        {label.utama}
      </span>
      <span className="mt-0.5 block text-redup">{label.rinci}</span>
    </span>
  );
}

type Isi = { tugas: Tugas; sekarang: Date; /** Matikan di halaman matkul itu sendiri. */ denganMatkul?: boolean };

/** Satu tugas di dalam `<ul>`. Dipakai di semua halaman supaya cara kerjanya selalu sama. */
export function BarisTugas({ tugas, sekarang, denganMatkul = true }: Isi) {
  const { matkul } = useData();
  const milik = denganMatkul ? matkul.find(({ id }) => id === tugas.matkulId) : undefined;
  const jumlahLink = tugas.link.length;
  const langkah = hitungLangkah(tugas);

  return (
    <li className="muncul -ml-2.5 flex items-center gap-1 border-b border-garis last:border-0">
      <TombolStatus tugas={tugas} />
      <a href={`#/tugas/${tugas.id}`} className="group flex min-h-11 min-w-0 flex-1 items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span
            className={`block leading-snug font-semibold group-hover:underline ${
              tugas.status === 'dikumpulkan' ? 'text-redup' : ''
            }`}
          >
            {tugas.judul}
          </span>
          {(milik || jumlahLink > 0 || langkah.semua > 0) && (
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-kecil text-redup">
              {milik && <LabelMatkul matkul={milik} />}
              {langkah.semua > 0 && <Kemajuan {...langkah} />}
              {jumlahLink > 0 && <span className="shrink-0">{jumlahLink} link</span>}
            </span>
          )}
        </span>
        <LabelWaktu tugas={tugas} sekarang={sekarang} />
      </a>
    </li>
  );
}
