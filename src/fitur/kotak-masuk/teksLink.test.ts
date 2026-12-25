import { describe, expect, test } from 'vitest';
import { alamatRapi, kalimatDari, usulNama, waktuSimpan } from './teksLink';

const DRIVE = 'https://drive.google.com/drive/folders/1a?usp=sharing';

describe('kalimatDari', () => {
  test.each([
    ['di depan link', `Materi minggu 12: ${DRIVE}`, 'Materi minggu 12'],
    ['di belakang link', `${DRIVE} absen hari ini ya!`, 'absen hari ini ya!'],
    ['mengapit link', `Kumpulkan di ${DRIVE} sebelum jam 10`, 'Kumpulkan di … sebelum jam 10'],
    ['menempel ke link', `Absen:${DRIVE}`, 'Absen'],
    ['dua link berurutan', `Soal ${DRIVE} ${DRIVE} dan jawabannya`, 'Soal … dan jawabannya'],
    ['beberapa baris', `Zoom besok\n${DRIVE}\nJangan telat`, 'Zoom besok … Jangan telat'],
    ['format WhatsApp', `*Tugas 3*: _baca dulu_ laporan_akhir.pdf ${DRIVE}`, 'Tugas 3: baca dulu laporan_akhir.pdf'],
    ['emoji di ujung', `📌 Materi (revisi) 👇👇\n${DRIVE}`, 'Materi (revisi)'],
    ['jam bukan link', `Zoom jam 9.30 ${DRIVE}`, 'Zoom jam 9.30'],
  ])('%s', (_nama, teks, kalimat) => {
    expect(kalimatDari(teks)).toBe(kalimat);
  });

  test.each([DRIVE, `  ${DRIVE}\n`, 'siakad.kampus.ac.id', '', `Link: ${DRIVE}`, `linknya ${DRIVE}`, `👇 ${DRIVE}`])(
    '%j tidak menambah apa-apa',
    (teks) => {
      expect(kalimatDari(teks)).toBe('');
    },
  );
});

describe('usulNama', () => {
  const nama = (teks: string, url = DRIVE) => usulNama({ url, teks });

  test('kalimat di baris link diutamakan daripada sapaan di atasnya', () => {
    expect(nama(`Selamat pagi semua\nMateri minggu 12: ${DRIVE}\nTerima kasih`)).toBe('Materi minggu 12');
  });

  test('baris link yang tidak berisi kalimat memakai baris terdekat di atasnya, lalu di bawahnya', () => {
    expect(nama(`Selamat pagi\nMateri minggu 12\n\nLink: ${DRIVE}\nTerima kasih`)).toBe('Materi minggu 12');
    expect(nama(`${DRIVE}\n\nMateri minggu 12`)).toBe('Materi minggu 12');
  });

  test('pesan berisi dua link memakai kalimat milik link yang disimpan', () => {
    const teks = 'Soal: https://contoh.id/1\nJawaban: https://contoh.id/2';
    expect(nama(teks, 'https://contoh.id/1')).toBe('Soal');
    expect(nama(teks, 'https://contoh.id/2')).toBe('Jawaban');
  });

  test('tanpa kalimat memakai nama situsnya', () => {
    expect(nama(DRIVE)).toBe('Google Drive');
    expect(nama('siakad.kampus.ac.id', 'https://www.siakad.kampus.ac.id/')).toBe('siakad.kampus.ac.id');
    expect(nama('')).toBe('Google Drive');
  });

  test('kalimat panjang dipotong di batas kata', () => {
    expect(nama(`Selamat siang teman-teman, berikut saya sampaikan materi pertemuan 12 tentang regresi ${DRIVE}`)).toBe(
      'Selamat siang teman-teman, berikut saya sampaikan materi…',
    );
  });
});

test('alamatRapi membuang bagian yang sama di semua link', () => {
  expect(alamatRapi('https://www.siakad.kampus.ac.id/')).toBe('siakad.kampus.ac.id');
  expect(alamatRapi('http://contoh.id/a/?b=1')).toBe('contoh.id/a/?b=1');
});

test.each([
  [new Date(2026, 11, 25, 9, 12), 'Hari ini 09.12'],
  [new Date(2026, 11, 24, 23, 59), 'Kemarin 23.59'],
  [new Date(2026, 11, 21, 7, 30), '21 Des 07.30'],
  [new Date(2025, 11, 25, 7, 30), '25 Des 2025 07.30'],
])('waktuSimpan %s', (disimpanPada, label) => {
  expect(waktuSimpan(disimpanPada, new Date(2026, 11, 25, 13, 30))).toBe(label);
});
