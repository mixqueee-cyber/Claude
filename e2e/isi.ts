import type { IsiMatkul, IsiTugas, Jadwal } from '../src/data/tipe';

/** Waktu yang dipakai data contoh: Jumat, 25 Desember 2026, 13.30 WIB. Pasang dengan `page.clock.setFixedTime`. */
export const SEKARANG = new Date('2026-12-25T13:30:00+07:00');

const PORT = process.env.VITE_PORT_FIRESTORE ?? '8080';
const DOKUMEN = `http://127.0.0.1:${PORT}/v1/projects/demo-caridut/databases/(default)/documents`;

type Nilai = string | number | boolean | null | Date | Nilai[] | { [kunci: string]: Nilai };

function keFirestore(nilai: Nilai): object {
  if (nilai === null) return { nullValue: null };
  if (nilai instanceof Date) return { timestampValue: nilai.toISOString() };
  if (Array.isArray(nilai)) return { arrayValue: { values: nilai.map(keFirestore) } };
  if (typeof nilai === 'object') {
    return { mapValue: { fields: Object.fromEntries(Object.entries(nilai).map(([k, v]) => [k, keFirestore(v)])) } };
  }
  if (typeof nilai === 'number') return { integerValue: String(nilai) };
  if (typeof nilai === 'boolean') return { booleanValue: nilai };
  return { stringValue: nilai };
}

export type IsiAkun = {
  matkul?: Record<string, Partial<IsiMatkul>>;
  tugas?: Record<string, Partial<IsiTugas>>;
  kotakMasuk?: Record<string, { url: string; teks?: string; disimpanPada: Date }>;
};

/** Menulis data langsung ke emulator, seolah-olah sudah tersimpan dari perangkat lain. */
export async function isiAkun(uid: string, isi: IsiAkun) {
  const semua = Object.entries(isi).flatMap(([koleksi, dokumen]) =>
    Object.entries(dokumen ?? {}).map(([id, data]) => ({ jalur: `users/${uid}/${koleksi}/${id}`, data })),
  );
  await Promise.all(
    semua.map(async ({ jalur, data }) => {
      const jawaban = await fetch(`${DOKUMEN}/${jalur}`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, keFirestore(v as Nilai)])) }),
      });
      if (!jawaban.ok) throw new Error(`Gagal mengisi ${jalur}: ${await jawaban.text()}`);
    }),
  );
}

/** Membaca satu dokumen dari emulator, untuk memastikan perubahan benar-benar sampai ke cloud. */
export async function bacaDokumen(uid: string, jalur: string): Promise<Record<string, unknown> | null> {
  const jawaban = await fetch(`${DOKUMEN}/users/${uid}/${jalur}`, { headers: { Authorization: 'Bearer owner' } });
  return jawaban.ok ? (await jawaban.json()).fields : null;
}

const kelas = (hari: Jadwal['hari'], mulai: string, selesai: string, ruang: string): Jadwal => ({ hari, mulai, selesai, ruang });
const pada = (tanggal: string, jam = '23:59') => new Date(`${tanggal}T${jam}:00+07:00`);

/** Satu semester yang masuk akal: nama panjang, matkul tanpa jadwal, tugas telat, dan tugas tanpa deadline. */
export const SEMESTER: IsiAkun = {
  matkul: {
    etika: {
      nama: 'Etika Bisnis',
      dosen: 'Ratna Wulandari, M.M.',
      warna: 'pepaya',
      semester: 'Semester 5',
      jadwal: [kelas(5, '08:00', '09:40', 'R. 304')],
      link: [{ label: 'Google Classroom', url: 'https://classroom.google.com/c/NjA1' }],
      catatan: 'Format semua makalah **APA**, spasi 1,5.\n\n- UTS 30%\n- Makalah 40%\n- UAS 30%',
    },
    statistika: {
      nama: 'Statistika II',
      dosen: 'Hendra Saputra, Ph.D.',
      warna: 'langit',
      semester: 'Semester 5',
      jadwal: [kelas(5, '13:00', '15:30', 'Lab Komputer 2'), kelas(1, '10:00', '11:40', 'R. 210')],
    },
    wirausaha: {
      nama: 'Kewirausahaan',
      dosen: 'Bayu Aji',
      warna: 'ubi',
      semester: 'Semester 5',
      jadwal: [kelas(5, '16:00', '17:40', 'Aula Barat')],
    },
    akuntansi: {
      nama: 'Pengantar Akuntansi Manajemen Lanjutan',
      dosen: '',
      warna: 'melon',
      semester: 'Semester 5',
      jadwal: [kelas(1, '07:30', '09:10', 'R. 101')],
    },
    inggris: { nama: 'Bahasa Inggris Bisnis', warna: 'jambu', semester: 'Semester 5', jadwal: [kelas(3, '10:00', '11:40', '')] },
    hukum: { nama: 'Hukum Dagang', warna: 'telang', semester: 'Semester 5' },
  },
  tugas: {
    resume: { judul: 'Resume jurnal inovasi', matkulId: 'wirausaha', deadline: pada('2026-12-23'), status: 'belum' },
    makalah: {
      judul: 'Makalah Etika Bisnis',
      matkulId: 'etika',
      deadline: pada('2026-12-26'),
      status: 'dikerjakan',
      link: [
        { label: 'Soal', url: 'https://classroom.google.com/c/NjA1/a/NzI5/details' },
        { label: 'Google Docs', url: 'https://docs.google.com/document/d/1makalah' },
      ],
      catatan: 'Minimal 10 halaman, format APA.\nTopik: whistleblowing di BUMN.',
    },
    regresi: { judul: 'Laporan praktikum regresi', matkulId: 'statistika', deadline: pada('2026-12-28', '08:00'), status: 'belum' },
    pitch: {
      judul: 'Pitch deck kelompok 4',
      matkulId: 'wirausaha',
      deadline: pada('2026-12-30', '10:00'),
      status: 'dikerjakan',
      link: [{ label: 'Canva', url: 'https://www.canva.com/design/abc' }],
    },
    ringkasan: {
      judul: 'Ringkasan bab 7 sampai 9 beserta latihan soal pilihan ganda dan esai',
      matkulId: 'akuntansi',
      deadline: pada('2027-01-12'),
      status: 'belum',
    },
    buku: { judul: 'Kembalikan buku ke perpustakaan', matkulId: null, deadline: null, status: 'belum' },
    kuis: { judul: 'Kuis bab 3', matkulId: 'statistika', deadline: pada('2026-12-18', '10:00'), status: 'dikumpulkan' },
    esai: { judul: 'Esai refleksi', matkulId: 'etika', deadline: pada('2026-12-11'), status: 'dikumpulkan' },
  },
  kotakMasuk: {
    form: { url: 'https://forms.gle/k3aBcD', teks: 'https://forms.gle/k3aBcD', disimpanPada: pada('2026-12-25', '09:12') },
    drive: {
      url: 'https://drive.google.com/drive/folders/1aBcDeFgHiJkLmNoPqRsTuVwXyZ?usp=sharing',
      teks: 'Materi minggu 12: https://drive.google.com/drive/folders/1aBcDeFgHiJkLmNoPqRsTuVwXyZ?usp=sharing',
      disimpanPada: pada('2026-12-24', '20:45'),
    },
    siakad: { url: 'https://www.siakad.kampus.ac.id/', teks: 'siakad.kampus.ac.id', disimpanPada: pada('2026-12-21', '07:30') },
  },
};
