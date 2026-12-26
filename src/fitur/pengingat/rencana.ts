import { berlakuPada, hariHarian, kunciTanggal } from '../../data/tanggal';
import type { CatatanHarian, Matkul, Rutinitas, Tugas } from '../../data/tipe';
import { hariKe, jamDari, namaHari } from '../../data/waktu';

export type PengaturanPengingat = {
  /** Pengingat deadline. Ringkasan pagi punya sakelarnya sendiri. */
  aktif: boolean;
  ringkasanPagi: boolean;
  /** "HH:mm", 24 jam. */
  jamRingkasan: string;
};

export type Pengingat = {
  id: number;
  /** Untuk pengingat harian: kemunculan berikutnya. */
  waktu: Date;
  judul: string;
  isi: string;
  /** Alamat halaman yang dibuka saat diketuk, misalnya "#/tugas/abc". */
  tujuan: string;
  harian: boolean;
};

const JAM = 60 * 60 * 1000;

const JEDA = [
  { lama: 72 * JAM, sebutan: '3 hari lagi' },
  { lama: 24 * JAM, sebutan: 'besok' },
  { lama: 3 * JAM, sebutan: '3 jam lagi' },
];

/** Android menolak lebih dari 500 alarm per aplikasi. Sisanya dijadwalkan saat aplikasi dibuka lagi. */
const BATAS = 200;

export const POLA_JAM = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Dua bit terakhir id pengingat tugas berisi urutan jedanya, 0 sampai 2. Id yang berakhir dengan bit 3
// (3, 7, 11, …) untuk ringkasan, notifikasi uji, dan kebiasaan, jadi tidak bisa bertabrakan dengan tugas.
const ID_RINGKASAN = 3;
const AKHIRAN_KEBIASAAN = 3;
/** Id 3 sampai 15 sudah dipakai ringkasan dan notifikasi uji. */
const KODE_KEBIASAAN_TERKECIL = 4;

function kodeDari(teks: string): number {
  let kode = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < teks.length; i++) kode = Math.imul(kode ^ teks.charCodeAt(i), 0x01000193);
  return kode >>> 3;
}

const idPengingat = (tugasId: string, urutan: number) => kodeDari(tugasId) * 4 + urutan;

function pengingatTugas(tugas: Tugas, matkul: Matkul[], sekarang: Date): Pengingat[] {
  const { deadline } = tugas;
  if (!deadline || tugas.status === 'dikumpulkan') return [];

  const nama = matkul.find(({ id }) => id === tugas.matkulId)?.nama;
  // Harinya ikut ditulis: "besok 23.59" yang baru terbaca pagi harinya akan dikira masih sehari lagi.
  const tenggat = `${namaHari(hariKe(deadline))} ${jamDari(deadline)}`;

  return JEDA.map(({ lama, sebutan }, urutan) => ({
    id: idPengingat(tugas.id, urutan),
    waktu: new Date(deadline.getTime() - lama),
    judul: tugas.judul,
    isi: `Dikumpulkan ${sebutan}, ${tenggat}${nama ? ` · ${nama}` : ''}`,
    tujuan: `#/tugas/${tugas.id}`,
    harian: false,
  })).filter(({ waktu }) => waktu > sekarang);
}

function ringkasan(jam: string, sekarang: Date): Pengingat[] {
  const cocok = POLA_JAM.exec(jam);
  if (!cocok) return [];
  const waktu = new Date(sekarang);
  waktu.setHours(Number(cocok[1]), Number(cocok[2]), 0, 0);
  if (waktu <= sekarang) waktu.setDate(waktu.getDate() + 1);
  return [
    {
      id: ID_RINGKASAN,
      waktu,
      judul: 'Cek rencana hari ini',
      isi: 'Buka CariDut untuk melihat kuliah dan deadline terdekat.',
      tujuan: '#/hari-ini',
      harian: true,
    },
  ];
}

const HARI_KE_DEPAN = 7;

/**
 * Satu notifikasi per hari untuk kebiasaan yang minta diingatkan. Hari yang sudah tercapai dilewati, jadi begitu
 * dicentang notifikasinya ikut batal. Dijadwalkan seminggu ke depan, lalu diperpanjang setiap aplikasi dibuka.
 */
function pengingatKebiasaan(rutinitas: Rutinitas, harian: CatatanHarian[], sekarang: Date): Pengingat[] {
  const cocok = POLA_JAM.exec(rutinitas.pengingat ?? '');
  if (!cocok) return [];
  return Array.from({ length: HARI_KE_DEPAN }, (_, geser) => {
    const waktu = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() + geser, Number(cocok[1]), Number(cocok[2]));
    return { waktu, hari: hariHarian(waktu) };
  })
    .filter(({ waktu, hari }) => {
      const jumlah = harian.find(({ id }) => id === kunciTanggal(hari))?.isi[rutinitas.id]?.jumlah ?? 0;
      return waktu > sekarang && berlakuPada(rutinitas, hari) && jumlah < rutinitas.target;
    })
    .map(({ waktu, hari }) => ({
      id: Math.max(KODE_KEBIASAAN_TERKECIL, kodeDari(`${rutinitas.id}-${kunciTanggal(hari)}`)) * 4 + AKHIRAN_KEBIASAAN,
      waktu,
      judul: rutinitas.nama,
      isi: 'Makhlukmu menunggu makanannya. Ketuk untuk mencentang.',
      tujuan: '#/harian',
      harian: false,
    }));
}

/** Semua notifikasi yang seharusnya terjadwal di HP saat ini, dari yang paling dekat. */
export function rencanaPengingat(
  tugas: Tugas[],
  matkul: Matkul[],
  pengaturan: PengaturanPengingat,
  sekarang: Date,
  { rutinitas, harian }: { rutinitas: Rutinitas[]; harian: CatatanHarian[] } = { rutinitas: [], harian: [] },
): Pengingat[] {
  return [
    ...(pengaturan.aktif ? tugas.flatMap((satu) => pengingatTugas(satu, matkul, sekarang)) : []),
    ...(pengaturan.ringkasanPagi ? ringkasan(pengaturan.jamRingkasan, sekarang) : []),
    ...rutinitas.flatMap((satu) => pengingatKebiasaan(satu, harian, sekarang)),
  ]
    .toSorted((a, b) => a.waktu.getTime() - b.waktu.getTime())
    .slice(0, BATAS);
}
