import { describe, expect, test } from 'vitest';
import type { Matkul, Tugas } from '../../data/tipe';
import { rencanaPengingat, type PengaturanPengingat } from './rencana';

/** Jumat, 25 Desember 2026 pukul 10.00. */
const SEKARANG = new Date(2026, 11, 25, 10, 0);
/** Rabu, 30 Desember 2026 pukul 23.59. */
const DEADLINE = new Date(2026, 11, 30, 23, 59);

const PENGATURAN: PengaturanPengingat = { aktif: true, ringkasanPagi: false, jamRingkasan: '06:30' };

function buatMatkul(isi: Partial<Matkul> = {}): Matkul {
  return {
    id: 'manajemen',
    nama: 'Manajemen',
    dosen: '',
    warna: 'melon',
    stiker: null,
    semester: '',
    jadwal: [],
    link: [],
    catatan: '',
    belumTerkirim: false,
    ...isi,
  };
}

function buatTugas(isi: Partial<Tugas> = {}): Tugas {
  return {
    id: 'makalah',
    judul: 'Makalah Etika Bisnis',
    matkulId: 'manajemen',
    deadline: DEADLINE,
    status: 'belum',
    dikumpulkanPada: null, langkah: [],
    link: [],
    catatan: '',
    belumTerkirim: false,
    ...isi,
  };
}

function rencana(tugas: Tugas[], pengaturan: Partial<PengaturanPengingat> = {}, sekarang = SEKARANG) {
  return rencanaPengingat(tugas, [buatMatkul()], { ...PENGATURAN, ...pengaturan }, sekarang);
}

describe('pengingat deadline', () => {
  test('H-3, H-1, dan 3 jam sebelumnya, lengkap dengan teks dan tujuannya', () => {
    expect(rencana([buatTugas()])).toEqual([
      {
        id: expect.any(Number),
        waktu: new Date(2026, 11, 27, 23, 59),
        judul: 'Makalah Etika Bisnis',
        isi: 'Dikumpulkan 3 hari lagi, Rabu 23.59 · Manajemen',
        tujuan: '#/tugas/makalah',
        harian: false,
      },
      {
        id: expect.any(Number),
        waktu: new Date(2026, 11, 29, 23, 59),
        judul: 'Makalah Etika Bisnis',
        isi: 'Dikumpulkan besok, Rabu 23.59 · Manajemen',
        tujuan: '#/tugas/makalah',
        harian: false,
      },
      {
        id: expect.any(Number),
        waktu: new Date(2026, 11, 30, 20, 59),
        judul: 'Makalah Etika Bisnis',
        isi: 'Dikumpulkan 3 jam lagi, Rabu 23.59 · Manajemen',
        tujuan: '#/tugas/makalah',
        harian: false,
      },
    ]);
  });

  test('jam ditulis dua angka, juga saat lewat tengah malam', () => {
    const [, , terakhir] = rencana([buatTugas({ deadline: new Date(2026, 11, 31, 0, 5) })]);
    expect(terakhir?.waktu).toEqual(new Date(2026, 11, 30, 21, 5));
    expect(terakhir?.isi).toBe('Dikumpulkan 3 jam lagi, Kamis 00.05 · Manajemen');
  });

  test.each([
    ['tanpa matkul', null],
    ['matkulnya sudah dihapus', 'sudah-dihapus'],
  ])('%s: teksnya tetap utuh', (_kasus, matkulId) => {
    expect(rencana([buatTugas({ matkulId })])[1]?.isi).toBe('Dikumpulkan besok, Rabu 23.59');
  });

  test('waktu yang sudah lewat dilewati, termasuk yang tepat sekarang', () => {
    const besok = buatTugas({ deadline: new Date(2026, 11, 26, 10, 0) });
    expect(rencana([besok]).map(({ waktu }) => waktu)).toEqual([new Date(2026, 11, 26, 7, 0)]);
  });

  test('deadline yang sudah lewat atau kosong tidak diingatkan', () => {
    expect(rencana([buatTugas({ deadline: new Date(2026, 11, 24) }), buatTugas({ deadline: null })])).toEqual([]);
  });

  test('tugas yang sudah dikumpulkan tidak diingatkan, yang sedang dikerjakan tetap', () => {
    expect(rencana([buatTugas({ status: 'dikumpulkan' })])).toEqual([]);
    expect(rencana([buatTugas({ status: 'dikerjakan' })])).toHaveLength(3);
  });

  test('urut dari yang paling dekat', () => {
    const waktu = rencana([
      buatTugas({ id: 'a', deadline: new Date(2027, 0, 20, 8, 0) }),
      buatTugas({ id: 'b', deadline: new Date(2027, 0, 5, 8, 0) }),
      buatTugas({ id: 'c', deadline: new Date(2027, 0, 6, 8, 0) }),
    ]).map((pengingat) => pengingat.waktu.getTime());
    expect(waktu).toEqual(waktu.toSorted((a, b) => a - b));
  });

  test('hanya 100 terdekat yang dijadwalkan', () => {
    const JAM = 60 * 60 * 1000;
    const tugas = Array.from({ length: 60 }, (_, i) =>
      buatTugas({ id: `tugas-${i}`, deadline: new Date(2027, 0, 5 + i, 12, 0) }),
    );
    const semuaWaktu = tugas.flatMap(({ deadline }) => [72, 24, 3].map((jam) => deadline!.getTime() - jam * JAM));

    const hasil = rencana(tugas.toReversed(), { ringkasanPagi: true });
    expect(hasil).toHaveLength(100);
    expect(hasil[0]?.harian).toBe(true);
    expect(hasil.slice(1).map(({ waktu }) => waktu.getTime())).toEqual(
      semuaWaktu.toSorted((a, b) => a - b).slice(0, 99),
    );
  });
});

describe('ringkasan harian', () => {
  test('satu ajakan membuka aplikasi, tanpa menyebut jumlah', () => {
    const [ringkasan, ...lainnya] = rencana([], { ringkasanPagi: true });
    expect(lainnya).toEqual([]);
    expect(ringkasan).toMatchObject({ harian: true, tujuan: '#/hari-ini' });
    expect(`${ringkasan?.judul} ${ringkasan?.isi}`).not.toMatch(/\d/);
    expect(ringkasan?.isi).toMatch(/Buka CariDut/);
  });

  test('waktunya kemunculan berikutnya: hari ini kalau belum lewat, besok kalau sudah', () => {
    const waktu = (jamRingkasan: string, sekarang?: Date) =>
      rencana([], { ringkasanPagi: true, jamRingkasan }, sekarang)[0]?.waktu;
    expect(waktu('18:45')).toEqual(new Date(2026, 11, 25, 18, 45));
    expect(waktu('06:30')).toEqual(new Date(2026, 11, 26, 6, 30));
    expect(waktu('10:00')).toEqual(new Date(2026, 11, 26, 10, 0));
    expect(waktu('00:00', new Date(2026, 11, 31, 23, 59, 59, 999))).toEqual(new Date(2027, 0, 1));
  });

  // Jam kosong yang lolos ke plugin akan menjadi notifikasi setiap menit.
  test.each(['', '6:30', '24:00', '06:60', 'pagi'])('jam %j diabaikan', (jamRingkasan) => {
    expect(rencana([], { ringkasanPagi: true, jamRingkasan })).toEqual([]);
  });
});

test('kedua sakelar tidak saling memengaruhi', () => {
  const judul = (pengaturan: Partial<PengaturanPengingat>) => new Set(rencana([buatTugas()], pengaturan).map((satu) => satu.judul));
  expect(judul({ aktif: false, ringkasanPagi: true })).toEqual(new Set(['Cek rencana hari ini']));
  expect(judul({ aktif: true, ringkasanPagi: false })).toEqual(new Set(['Makalah Etika Bisnis']));
  expect(judul({ aktif: false, ringkasanPagi: false })).toEqual(new Set());
});

describe('id notifikasi', () => {
  const idDari = (tugas: Tugas[], pengaturan?: Partial<PengaturanPengingat>) =>
    rencana(tugas, pengaturan).map(({ id }) => id);

  test('tetap sama walaupun judul, deadline, atau tugas lain berubah', () => {
    const semula = idDari([buatTugas()]);
    const berubah = buatTugas({ judul: 'Makalah revisi', deadline: new Date(2027, 0, 20, 8, 0) });
    expect(idDari([berubah])).toEqual(semula);
    expect(idDari([buatTugas({ id: 'lain', deadline: new Date(2027, 5, 1) }), berubah]).slice(0, 3)).toEqual(semula);
  });

  test('pengingat yang sama tetap ber-id sama setelah pengingat sebelumnya lewat', () => {
    const [, hMin1, jam3] = idDari([buatTugas()]);
    const nanti = rencana([buatTugas()], {}, new Date(2026, 11, 28, 9, 0)).map(({ id }) => id);
    expect(nanti).toEqual([hMin1, jam3]);
  });

  test('bilangan bulat 32 bit dan tidak bertabrakan untuk ribuan tugas', () => {
    // Id Firestore: 20 huruf dan angka acak. Dibuat dengan acak berbiji tetap supaya hasil tesnya tidak berubah-ubah.
    const HURUF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let biji = 7;
    const acak = () => (biji = (biji * 48271) % 2147483647);
    const idFirestore = Array.from({ length: 1500 }, () =>
      Array.from({ length: 20 }, () => HURUF[acak() % HURUF.length]).join(''),
    );
    const idBerurutan = Array.from({ length: 1500 }, (_, i) => `tugas-${i}`);

    const semua: number[] = [...idDari([], { ringkasanPagi: true })];
    for (const id of [...idFirestore, ...idBerurutan]) semua.push(...idDari([buatTugas({ id })]));

    expect(semua).toHaveLength(3 * 3000 + 1);
    expect(new Set(semua).size).toBe(semua.length);
    for (const id of semua) {
      expect(id).toBe(id | 0);
      expect(id).toBeGreaterThan(0);
    }
  });
});
