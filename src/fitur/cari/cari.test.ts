import { describe, expect, test } from 'vitest';
import type { LinkMasuk, Matkul, Tugas } from '../../data/tipe';
import { cari, pecahKata, ringkas, tandai } from './cari';

const tugas = (id: string, sisa: Partial<Tugas> = {}): Tugas => ({
  id,
  judul: id,
  matkulId: null,
  deadline: null,
  status: 'belum',
  dikumpulkanPada: null, langkah: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
  ...sisa,
});

const matkul = (nama: string, sisa: Partial<Matkul> = {}): Matkul => ({
  id: nama,
  nama,
  dosen: '',
  warna: 'langit',
  stiker: null,
  semester: '',
  jadwal: [],
  link: [],
  catatan: '',
  belumTerkirim: false,
  ...sisa,
});

const masuk = (id: string, url: string, teks = url): LinkMasuk => ({
  id,
  url,
  teks,
  disimpanPada: new Date(2026, 11, 25),
  belumTerkirim: false,
});

const DATA = {
  matkul: [
    matkul('Etika Bisnis', {
      dosen: 'Ratna Wulandari, M.M.',
      link: [{ label: 'Google Classroom', url: 'https://classroom.google.com/c/NjA1' }],
      catatan: '# Penilaian\nFormat semua makalah **APA**, spasi 1,5.\n\n- UTS 30%',
    }),
    matkul('Statistika II', { link: [{ label: 'Slide minggu 3', url: 'https://contoh.id/s3' }] }),
  ],
  tugas: [
    tugas('Makalah Etika', {
      matkulId: 'Etika Bisnis',
      link: [{ label: 'Soal', url: 'https://www.kampus.ac.id/c/NjA1/details' }],
      catatan: 'Topik: whistleblowing di BUMN.',
    }),
    tugas('Laporan praktikum regresi', { matkulId: 'Statistika II' }),
    tugas('Résumé café', { link: [{ label: '', url: 'https://www.canva.com/design/abc' }] }),
  ],
  kotakMasuk: [masuk('k1', 'https://drive.google.com/x1', 'Materi minggu 12: https://drive.google.com/x1')],
};

function hasil(ketikan: string, data: Parameters<typeof cari>[1] = DATA) {
  const semua = cari(pecahKata(ketikan), data);
  return {
    tugas: semua.tugas.map(({ isi }) => isi.judul),
    matkul: semua.matkul.map(({ isi }) => isi.nama),
    link: semua.link.map(({ isi }) => isi.nama),
  };
}
const alasan = (ketikan: string, jenis: 'tugas' | 'matkul' | 'link') =>
  cari(pecahKata(ketikan), DATA)[jenis].map((satu) => satu.alasan.map(({ sumber, teks }) => `${sumber}: ${teks}`));

describe('yang dicari', () => {
  test.each([
    ['judul tugas', 'praktikum', { tugas: ['Laporan praktikum regresi'], matkul: [], link: [] }],
    ['catatan tugas', 'whistleblowing', { tugas: ['Makalah Etika'], matkul: [], link: [] }],
    ['nama link', 'soal', { tugas: ['Makalah Etika'], matkul: [], link: ['Soal'] }],
    ['alamat link', 'kampus.ac.id', { tugas: ['Makalah Etika'], matkul: [], link: ['Soal'] }],
    ['link tanpa label', 'canva', { tugas: ['Résumé café'], matkul: [], link: ['Canva'] }],
    ['nama matkul', 'statistika', { tugas: [], matkul: ['Statistika II'], link: [] }],
    ['dosen', 'wulandari', { tugas: [], matkul: ['Etika Bisnis'], link: [] }],
    ['catatan matkul', 'apa spasi', { tugas: [], matkul: ['Etika Bisnis'], link: [] }],
    ['link matkul', 'classroom', { tugas: [], matkul: ['Etika Bisnis'], link: ['Google Classroom'] }],
    ['alamat di Kotak Masuk', 'drive.google', { tugas: [], matkul: [], link: ['Google Drive'] }],
    ['teks asli di Kotak Masuk', 'materi 12', { tugas: [], matkul: [], link: ['Google Drive'] }],
  ])('%s', (_nama, ketikan, harapan) => {
    expect(hasil(ketikan)).toEqual(harapan);
  });

  test('ketikan kosong tidak menghasilkan apa-apa', () => {
    expect(hasil('   ')).toEqual({ tugas: [], matkul: [], link: [] });
  });
});

describe('cara mencocokkan', () => {
  test('setiap kata harus ada di hasil yang sama, di bagian mana pun', () => {
    expect(hasil('bumn makalah soal').tugas).toEqual(['Makalah Etika']);
    expect(hasil('bumn regresi')).toEqual({ tugas: [], matkul: [], link: [] });
  });

  test('huruf besar dan aksen diabaikan, di ketikan maupun di data', () => {
    expect(hasil('RESUME').tugas).toEqual(['Résumé café']);
    expect(hasil('makàlah').tugas).toEqual(['Makalah Etika']);
    // Aksen yang ditulis terpisah, seperti pada nama file dari Mac.
    expect(hasil('cafe', { ...DATA, tugas: [tugas('cafe\u0301')] }).tugas).toHaveLength(1);
  });

  test('link yang ditempel utuh tetap ketemu, dan "http" tidak cocok dengan semua link', () => {
    expect(hasil('https://www.kampus.ac.id/c/NjA1/details').link).toEqual(['Soal']);
    expect(hasil('http')).toEqual({ tugas: [], matkul: [], link: [] });
  });

  test('nama pemilik melengkapi kata lain, tetapi tidak cukup sendirian', () => {
    expect(hasil('slide statistika').link).toEqual(['Slide minggu 3']);
    expect(hasil('laporan statistika').tugas).toEqual(['Laporan praktikum regresi']);
    expect(hasil('etika').link).toEqual([]);
  });
});

describe('urutan', () => {
  test('cocok di judul dulu, lalu yang masih aktif, lalu deadline terdekat', () => {
    const daftar = [
      tugas('Catatan saja', { catatan: 'kuis' }),
      tugas('Kuis lama', { status: 'dikumpulkan', deadline: new Date(2026, 11, 1) }),
      tugas('Kuis nanti', { deadline: new Date(2027, 0, 9) }),
      tugas('Kuis besok', { deadline: new Date(2026, 11, 26) }),
    ];
    expect(hasil('kuis', { ...DATA, tugas: daftar }).tugas).toEqual([
      'Kuis besok',
      'Kuis nanti',
      'Kuis lama',
      'Catatan saja',
    ]);
  });

  test('judul yang memuat lebih banyak kata naik ke atas', () => {
    const daftar = [tugas('Makalah ekonomi', { catatan: 'etika' }), tugas('Makalah etika')];
    expect(hasil('makalah etika', { ...DATA, tugas: daftar }).tugas).toEqual(['Makalah etika', 'Makalah ekonomi']);
  });
});

describe('alasan', () => {
  test('hanya untuk kata yang tidak ada di judul', () => {
    expect(alasan('makalah', 'tugas')).toEqual([[]]);
    expect(alasan('makalah bumn', 'tugas')).toEqual([['Catatan: Topik: whistleblowing di BUMN.']]);
    expect(alasan('ratna uts', 'matkul')).toEqual([['Dosen: Ratna Wulandari, M.M.', 'Catatan: UTS 30%']]);
  });

  test('tanda Markdown tidak ikut tampil', () => {
    expect(alasan('makalah', 'matkul')).toEqual([['Catatan: Format semua makalah APA, spasi 1,5.']]);
    expect(alasan('penilaian', 'matkul')).toEqual([['Catatan: Penilaian']]);
  });
});

describe('tandai', () => {
  const cocok = (teks: string, ...kata: string[]) =>
    tandai(teks, kata)
      .map((satu) => (satu.cocok ? `[${satu.teks}]` : satu.teks))
      .join('');

  test('menandai semua kemunculan di tulisan aslinya', () => {
    expect(cocok('Makalah dan makalah', 'makalah')).toBe('[Makalah] dan [makalah]');
    expect(cocok('Résumé', 'resu')).toBe('[Résu]mé');
    expect(cocok('cafe\u0301 baru', 'cafe')).toBe('[cafe\u0301] baru');
  });

  test('kata yang bertumpuk menjadi satu tanda', () => {
    expect(cocok('statistika', 'stat', 'tistik')).toBe('[statistik]a');
  });

  test('tanpa kecocokan, teksnya utuh', () => {
    expect(cocok('Etika', 'x')).toBe('Etika');
    expect(tandai('', ['x'])).toEqual([]);
  });
});

describe('ringkas', () => {
  const panjang = 'Pertemuan pertama membahas silabus dan aturan kelas, sesudah itu dosen menjelaskan topik makalah akhir semester ini.';

  test('teks pendek tidak diubah', () => {
    expect(ringkas('Topik makalah', ['makalah'], 60)).toBe('Topik makalah');
  });

  test('memotong di batas kata, dan kata yang dicari selalu ikut', () => {
    expect(ringkas(panjang, ['silabus'], 60)).toBe('…pertama membahas silabus dan aturan kelas, sesudah itu dosen…');
    expect(ringkas(panjang, ['makalah'], 60)).toMatch(/^….*makalah akhir semester ini\.$/);
    expect(ringkas(panjang, ['pertemuan'], 60)).toMatch(/^Pertemuan.*…$/);
  });

  test('alamat tanpa spasi tetap memperlihatkan bagian yang cocok', () => {
    const alamat = `drive.google.com/drive/folders/${'a'.repeat(60)}makalah${'b'.repeat(30)}`;
    const hasilnya = ringkas(alamat, ['makalah'], 45);
    expect(hasilnya).toContain('makalah');
    expect(hasilnya.length).toBeLessThanOrEqual(47);
  });
});
