import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER } from './isi';
import { expect, masuk, test, type Akun } from './uji';

const DOKUMEN = `http://127.0.0.1:${process.env.VITE_PORT_FIRESTORE ?? '8080'}/v1/projects/demo-caridut/databases/(default)/documents`;

/** Menulis dokumen mentah, seolah-olah dari perangkat lain. Nilainya memakai bentuk Firestore. */
async function tulis(akun: Akun, jalur: string, fields: object, masker = '') {
  const jawaban = await fetch(`${DOKUMEN}/users/${akun.uid}/${jalur}${masker}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  expect(jawaban.ok, await jawaban.text()).toBe(true);
}
const teks = (stringValue: string) => ({ stringValue });
const angka = (nilai: number) => ({ integerValue: String(nilai) });
const peta = (fields: object) => ({ mapValue: { fields } });

const makhluk = (akun: Akun, id: string, menetas: boolean, dipilih = '2026-12-01T00:00:00Z') =>
  tulis(akun, `makhluk/${id}`, {
    benih: teks(`contoh-${id}`), nama: teks(''), menetas: { booleanValue: menetas }, harga: angka(0),
    didapat: { timestampValue: '2026-12-01T00:00:00Z' }, dipilihPada: { timestampValue: dipilih },
  });
const makanan = (akun: Akun, tanggal: string, banyak: number, koin: number, untuk = 'awal') =>
  tulis(akun, `harian/${tanggal}`, { isi: peta({ lama: peta({ jumlah: angka(1), makanan: angka(banyak), koin: angka(koin), untuk: teks(untuk) }) }) });
const kebiasaan = (akun: Akun, id: string, nama: string, target = 1) =>
  tulis(akun, `rutinitas/${id}`, { nama: teks(nama), target: angka(target), bobot: teks('sedang'), waktu: teks('pagi'), urutan: angka(1) });

async function buka(page: Page, akun: Akun, jalur = 'harian') {
  await page.clock.setFixedTime(SEKARANG);
  await masuk(page, akun);
  await page.goto(`/#/${jalur}`);
}
const judul = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

test('mulai dari nol: pilih telur, pilih kebiasaan, lalu centang', async ({ page, akun }) => {
  await buka(page, akun, 'hari-ini');
  await isiAkun(akun.uid, SEMESTER);
  await page.getByRole('link', { name: 'Pilih telur' }).click();
  await page.getByRole('button', { name: 'Telur 2' }).click();
  await expect(page.getByRole('heading', { name: 'Telur misterius' })).toBeVisible();
  await expect(page.getByText('60 makanan lagi untuk menetas')).toBeVisible();

  await page.getByRole('button', { name: 'Baca 10 menit' }).click();
  await page.getByRole('button', { name: 'Minum 8 gelas air' }).click();
  await page.getByRole('button', { name: 'Pakai 2 kebiasaan' }).click();
  await expect(page.getByText('0 dari 2 beres hari ini')).toBeVisible();

  const baca = page.getByRole('checkbox', { name: 'Baca 10 menit' });
  await baca.click();
  await expect(baca).toBeChecked();
  await expect(page.getByText('50 makanan lagi untuk menetas')).toBeVisible();
  await expect(page.getByText('4 koin')).toBeVisible();
  await expect(page.getByText('1 dari 2 beres hari ini')).toBeVisible();
  // Membatalkan mengembalikan semuanya.
  await baca.click();
  await expect(page.getByText('60 makanan lagi untuk menetas')).toBeVisible();
  await expect(page.getByText('0 koin')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Telur misterius' })).toBeVisible();
  await expect(page.getByText('0 dari 2 beres hari ini')).toBeVisible();
});

test('kebiasaan yang dihitung baru memberi makanan setelah targetnya tercapai', async ({ page, akun }) => {
  await Promise.all([makhluk(akun, 'awal', false), kebiasaan(akun, 'air', 'Minum air', 3)]);
  await buka(page, akun);
  await page.getByRole('button', { name: 'Minum air: 0/3. Tambah satu' }).click();
  await page.getByRole('button', { name: 'Minum air: 1/3. Tambah satu' }).click();
  await expect(page.getByText('60 makanan lagi')).toBeVisible();
  await page.getByRole('button', { name: 'Minum air: 2/3. Tambah satu' }).click();
  await expect(page.getByText('50 makanan lagi')).toBeVisible();
  await expect(page.getByText('Semua kebiasaan hari ini beres.')).toBeVisible();
  await page.getByRole('button', { name: 'Kurangi Minum air' }).click();
  await expect(page.getByText('60 makanan lagi')).toBeVisible();
});

test('mencentang hal yang sama di dua perangkat hanya dihitung sekali', async ({ page, context, akun }) => {
  await Promise.all([makhluk(akun, 'awal', false), kebiasaan(akun, 'baca', 'Baca')]);
  await buka(page, akun);
  await expect(page.getByRole('checkbox', { name: 'Baca' })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('checkbox', { name: 'Baca' }).click();
  await tulis(akun, 'harian/2026-12-25', {
    isi: peta({ baca: peta({ jumlah: angka(1), makanan: angka(10), koin: angka(4), untuk: teks('awal') }), olahraga: peta({ jumlah: angka(1), makanan: angka(15), koin: angka(6), untuk: teks('awal') }) }),
  });
  await context.setOffline(false);
  // 10 dari baca, sekali saja, ditambah 15 dari olahraga di perangkat lain.
  await expect(page.getByText('35 makanan lagi')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('10 koin')).toBeVisible();
});

test('telur menetas, diberi nama, dan naik level dirayakan', async ({ page, akun }) => {
  await Promise.all([makhluk(akun, 'awal', false), kebiasaan(akun, 'baca', 'Baca'), makanan(akun, '2026-12-20', 130, 40)]);
  await buka(page, akun);
  await page.getByRole('button', { name: 'Tetaskan!' }).click();
  const layar = page.getByRole('dialog', { name: 'Menetaskan telur' });
  for (const ketukan of [0, 1, 2]) await layar.getByRole('button', { name: `Ketuk telur, ${ketukan} dari 3` }).click();
  await expect(layar.getByText(/menetas!/)).toBeVisible();
  await layar.getByRole('button', { name: 'Rawat dia' }).click();
  await expect(layar).toHaveCount(0);
  await expect(page.getByText('Level 2, bayi')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Baca' }).click();
  await expect(page.getByText(/naik ke level 3! Sekarang bayi\./)).toBeVisible();

  await page.getByRole('main').page().getByRole('heading', { level: 2 }).first().getByRole('link').click();
  await page.getByLabel('Nama panggilan').fill('Moci');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(judul(page, 'Moci')).toBeVisible();

  await page.getByRole('button', { name: /Kacamata/ }).click();
  await expect(page.getByRole('button', { name: /Kacamata/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('4 koin', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Toga wisuda/ })).toBeDisabled();
  await page.reload();
  await expect(judul(page, 'Moci')).toBeVisible();
  await expect(page.getByRole('button', { name: /Kacamata/ })).toHaveAttribute('aria-pressed', 'true');
});

test('telur dibeli dengan koin, dan makanan pindah ke makhluk yang dipilih', async ({ page, akun }) => {
  await Promise.all([makhluk(akun, 'awal', true), kebiasaan(akun, 'baca', 'Baca'), makanan(akun, '2026-12-20', 1260, 104)]);
  await buka(page, akun, 'harian?tab=kandang');
  // Makhluk yang sudah dewasa meninggalkan telur, sekali saja.
  await page.getByRole('button', { name: 'Ambil' }).click();
  await expect(page.getByRole('button', { name: 'Ambil' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Beli' }).click();
  await expect(page.getByText('Kurang 96 koin lagi.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Beli' })).toBeDisabled();
  await expect(page.getByRole('link', { name: /Telur misterius/ })).toHaveCount(2);

  await page.getByRole('link', { name: /Telur misterius/ }).first().click();
  await page.getByRole('button', { name: 'Beri makan yang ini' }).click();
  await expect(page.getByText('Sedang kamu beri makan.')).toBeVisible();
  await page.goto('/#/harian');
  await page.getByRole('checkbox', { name: 'Baca' }).click();
  await expect(page.getByText('50 makanan lagi untuk menetas')).toBeVisible();
});

test('tugas kuliah ikut memberi makan, dan mengurungkannya mencabut hadiahnya', async ({ page, akun }) => {
  await Promise.all([isiAkun(akun.uid, SEMESTER), makhluk(akun, 'awal', false)]);
  await buka(page, akun, 'tugas/makalah');
  await page.locator('label', { has: page.getByRole('radio', { name: 'Dikumpulkan' }) }).click();
  await expect(page.getByText('Mantap, satu tugas selesai! +30 makanan')).toBeVisible();
  await expect.poll(async () => JSON.stringify(await bacaDokumen(akun.uid, 'harian/2026-12-25'))).toContain('tugas_makalah');
  expect(JSON.stringify(await bacaDokumen(akun.uid, 'tugas/makalah'))).toContain('"dikumpulkanPada":{"timestampValue"');
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect.poll(async () => JSON.stringify(await bacaDokumen(akun.uid, 'harian/2026-12-25'))).not.toContain('tugas_makalah');
  await expect(page.getByRole('radio', { name: 'Dikerjakan' })).toBeChecked();
});

test('kebiasaan diatur sendiri: buat, ubah, hentikan, lalu lanjutkan', async ({ page, akun }) => {
  await makhluk(akun, 'awal', false);
  await buka(page, akun, 'harian/baru');
  await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
  await expect(page.getByRole('alert')).toContainText('Tulis dulu kebiasaannya');
  await page.getByLabel('Kebiasaan', { exact: true }).fill('Hafalan');
  await page.getByText('Dihitung').click();
  await page.getByLabel('Berapa kali sehari').fill('4');
  // 25 Desember 2026 hari Jumat.
  await page.getByText('Sab', { exact: true }).click();
  await page.getByText('Min', { exact: true }).click();
  await page.getByRole('switch', { name: 'Ingatkan aku' }).click();
  await expect(page.getByLabel('Jam pengingat')).toHaveValue('19:00');
  await page.getByLabel('Jam pengingat').fill('21:15');
  await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
  await page.goto('/#/harian');
  await expect(page.getByRole('button', { name: 'Hafalan: 0/4. Tambah satu' })).toBeVisible();

  await page.getByRole('link', { name: 'Atur', exact: true }).click();
  await expect(page.getByText('Sen, Sel, Rab, Kam, Jum, kapan saja, diingatkan 21.15')).toBeVisible();
  await page.getByRole('link', { name: 'Ubah Hafalan' }).click();
  await page.getByText('Jum', { exact: true }).click();
  await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
  await expect(page.getByText('Sen, Sel, Rab, Kam, kapan saja, diingatkan 21.15')).toBeVisible();
  await page.goto('/#/harian');
  await expect(page.getByText('Tidak ada kebiasaan yang dijadwalkan hari ini.')).toBeVisible();

  await page.goto('/#/harian/atur');
  await page.getByRole('link', { name: 'Ubah Hafalan' }).click();
  await page.getByRole('button', { name: 'Hentikan sementara' }).click();
  await expect(page.getByRole('heading', { name: 'Berhenti sementara' })).toBeVisible();
  await page.getByRole('button', { name: 'Lanjutkan' }).click();
  await expect(page.getByRole('link', { name: 'Ubah Hafalan' })).toBeVisible();
});

test('pantauan: kesimpulan, dan rincian saat grafiknya diketuk', async ({ page, akun }) => {
  await Promise.all([isiAkun(akun.uid, SEMESTER), makhluk(akun, 'awal', false), kebiasaan(akun, 'baca', 'Baca')]);
  await buka(page, akun, 'hari-ini');
  await page.getByRole('tab', { name: 'Pantauan' }).click();
  await expect(page.getByText('3 deadline, tidak ada yang menumpuk di hari yang sama.')).toBeVisible();
  await page.getByRole('button', { name: 'Senin, 28 Des: 1 deadline' }).click();
  await expect(page.getByRole('link', { name: 'Laporan praktikum regresi' })).toBeVisible();
  await expect(page.getByText('Belum ada tugas yang tercatat dikumpulkan.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Kewirausahaan.*2 tugas/ })).toBeVisible();
});
