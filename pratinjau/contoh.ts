import type { CatatanHarian, Hari, IsiMakhluk, IsiMatkul, IsiRutinitas, IsiTugas, Jadwal } from '../src/data/tipe';

// Bentuknya sama dengan yang tersimpan di cloud: langkah sebagai map per id.
const keDokumen = ({ langkah, ...isi }: IsiTugas) => ({
  ...isi,
  langkah: Object.fromEntries(langkah.map(({ id, ...satu }) => [id, satu])),
});

export type Data = {
  matkul: Record<string, IsiMatkul>;
  tugas: Record<string, ReturnType<typeof keDokumen>>;
  kotakMasuk: Record<string, { url: string; teks: string; disimpanPada: Date }>;
  rutinitas: Record<string, IsiRutinitas>;
  harian: Record<string, Omit<CatatanHarian, 'id'>>;
  makhluk: Record<string, IsiMakhluk>;
};

/** Data contoh yang selalu terasa "minggu ini": kuliah hari ini ada tiga, dan deadline dihitung dari sekarang. */
export function contoh(): Data {
  const kini = new Date();
  const pada = (hari: number, jam = '23:59') => {
    const [j, m] = jam.split(':').map(Number);
    return new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + hari, j, m);
  };
  const hariIni = ((kini.getDay() + 6) % 7) + 1;
  // Tiga kuliah selalu jatuh hari ini. Sisanya di hari kerja yang lain, supaya minggunya terlihat wajar.
  const lain = [1, 2, 3, 4, 5].filter((satu) => satu !== hariIni);
  const hari = (geser: number) => (geser === 0 ? hariIni : lain[(geser - 1) % lain.length]) as Hari;
  const kelas = (geser: number, mulai: string, selesai: string, ruang: string): Jadwal => ({ hari: hari(geser), mulai, selesai, ruang });
  const matkul = (nama: string, dosen: string, warna: IsiMatkul['warna'], jadwal: Jadwal[], sisa: Partial<IsiMatkul> = {}): IsiMatkul => ({
    nama, dosen, warna, stiker: null, semester: 'Semester 5', jadwal, link: [], catatan: '', ...sisa,
  });
  const langkah = (...teks: string[]) =>
    teks.map((satu, nomor) => ({ id: `l${nomor}`, teks: satu.replace(/^x /, ''), selesai: satu.startsWith('x '), urutan: nomor + 1 }));
  const tugas = (judul: string, matkulId: string | null, deadline: Date | null, status: IsiTugas['status'], sisa: Partial<IsiTugas> = {}) => keDokumen({
    judul, matkulId, deadline, status, dikumpulkanPada: null, langkah: [], link: [], catatan: '', ...sisa,
  });
  const kebiasaan = (nama: string, stiker: IsiRutinitas['stiker'], waktu: IsiRutinitas['waktu'], target: number, urutan: number): IsiRutinitas => ({
    nama, stiker, waktu, target, urutan, hari: [1, 2, 3, 4, 5, 6, 7], bobot: 'sedang', arsip: false, pengingat: null,
  });
  const rutinitas = {
    air: kebiasaan('Minum 8 gelas air', 'air', 'bebas', 8, 1),
    baca: kebiasaan('Baca 10 menit', 'buku', 'malam', 1, 2),
    olahraga: kebiasaan('Olahraga', 'barbel', 'pagi', 1, 3),
    catatan: kebiasaan('Rapikan catatan kuliah', 'pensil', 'siang', 1, 4),
  };
  // Lima minggu ke belakang, dengan beberapa hari bolong. Tiga hari terakhir dimakan telur yang baru.
  const harian: Data['harian'] = {};
  for (let mundur = 35; mundur >= 0; mundur--) {
    const tanggal = pada(-mundur);
    const kunci = [tanggal.getFullYear(), tanggal.getMonth() + 1, tanggal.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    const untuk = mundur <= 3 ? 'baru' : 'awal';
    const isi: CatatanHarian['isi'] = {};
    Object.entries(rutinitas).forEach(([id, { target }], nomor) => {
      const jadi = mundur === 0 ? nomor === 2 : Math.abs(Math.sin(mundur * 12.9 + nomor * 78.2) * 43758.5) % 1 > 0.27 && mundur !== 12;
      if (jadi) isi[id] = { jumlah: target, makanan: 10, koin: 2, untuk };
      else if (mundur === 0 && id === 'air') isi[id] = { jumlah: 3, makanan: 0, koin: 0, untuk };
    });
    harian[kunci] = { isi, bonus: {} };
  }

  return {
    rutinitas,
    harian,
    makhluk: {
      awal: { benih: 'contoh-3', nama: 'Moci', menetas: true, didapat: pada(-36), dipilihPada: pada(-36), harga: 0, hiasan: null },
      baru: { benih: 'contoh-6', nama: '', menetas: false, didapat: pada(-4), dipilihPada: pada(-4), harga: 0, hiasan: null },
    },
    matkul: {
      etika: matkul('Etika Bisnis', 'Ratna Wulandari, M.M.', 'pepaya', [kelas(0, '08:00', '09:40', 'R. 304'), kelas(2, '13:00', '14:40', 'R. 304')], {
        link: [
          { label: 'Google Classroom', url: 'https://classroom.google.com/c/contoh' },
          { label: 'Folder materi', url: 'https://drive.google.com/drive/folders/contoh' },
        ],
        catatan: 'Format semua makalah **APA**, spasi 1,5.\n\n- UTS 30%\n- Makalah 40%\n- UAS 30%',
      }),
      statistika: matkul('Statistika II', 'Hendra Saputra, Ph.D.', 'langit', [kelas(0, '13:00', '15:30', 'Lab Komputer 2'), kelas(3, '10:00', '11:40', 'R. 210')]),
      wirausaha: matkul('Kewirausahaan', 'Bayu Aji', 'ubi', [kelas(0, '16:00', '17:40', 'Aula Barat'), kelas(4, '08:00', '09:40', 'R. 108')]),
      akuntansi: matkul('Akuntansi Manajemen', 'Dewi Lestari, M.Ak.', 'melon', [kelas(1, '07:30', '09:10', 'R. 101')]),
      inggris: matkul('Bahasa Inggris Bisnis', '', 'jambu', [kelas(2, '10:00', '11:40', 'R. 205')]),
      hukum: matkul('Hukum Dagang', 'Surya Pratama, S.H., M.H.', 'telang', [kelas(4, '13:00', '14:40', 'R. 302')]),
    },
    tugas: {
      resume: tugas('Resume jurnal inovasi', 'wirausaha', pada(-2), 'belum'),
      makalah: tugas('Makalah Etika Bisnis', 'etika', pada(1), 'dikerjakan', {
        langkah: langkah('x Cari 5 jurnal', 'x Tulis bab 1 dan 2', 'Tulis bab 3', 'Cek format APA', 'Kumpulkan di Classroom'),
        link: [
          { label: 'Soal', url: 'https://classroom.google.com/c/contoh/a/soal' },
          { label: 'Google Docs', url: 'https://docs.google.com/document/d/contoh' },
        ],
        catatan: 'Minimal 10 halaman, format APA.\nTopik: whistleblowing di BUMN.',
      }),
      regresi: tugas('Laporan praktikum regresi', 'statistika', pada(3, '08:00'), 'belum'),
      pitch: tugas('Pitch deck kelompok 4', 'wirausaha', pada(5, '10:00'), 'dikerjakan', { langkah: langkah('x Bagi tugas', 'Isi slide 1 sampai 4', 'Latihan presentasi'), link: [{ label: 'Canva', url: 'https://www.canva.com/design/contoh' }] }),
      ringkasan: tugas('Ringkasan bab 7 sampai 9 beserta latihan soal', 'akuntansi', pada(17), 'belum'),
      vocab: tugas('Vocabulary log', 'inggris', pada(5, '16:00'), 'belum'),
      neraca: tugas('Latihan neraca lajur', 'akuntansi', pada(9), 'belum'),
      buku: tugas('Kembalikan buku ke perpustakaan', null, null, 'belum'),
      kuis: tugas('Kuis bab 3', 'statistika', pada(-7, '10:00'), 'dikumpulkan', { dikumpulkanPada: pada(-7, '09:20') }),
      esai: tugas('Esai refleksi', 'etika', pada(-14), 'dikumpulkan', { dikumpulkanPada: pada(-15, '20:10') }),
      jurnal: tugas('Jurnal penyesuaian', 'akuntansi', pada(-9), 'dikumpulkan', { dikumpulkanPada: pada(-8, '07:15') }),
      survei: tugas('Survei pelanggan', 'wirausaha', pada(-20), 'dikumpulkan', { dikumpulkanPada: pada(-21, '15:00') }),
      listening: tugas('Listening practice 4', 'inggris', pada(-22), 'dikumpulkan', { dikumpulkanPada: pada(-23, '19:00') }),
      kontrak: tugas('Analisis kontrak dagang', 'hukum', pada(-29), 'dikumpulkan', { dikumpulkanPada: pada(-27, '21:00') }),
      presentasi: tugas('Presentasi bab 1', 'etika', pada(-30, '09:00'), 'dikumpulkan', { dikumpulkanPada: pada(-31, '22:00') }),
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
