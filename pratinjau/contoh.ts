import type { Hari, IsiMatkul, IsiTugas, Jadwal } from '../src/data/tipe';

export type Data = {
  matkul: Record<string, IsiMatkul>;
  tugas: Record<string, IsiTugas>;
  kotakMasuk: Record<string, { url: string; teks: string; disimpanPada: Date }>;
};

/** Data contoh yang selalu terasa "minggu ini": kuliah hari ini ada tiga, dan deadline dihitung dari sekarang. */
export function contoh(): Data {
  const kini = new Date();
  const pada = (hari: number, jam = '23:59') => {
    const [j, m] = jam.split(':').map(Number);
    return new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + hari, j, m);
  };
  const hari = (geser: number) => (((kini.getDay() + 6 + geser) % 7) + 1) as Hari;
  const kelas = (geser: number, mulai: string, selesai: string, ruang: string): Jadwal => ({ hari: hari(geser), mulai, selesai, ruang });
  const matkul = (nama: string, dosen: string, warna: IsiMatkul['warna'], jadwal: Jadwal[], sisa: Partial<IsiMatkul> = {}): IsiMatkul => ({
    nama, dosen, warna, semester: 'Semester 5', jadwal, link: [], catatan: '', ...sisa,
  });
  const tugas = (judul: string, matkulId: string | null, deadline: Date | null, status: IsiTugas['status'], sisa: Partial<IsiTugas> = {}): IsiTugas => ({
    judul, matkulId, deadline, status, link: [], catatan: '', ...sisa,
  });
  return {
    matkul: {
      etika: matkul('Etika Bisnis', 'Ratna Wulandari, M.M.', 'pepaya', [kelas(0, '08:00', '09:40', 'R. 304')], {
        link: [
          { label: 'Google Classroom', url: 'https://classroom.google.com/c/contoh' },
          { label: 'Folder materi', url: 'https://drive.google.com/drive/folders/contoh' },
        ],
        catatan: 'Format semua makalah **APA**, spasi 1,5.\n\n- UTS 30%\n- Makalah 40%\n- UAS 30%',
      }),
      statistika: matkul('Statistika II', 'Hendra Saputra, Ph.D.', 'langit', [kelas(0, '13:00', '15:30', 'Lab Komputer 2'), kelas(3, '10:00', '11:40', 'R. 210')]),
      wirausaha: matkul('Kewirausahaan', 'Bayu Aji', 'ubi', [kelas(0, '16:00', '17:40', 'Aula Barat')]),
      akuntansi: matkul('Akuntansi Manajemen', 'Dewi Lestari, M.Ak.', 'melon', [kelas(1, '07:30', '09:10', 'R. 101')]),
      inggris: matkul('Bahasa Inggris Bisnis', '', 'jambu', [kelas(2, '10:00', '11:40', 'R. 205')]),
      hukum: matkul('Hukum Dagang', 'Surya Pratama, S.H., M.H.', 'telang', [kelas(4, '13:00', '14:40', 'R. 302')]),
    },
    tugas: {
      resume: tugas('Resume jurnal inovasi', 'wirausaha', pada(-2), 'belum'),
      makalah: tugas('Makalah Etika Bisnis', 'etika', pada(1), 'dikerjakan', {
        link: [
          { label: 'Soal', url: 'https://classroom.google.com/c/contoh/a/soal' },
          { label: 'Google Docs', url: 'https://docs.google.com/document/d/contoh' },
        ],
        catatan: 'Minimal 10 halaman, format APA.\nTopik: whistleblowing di BUMN.',
      }),
      regresi: tugas('Laporan praktikum regresi', 'statistika', pada(3, '08:00'), 'belum'),
      pitch: tugas('Pitch deck kelompok 4', 'wirausaha', pada(5, '10:00'), 'dikerjakan', { link: [{ label: 'Canva', url: 'https://www.canva.com/design/contoh' }] }),
      ringkasan: tugas('Ringkasan bab 7 sampai 9 beserta latihan soal', 'akuntansi', pada(17), 'belum'),
      buku: tugas('Kembalikan buku ke perpustakaan', null, null, 'belum'),
      kuis: tugas('Kuis bab 3', 'statistika', pada(-7, '10:00'), 'dikumpulkan'),
      esai: tugas('Esai refleksi', 'etika', pada(-14), 'dikumpulkan'),
    },
    kotakMasuk: {
      form: { url: 'https://forms.gle/contoh', teks: 'https://forms.gle/contoh', disimpanPada: pada(0, '09:12') },
      drive: {
        url: 'https://drive.google.com/drive/folders/contoh-minggu-12',
        teks: 'Materi minggu 12: https://drive.google.com/drive/folders/contoh-minggu-12',
        disimpanPada: pada(-1, '20:45'),
      },
      siakad: { url: 'https://siakad.contoh.ac.id/', teks: 'siakad.contoh.ac.id', disimpanPada: pada(-4, '07:30') },
    },
  };
}
