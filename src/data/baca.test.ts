import { describe, expect, test } from 'vitest';
import { bacaLinkMasuk, bacaMatkul, bacaTugas } from './baca';

const cap = (iso: string) => ({ toDate: () => new Date(iso) });

describe('bacaTugas', () => {
  test('dokumen lengkap', () => {
    expect(
      bacaTugas('t1', {
        judul: 'Makalah',
        matkulId: 'm1',
        deadline: cap('2026-12-26T16:59:00Z'),
        status: 'dikerjakan',
        langkah: { a: { teks: 'Cari jurnal', selesai: true, urutan: 1 } },
        link: [{ label: 'Soal', url: 'https://contoh.id/a' }],
        catatan: 'APA',
      }),
    ).toEqual({
      id: 't1',
      judul: 'Makalah',
      matkulId: 'm1',
      deadline: new Date('2026-12-26T16:59:00Z'),
      status: 'dikerjakan',
      dikumpulkanPada: null,
      langkah: [{ id: 'a', teks: 'Cari jurnal', selesai: true, urutan: 1 }],
      link: [{ label: 'Soal', url: 'https://contoh.id/a' }],
      catatan: 'APA',
    });
  });

  test('isi yang rusak diganti nilai aman, bukan membuat aplikasi gagal', () => {
    expect(bacaTugas('t1', { judul: 7, status: 'selesai', deadline: 'besok', link: 'x', matkulId: '' })).toEqual({
      id: 't1',
      judul: '',
      matkulId: null,
      deadline: null,
      status: 'belum',
      dikumpulkanPada: null, langkah: [],
      link: [],
      catatan: '',
    });
  });

  test('link berbahaya dibuang', () => {
    const { link } = bacaTugas('t1', {
      link: [{ label: 'x', url: 'javascript:alert(1)' }, null, { url: 'https://contoh.id/' }],
    });
    expect(link).toEqual([{ label: '', url: 'https://contoh.id/' }]);
  });
});

describe('bacaMatkul', () => {
  test('jadwal yang tidak masuk akal dibuang, warna tak dikenal diganti', () => {
    const matkul = bacaMatkul('m1', {
      nama: 'Statistika',
      warna: 'ungu',
      jadwal: [
        { hari: 1, mulai: '08:00', selesai: '09:40', ruang: 'R. 304' },
        { hari: 9, mulai: '08:00', selesai: '09:40' },
        { hari: 2, mulai: '8 pagi', selesai: '09:40' },
      ],
    });
    expect(matkul.warna).toBe('jambu');
    expect(matkul.jadwal).toEqual([{ hari: 1, mulai: '08:00', selesai: '09:40', ruang: 'R. 304' }]);
  });
});

test('bacaLinkMasuk membuang dokumen tanpa link yang sah', () => {
  expect(bacaLinkMasuk('k1', { url: 'file:///etc/passwd', teks: 'x' })).toBeNull();
  expect(bacaLinkMasuk('k1', { url: 'https://contoh.id/', disimpanPada: cap('2026-12-25T00:00:00Z') })).toEqual({
    id: 'k1',
    url: 'https://contoh.id/',
    teks: '',
    disimpanPada: new Date('2026-12-25T00:00:00Z'),
  });
});
