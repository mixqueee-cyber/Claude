import { pasangHpTiruan } from './hpTiruan';
import { isiAkun, SEKARANG, SEMESTER } from './isi';
import { expect, masuk, test } from './uji';

test.skip(({ isMobile }) => !isMobile, 'Fitur ini hanya ada di HP.');

test('pengingat mengikuti tugas, pengaturan, dan keluar dari akun', async ({ page, akun }) => {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  const hp = await pasangHpTiruan(page, { izin: 'prompt' });
  await masuk(page, akun);

  const judul = async () => (await hp.terjadwal()).map(({ title }) => title);
  await expect.poll(judul).toContain('Makalah Etika Bisnis');
  expect((await hp.panggilan()).filter(({ methodName }) => methodName === 'requestPermissions')).toHaveLength(1);
  expect(await judul()).toContain('Cek rencana hari ini');
  expect(await judul()).not.toContain('Kuis bab 3');
  expect((await hp.terjadwal()).every(({ isExactNotification, channelId }) => isExactNotification && channelId)).toBe(true);

  await page.getByRole('button', { name: /^Makalah Etika Bisnis: dikerjakan/ }).click();
  await expect.poll(judul).not.toContain('Makalah Etika Bisnis');
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect.poll(judul).toContain('Makalah Etika Bisnis');

  await page.getByRole('link', { name: 'Pengaturan' }).click();
  await page.getByRole('switch', { name: 'Pengingat deadline' }).click();
  await expect.poll(judul).toEqual(['Cek rencana hari ini']);

  await page.getByRole('button', { name: 'Kirim pengingat uji' }).click();
  await expect(page.getByText(/muncul 5 menit lagi/)).toBeVisible();
  expect(await judul()).toHaveLength(4);

  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(page.getByRole('heading', { name: 'Masuk' })).toBeVisible();
  expect(await judul()).not.toContain('Cek rencana hari ini');
});

test('mengetuk notifikasi membuka tugasnya', async ({ page, akun }) => {
  await page.clock.setFixedTime(SEKARANG);
  await isiAkun(akun.uid, SEMESTER);
  const hp = await pasangHpTiruan(page);
  await masuk(page, akun);
  await hp.kirim('localNotificationActionPerformed', { notification: { id: 1, extra: { tujuan: '#/tugas/regresi' } } });
  await expect(page.getByRole('heading', { level: 1, name: 'Laporan praktikum regresi' })).toBeVisible();
});

test('link dari menu Bagikan langsung tersimpan dan tidak pernah ganda', async ({ page, akun }) => {
  const hp = await pasangHpTiruan(page);
  await masuk(page, akun);
  const daftar = page.getByRole('list', { name: 'Link tersimpan' }).getByRole('listitem');
  const pesan = { title: '', texts: ['Teman-teman, kumpul di sini ya: https://forms.gle/abc. Paling lambat Jumat!'] };

  await hp.kirim('shareReceived', pesan);
  await expect(page.getByRole('heading', { level: 1, name: 'Kotak Masuk' })).toBeVisible();
  await expect(daftar).toHaveCount(1);
  await expect(daftar.getByRole('link')).toHaveAttribute('href', 'https://forms.gle/abc');

  await hp.kirim('shareReceived', pesan);
  await expect(page.getByText('Link ini sudah ada di Kotak Masuk.')).toBeVisible();
  await expect(daftar).toHaveCount(1);

  await hp.kirim('shareReceived', { title: '', texts: ['Besok kelas diganti jam 10.30 ya'] });
  await expect(page.getByText('Tidak ada link di teks yang dibagikan.')).toBeVisible();
  await expect(daftar).toHaveCount(1);
});

test('link yang disalin ditawarkan sekali saja', async ({ page, akun }) => {
  const hp = await pasangHpTiruan(page, { tersalin: 'password-rahasia-123' });
  await masuk(page, akun);
  const tawaran = page.getByRole('region', { name: 'Link yang baru disalin' });
  await expect(tawaran).toHaveCount(0);

  await hp.salin('cek https://drive.google.com/materi');
  await hp.tampilLagi();
  await expect(tawaran).toContainText('Google Drive');
  await tawaran.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Link disimpan ke Kotak Masuk.')).toBeVisible();
  await expect(tawaran).toHaveCount(0);

  await hp.salin('https://contoh.id/ditolak');
  await hp.tampilLagi();
  await tawaran.getByRole('button', { name: 'Jangan' }).click();
  await hp.tampilLagi();
  await expect(tawaran).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('password-rahasia');
});
