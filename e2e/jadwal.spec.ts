import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { expect, masuk, test, type Akun } from './uji';

async function siapkan(page: Page, akun: Akun, jalur: string) {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  await masuk(page, akun);
  await page.goto(`/#/${jalur}`);
}

test('seminggu: setiap kuliah ada di harinya, dan bisa dibuka', async ({ page, akun }) => {
  await siapkan(page, akun, 'hari-ini');
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Jadwal' }).click();

  const jumat = page.getByRole('list', { name: 'Jumat' });
  await expect(jumat.getByRole('link')).toHaveCount(3);
  await expect(page.getByRole('list', { name: 'Senin' }).getByRole('link')).toHaveCount(2);
  await expect(page.getByRole('list', { name: 'Sabtu' })).toHaveCount(0);

  // Letaknya mengikuti jam: yang mulai lebih siang berada lebih bawah.
  const atas = async (nama: RegExp) => (await jumat.getByRole('link', { name: nama }).boundingBox())!.y;
  expect(await atas(/Etika Bisnis/)).toBeLessThan(await atas(/Statistika II/));
  expect(await atas(/Statistika II/)).toBeLessThan(await atas(/Kewirausahaan/));

  await jumat.getByRole('link', { name: 'Statistika II, 13.00 sampai 15.30, Lab Komputer 2' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Statistika II' })).toBeVisible();
});

test('kalender: ketuk tanggal, lihat tugasnya, lalu tambah tugas di tanggal itu', async ({ page, akun }) => {
  await siapkan(page, akun, 'jadwal');
  await page.getByRole('tab', { name: 'Kalender deadline' }).click();
  await expect(page.getByRole('heading', { name: 'Desember 2026' })).toBeVisible();

  const harian = page.getByRole('region', { name: 'Tugas di tanggal ini' });
  await expect(harian).toContainText('Tidak ada deadline di tanggal ini.');
  await page.getByRole('button', { name: 'Senin, 28 Desember 2026, 1 deadline' }).click();
  await expect(harian.getByRole('link', { name: /Laporan praktikum regresi/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /11 Desember 2026, 1 deadline, 1 sudah dikumpulkan/ })).toBeVisible();

  await harian.getByRole('link', { name: 'Tugas di tanggal ini' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas baru' })).toBeVisible();
  await expect(page.getByLabel('Deadline')).toHaveValue('2026-12-28');
  await expect(page.getByLabel('Jam')).toHaveValue('23:59');
  await page.getByLabel('Judul').fill('Kuis tambahan');
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(harian.getByRole('link', { name: /Kuis tambahan/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Senin, 28 Desember 2026, 2 deadline' })).toHaveAttribute('aria-pressed', 'true');
});

test('kalender: pindah bulan dengan tombol, dan tanggal dengan keyboard', async ({ page, akun }) => {
  await siapkan(page, akun, 'jadwal?tab=kalender&tanggal=2026-12-31');
  await page.getByRole('button', { name: 'Bulan berikutnya' }).click();
  await page.getByRole('button', { name: 'Bulan berikutnya' }).click();
  // 31 tidak ada di Februari, jadi dipakai tanggal terakhirnya.
  await expect(page.getByRole('button', { name: /28 Februari 2027/ })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: /28 Februari 2027/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Senin, 1 Maret 2027' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Maret 2027' })).toBeVisible();

  await page.getByRole('button', { name: 'Hari ini', exact: true }).click();
  await expect(page.getByRole('button', { name: /25 Desember 2026, hari ini/ })).toHaveAttribute('aria-pressed', 'true');
});

test('checklist: tambah, centang, ubah, buang, lalu kumpulkan', async ({ page, akun }) => {
  await siapkan(page, akun, 'tugas/regresi');
  const isian = page.getByLabel('Tambah langkah');
  await isian.fill('Olah data');
  await isian.press('Enter');
  await expect(isian).toBeFocused();
  await isian.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text', '- Tulis pembahasan\n- Cek ejaan');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(page.getByRole('checkbox')).toHaveCount(3);
  await expect(page.getByText('0/3 langkah')).toBeVisible();

  // Langkah pertama yang dicentang membuat tugasnya "Dikerjakan".
  await expect(page.getByRole('radio', { name: 'Belum' })).toBeChecked();
  await page.getByText('Olah data').click();
  await expect(page.getByRole('checkbox', { name: 'Olah data' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Dikerjakan' })).toBeChecked();

  await page.getByRole('button', { name: 'Ubah', exact: true }).click();
  await page.getByLabel('Ubah langkah: Tulis pembahasan').fill('Tulis pembahasan dan simpulan');
  await page.getByRole('button', { name: 'Buang langkah: Cek ejaan' }).click();
  await page.getByRole('button', { name: 'Selesai mengubah' }).click();
  await expect(page.getByText('1/2 langkah')).toBeVisible();

  await page.getByText('Tulis pembahasan dan simpulan').click();
  await page.getByRole('button', { name: 'Sudah', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Dikumpulkan' })).toBeChecked();
  await expect(page.getByText('Mantap, satu tugas selesai!')).toBeVisible();
  await expect.poll(async () => JSON.stringify(await bacaDokumen(akun.uid, 'tugas/regresi'))).toContain('"dikumpulkan"');

  await page.reload();
  await expect(page.getByText('2/2 langkah')).toBeVisible();
});

test('checklist dari dua perangkat tidak saling menimpa', async ({ page, context, akun }) => {
  await siapkan(page, akun, 'tugas/regresi');
  const isian = page.getByLabel('Tambah langkah');
  await isian.fill('Dari HP');
  await isian.press('Enter');
  await expect.poll(async () => JSON.stringify(await bacaDokumen(akun.uid, 'tugas/regresi'))).toContain('Dari HP');

  await context.setOffline(true);
  await page.getByText('Dari HP').click();
  const port = process.env.VITE_PORT_FIRESTORE ?? '8080';
  const jawaban = await fetch(
    `http://127.0.0.1:${port}/v1/projects/demo-caridut/databases/(default)/documents/users/${akun.uid}/tugas/regresi?updateMask.fieldPaths=langkah.laptop`,
    {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: { langkah: { mapValue: { fields: { laptop: { mapValue: { fields: { teks: { stringValue: 'Dari laptop' }, urutan: { integerValue: '9' } } } } } } } },
      }),
    },
  );
  expect(jawaban.ok).toBe(true);
  await context.setOffline(false);
  await expect(page.getByText('1/2 langkah')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('checkbox', { name: 'Dari HP' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Dari laptop' })).not.toBeChecked();
});

test('langkah bisa diisi sejak tugas dibuat, dan ikut dicari', async ({ page, akun }) => {
  await siapkan(page, akun, 'tugas/baru');
  await page.getByLabel('Judul').fill('Proposal usaha');
  const isian = page.getByLabel('Tambah langkah');
  await isian.fill('Wawancara penjual');
  // Enter di sini menambah langkah, bukan mengirim formnya.
  await isian.press('Enter');
  await expect(page.getByLabel('Ubah langkah: Wawancara penjual')).toBeVisible();
  await page.getByRole('button', { name: 'Simpan tugas' }).click();
  await page.getByRole('button', { name: 'Lihat' }).click();
  await expect(page.getByText('0/1 langkah')).toBeVisible();
  await page.goto('/#/cari?q=wawancara');
  await expect(page.getByRole('link', { name: /Proposal usaha/ }).first()).toBeVisible();
});

test('stiker mengikuti nama matkul sampai dipilih sendiri', async ({ page, akun }) => {
  await siapkan(page, akun, 'matkul/baru');
  await page.getByLabel('Nama').fill('Kimia Dasar');
  await expect(page.getByRole('radio', { name: 'Labu kimia' })).toBeChecked();
  await page.locator('label', { has: page.getByRole('radio', { name: 'Atom' }) }).click();
  await page.getByLabel('Nama').fill('Statistika Kimia');
  await expect(page.getByRole('radio', { name: 'Atom' })).toBeChecked();
  await page.getByRole('button', { name: 'Simpan matkul' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Statistika Kimia' })).toBeVisible();
  await page.getByRole('link', { name: 'Ubah matkul' }).click();
  await expect(page.getByRole('radio', { name: 'Atom' })).toBeChecked();
});
