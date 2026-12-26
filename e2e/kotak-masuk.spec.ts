import type { Page } from '@playwright/test';
import { bacaDokumen, isiAkun, SEKARANG, SEMESTER, type IsiAkun } from './isi';
import { CLOUD, expect, masuk, test, type Akun } from './uji';

const DRIVE = SEMESTER.kotakMasuk!.drive!.url;

async function simpan(page: Page, isi: string) {
  await page.getByRole('textbox', { name: 'Link' }).fill(isi);
  await page.getByRole('button', { name: 'Simpan' }).click();
}

const daftar = (page: Page) => page.getByRole('list', { name: 'Link tersimpan' }).getByRole('listitem');

async function bukaDenganIsi(page: Page, akun: Akun, isi: IsiAkun = SEMESTER) {
  await isiAkun(akun.uid, isi);
  await page.clock.setFixedTime(SEKARANG);
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
}

/** Link sebuah tugas atau matkul seperti yang tersimpan di cloud, ditulis "nama → alamat". */
async function linkDiCloud({ uid }: Akun, jalur: string): Promise<string[]> {
  type Isi = { mapValue: { fields: Record<'label' | 'url', { stringValue: string }> } };
  const link = (await bacaDokumen(uid, jalur))?.link as { arrayValue: { values?: Isi[] } } | undefined;
  return (link?.arrayValue.values ?? []).map(({ mapValue: { fields } }) => `${fields.label.stringValue} → ${fields.url.stringValue}`);
}

test('simpan, buka, hapus, dan urungkan', async ({ page, akun }) => {
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await expect(page.getByText('Kotak Masuk kosong')).toBeVisible();

  await simpan(page, 'https://classroom.google.com/c/abc');
  await expect(daftar(page)).toHaveCount(1);
  await expect(page.getByRole('textbox', { name: 'Link' })).toHaveValue('');
  await expect(daftar(page).locator('time')).toHaveText(/\d{2}[.:]\d{2}/);

  const tautan = daftar(page).getByRole('link');
  await expect(tautan).toHaveAttribute('href', 'https://classroom.google.com/c/abc');
  await expect(tautan).toHaveAttribute('target', '_blank');

  await simpan(page, 'docs.google.com/document/d/1');
  await expect(daftar(page).first()).toContainText('docs.google.com');

  await daftar(page).first().getByRole('button', { name: /Hapus/ }).click();
  await expect(daftar(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(daftar(page).first()).toContainText('docs.google.com');

  // Begitu hilang dari layar, penghapusan sudah tertulis di perangkat dan harus bertahan.
  await daftar(page).first().getByRole('button', { name: /Hapus/ }).click();
  await expect(daftar(page)).toHaveCount(1);
  await page.reload();
  await expect(daftar(page)).toHaveCount(1);
  await expect(daftar(page)).toContainText('classroom.google.com');
});

test('selain http dan https ditolak dengan pesan', async ({ page, akun }) => {
  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await simpan(page, 'javascript:alert(1)');
  await expect(page.getByRole('alert')).toHaveText('Hanya link http dan https yang bisa disimpan.');
  await expect(page.getByRole('textbox', { name: 'Link' })).toHaveValue('javascript:alert(1)');
  await expect(daftar(page)).toHaveCount(0);
});

test('disimpan offline, bertahan setelah ditutup, lalu muncul di perangkat lain', async ({
  page,
  context,
  browser,
  akun,
}) => {
  const laptop = await (await browser.newContext()).newPage();
  await masuk(laptop, akun);
  await laptop.goto('/#/kotak-masuk');
  await expect(laptop.getByText('Kotak Masuk kosong')).toBeVisible();

  await masuk(page, akun);
  await page.goto('/#/kotak-masuk');
  await expect(page.getByText('Kotak Masuk kosong')).toBeVisible();
  await context.setOffline(true);
  await simpan(page, 'https://drive.google.com/makalah');
  await expect(daftar(page)).toContainText('Menunggu internet');

  // Aplikasi ditutup dan dibuka lagi. File aplikasinya ada di perangkat, tetapi cloud tetap terputus.
  await context.route(CLOUD, (rute) => rute.abort());
  await page.close();
  await context.setOffline(false);
  const dibukaLagi = await context.newPage();
  await dibukaLagi.goto('/#/kotak-masuk');
  await expect(daftar(dibukaLagi)).toContainText('drive.google.com');
  await expect(daftar(dibukaLagi)).toContainText('Menunggu internet');
  await expect(laptop.getByText('Kotak Masuk kosong')).toBeVisible();

  await context.setOffline(true);
  await context.unroute(CLOUD);
  await context.setOffline(false);
  await expect(daftar(laptop)).toContainText('drive.google.com', { timeout: 10_000 });
  await expect(daftar(dibukaLagi)).not.toContainText('Menunggu internet');
});

test('baris menampilkan nama, alamat, waktu, dan kalimat yang ikut dibagikan', async ({ page, akun }) => {
  await bukaDenganIsi(page, akun);
  await expect(daftar(page)).toHaveCount(3);
  await expect(daftar(page).nth(0)).toContainText('Hari ini 09.12');
  await expect(daftar(page).nth(1).getByRole('link')).toHaveText(/^Google Drive\s*drive\.google\.com\/drive\/folders/);
  await expect(daftar(page).nth(1)).toContainText('Materi minggu 12');
  await expect(daftar(page).nth(1)).toContainText('Kemarin 20.45');
  await expect(daftar(page).nth(2)).toContainText('21 Des 07.30');
});

test('pindah ke tugas dengan dua ketukan, lalu diurungkan', async ({ page, akun }) => {
  await bukaDenganIsi(page, akun);
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).click();
  const dialog = page.getByRole('dialog', { name: 'Rapikan link' });
  await expect(dialog.getByLabel('Nama link')).toHaveValue('Materi minggu 12');

  // Deadline terdekat dulu, dan yang sudah dikumpulkan tidak ditawarkan.
  const tugas = dialog.getByRole('list', { name: 'Pindahkan ke tugas' }).getByRole('button');
  await expect(tugas).toHaveCount(6);
  await expect(tugas.nth(0)).toContainText('Resume jurnal inovasi');
  await expect(tugas.nth(1)).toHaveText(/Makalah Etika Bisnis\s*Etika Bisnis\s*Besok/);
  await expect(tugas.last()).toContainText('Kembalikan buku');

  const awal = await linkDiCloud(akun, 'tugas/makalah');
  await tugas.nth(1).click();
  await expect(dialog).toHaveCount(0);
  await expect(daftar(page)).toHaveCount(2);
  await expect(page.getByText('Link dipindah ke Makalah Etika Bisnis.')).toBeVisible();
  await expect.poll(() => linkDiCloud(akun, 'tugas/makalah')).toEqual([...awal, `Materi minggu 12 → ${DRIVE}`]);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).toBeNull();

  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(daftar(page).nth(1)).toContainText('Materi minggu 12');
  await expect.poll(() => linkDiCloud(akun, 'tugas/makalah')).toEqual(awal);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).not.toBeNull();
});

test('pindah ke mata kuliah dengan nama baru, hanya dengan keyboard', async ({ page, akun }) => {
  await bukaDenganIsi(page, akun);
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Nama link')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Slide regresi');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Mata kuliah' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Bahasa Inggris Bisnis' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByText('Link dipindah ke Bahasa Inggris Bisnis.')).toBeVisible();
  await expect(daftar(page)).toHaveCount(2);
  await expect(daftar(page).nth(1).getByRole('button', { name: /Rapikan/ })).toBeFocused();
  await expect.poll(() => linkDiCloud(akun, 'matkul/inggris')).toEqual([`Slide regresi → ${DRIVE}`]);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).toBeNull();
});

test('pindah saat offline: hilang dari Kotak Masuk, lalu sampai di cloud tepat satu kali', async ({
  page,
  context,
  akun,
}) => {
  await bukaDenganIsi(page, akun);
  await expect(daftar(page)).toHaveCount(3);
  const awal = await linkDiCloud(akun, 'matkul/etika');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).click();
  await page.getByRole('tab', { name: 'Mata kuliah' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Etika Bisnis' }).click();
  await expect(daftar(page)).toHaveCount(2);

  // Aplikasi dibuka ulang sebelum ada internet: link tidak kembali ke Kotak Masuk, dan cloud belum berubah.
  await context.route(CLOUD, (rute) => rute.abort());
  await context.setOffline(false);
  await page.reload();
  await expect(daftar(page)).toHaveCount(2);
  expect(await linkDiCloud(akun, 'matkul/etika')).toEqual(awal);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).not.toBeNull();

  await context.setOffline(true);
  await context.unroute(CLOUD);
  await context.setOffline(false);
  await expect
    .poll(() => linkDiCloud(akun, 'matkul/etika'), { timeout: 10_000 })
    .toEqual([...awal, `Materi minggu 12 → ${DRIVE}`]);
  expect(await bacaDokumen(akun.uid, 'kotakMasuk/drive')).toBeNull();
  await expect(daftar(page)).toHaveCount(2);
});

test('tugas baru membuka formnya, dan link tetap ada sampai tugasnya disimpan', async ({ page, akun }) => {
  await bukaDenganIsi(page, akun);
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).click();
  await page.getByRole('link', { name: 'Tugas baru' }).click();
  await expect(page).toHaveURL(/#\/tugas\/baru\?dari=drive$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goBack();
  await expect(daftar(page)).toHaveCount(3);
});

test('lebih dari delapan tugas bisa dicari menurut judul atau matkulnya', async ({ page, akun }) => {
  const banyak = Array.from({ length: 6 }, (_, nomor) => [`t${nomor}`, { judul: `Latihan ${nomor}`, matkulId: 'hukum' }]);
  await bukaDenganIsi(page, akun, { ...SEMESTER, tugas: { ...SEMESTER.tugas, ...Object.fromEntries(banyak) } });
  await page.getByRole('button', { name: 'Rapikan Materi minggu 12' }).click();
  const tugas = page.getByRole('list', { name: 'Pindahkan ke tugas' }).getByRole('button');
  await expect(tugas).toHaveCount(12);
  await page.getByLabel('Cari tugas').fill('hukum');
  await expect(tugas).toHaveCount(6);
  await page.getByLabel('Cari tugas').fill('PITCH');
  await expect(tugas).toHaveText([/Pitch deck kelompok 4/]);
  await page.getByLabel('Cari tugas').fill('tidak ada');
  await expect(page.getByText('Tidak ada tugas yang cocok dengan “tidak ada”.')).toBeVisible();
});

test('link yang sudah ada di tujuan tidak menjadi ganda, dan tidak ikut hilang saat diurungkan', async ({ page, akun }) => {
  const [lama] = SEMESTER.matkul!.etika!.link!;
  const disimpanPada = SEKARANG;
  await bukaDenganIsi(page, akun, { ...SEMESTER, kotakMasuk: { sama: { url: lama!.url, teks: lama!.url, disimpanPada } } });
  await page.getByRole('button', { name: 'Rapikan Google Classroom' }).click();
  await page.getByRole('tab', { name: 'Mata kuliah' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Etika Bisnis' }).click();
  await expect.poll(() => bacaDokumen(akun.uid, 'kotakMasuk/sama')).toBeNull();
  expect(await linkDiCloud(akun, 'matkul/etika')).toEqual([`Google Classroom → ${lama!.url}`]);

  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect.poll(() => bacaDokumen(akun.uid, 'kotakMasuk/sama')).not.toBeNull();
  expect(await linkDiCloud(akun, 'matkul/etika')).toEqual([`Google Classroom → ${lama!.url}`]);
});
