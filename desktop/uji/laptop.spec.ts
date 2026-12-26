import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { _electron, type ElectronApplication, type Page } from '@playwright/test';
import { isiAkun, SEMESTER } from '../../e2e/isi';
import { expect, isiFormMasuk, test as dasar, type Akun } from '../../e2e/uji';
import { buatJaringan } from './jaringan';
import { APLIKASI } from './siapkan';

// Sandbox Chromium tidak bisa dipakai oleh root, misalnya di container.
const TANPA_SANDBOX = process.getuid?.() === 0;

type Laptop = {
  jaringan: Awaited<ReturnType<typeof buatJaringan>>;
  env: Record<string, string>;
  buka: () => Promise<{ aplikasi: ElectronApplication; halaman: Page }>;
};

// Satu laptop punya satu folder data, yang bertahan walaupun aplikasinya ditutup dan dibuka lagi.
const test = dasar.extend<{ laptop: Laptop }>({
  laptop: async ({}, use) => {
    const folder = await mkdtemp(join(tmpdir(), 'caridut-laptop-'));
    const jaringan = await buatJaringan();
    const env = { ...(process.env as Record<string, string>), XDG_CONFIG_HOME: folder };
    let terakhir: ElectronApplication | undefined;

    await use({
      jaringan,
      env,
      buka: async () => {
        const aplikasi = await _electron.launch({
          executablePath: APLIKASI,
          args: [`--proxy-server=127.0.0.1:${jaringan.port}`, '--proxy-bypass-list=<-loopback>'],
          chromiumSandbox: !TANPA_SANDBOX,
          env,
        });
        terakhir = aplikasi;
        return { aplikasi, halaman: await aplikasi.firstWindow() };
      },
    });

    await terakhir?.close();
    jaringan.tutup();
    await rm(folder, { recursive: true, force: true });
  },
});

const menu = (halaman: Page) => halaman.getByRole('navigation', { name: 'Utama' });
const daftar = (halaman: Page) => halaman.getByRole('list', { name: 'Link tersimpan' }).getByRole('listitem');

async function bukaKotakMasuk(halaman: Page) {
  await halaman.getByRole('link', { name: /^Kotak Masuk/ }).click();
}

async function simpan(halaman: Page, url: string) {
  await halaman.getByRole('textbox', { name: 'Link' }).fill(url);
  await halaman.getByRole('button', { name: 'Simpan' }).click();
}

async function linkDiCloud({ uid }: Akun): Promise<string[]> {
  const jawaban = await fetch(
    `http://127.0.0.1:${process.env.VITE_PORT_FIRESTORE ?? '8080'}/v1/projects/demo-caridut/databases/(default)/documents/users/${uid}/kotakMasuk`,
    { headers: { Authorization: 'Bearer owner' } },
  );
  type Isi = { documents?: { fields: { url: { stringValue: string } } }[] };
  return ((await jawaban.json()) as Isi).documents?.map(({ fields }) => fields.url.stringValue).sort() ?? [];
}

test('login dan link bertahan saat dibuka ulang tanpa internet, lalu terkirim', async ({ laptop, akun }) => {
  const pertama = 'https://classroom.google.com/c/abc';
  const kedua = 'https://drive.google.com/makalah';

  const sebelum = await laptop.buka();
  await isiFormMasuk(sebelum.halaman, akun);
  await bukaKotakMasuk(sebelum.halaman);
  await simpan(sebelum.halaman, pertama);
  await expect.poll(() => linkDiCloud(akun)).toEqual([pertama]);
  await expect(daftar(sebelum.halaman)).not.toContainText('Menunggu internet');

  laptop.jaringan.putuskan();
  await simpan(sebelum.halaman, kedua);
  await expect(daftar(sebelum.halaman).first()).toContainText('Menunggu internet');
  await sebelum.aplikasi.close();

  const { halaman } = await laptop.buka();
  await bukaKotakMasuk(halaman);
  await expect(daftar(halaman)).toHaveCount(2);
  await expect(daftar(halaman).filter({ hasText: 'drive.google.com' })).toContainText('Menunggu internet');
  await expect(daftar(halaman).filter({ hasText: 'classroom.google.com' })).not.toContainText('Menunggu internet');
  expect(await linkDiCloud(akun)).toEqual([pertama]);

  laptop.jaringan.sambungkan();
  // Firestore mencoba lagi dengan jeda yang makin panjang.
  await expect.poll(() => linkDiCloud(akun), { timeout: 20_000 }).toEqual([pertama, kedua]);
  await expect(daftar(halaman).filter({ hasText: 'Menunggu internet' })).toHaveCount(0);
});

test('link luar dibuka di browser, dan navigasi lain ditolak', async ({ laptop, akun }) => {
  const { aplikasi, halaman } = await laptop.buka();
  await aplikasi.evaluate(({ shell }) => {
    const dibuka: string[] = [];
    Object.assign(globalThis, { dibuka });
    shell.openExternal = async (url) => void dibuka.push(url);
  });
  const dibuka = () => aplikasi.evaluate(() => (globalThis as unknown as { dibuka: string[] }).dibuka.splice(0));
  const ikuti = (href: string, target: string) =>
    halaman.evaluate(
      ([href, target]) => {
        const tautan = Object.assign(document.createElement('a'), { href, target });
        document.body.append(tautan);
        tautan.click();
        tautan.remove();
      },
      [href, target] as const,
    );

  await isiFormMasuk(halaman, akun);
  await bukaKotakMasuk(halaman);
  await simpan(halaman, 'https://classroom.google.com/c/abc');
  await daftar(halaman).getByRole('link').click();
  await expect.poll(dibuka).toEqual(['https://classroom.google.com/c/abc']);
  await ikuti('https://contoh.id/', '');
  await expect.poll(dibuka).toEqual(['https://contoh.id/']);

  const alamat = halaman.url();
  for (const jahat of ['javascript:void(window.bobol = true)', 'file:///etc/passwd', 'mailto:a@contoh.id', 'app://lain/']) {
    await ikuti(jahat, '');
    await ikuti(jahat, '_blank');
  }
  // Navigasi berjalan di belakang layar. Link yang sah di urutan terakhir memastikan semuanya sudah diproses.
  await ikuti('https://contoh.id/akhir', '');
  await expect.poll(dibuka).toEqual(['https://contoh.id/akhir']);
  expect(halaman.url()).toBe(alamat);
  expect(aplikasi.windows()).toHaveLength(1);
  // Setelah navigasi yang ditolak, locator Playwright terus menunggu halaman baru. Jadi isinya dibaca langsung.
  const isi = await halaman.evaluate(() => ({ bobol: 'bobol' in window, teks: document.body.innerText }));
  expect(isi.bobol).toBe(false);
  expect(isi.teks).toContain('classroom.google.com');
});

test('halaman tidak bisa membaca file di luar dist, memakai Node, atau mendapat izin', async ({ laptop }) => {
  const { halaman } = await laptop.buka();
  await expect(halaman.getByRole('button', { name: 'Masuk' })).toBeVisible();
  const status = (jalur: string) => halaman.evaluate(async (jalur) => (await fetch(jalur)).status, jalur);
  expect(await status('/index.html')).toBe(200);
  expect(await status('/..%2fpackage.json')).toBe(404);
  expect(await status('/..%2f..%2f..%2f..%2f..%2f..%2f..%2f..%2f..%2f..%2f..%2f..%2fetc%2fpasswd')).toBe(404);
  expect(await halaman.evaluate(() => [typeof require, typeof process])).toEqual(['undefined', 'undefined']);
  expect(await halaman.evaluate(() => Notification.requestPermission())).toBe('denied');
});

test('semua halaman tampil tanpa ada yang diblokir CSP', async ({ laptop, akun }) => {
  await isiAkun(akun.uid, SEMESTER);
  const { halaman } = await laptop.buka();
  const diblokir: string[] = [];
  halaman.on('console', (pesan) => {
    if (pesan.text().includes('Content Security Policy')) diblokir.push(pesan.text());
  });
  await halaman.reload();
  await isiFormMasuk(halaman, akun);
  for (const nama of ['Hari Ini', 'Jadwal', 'Harian', 'Tugas', 'Mata Kuliah']) {
    await menu(halaman).getByRole('link', { name: nama }).click();
    await expect(menu(halaman).getByRole('link', { name: nama })).toHaveAttribute('aria-current', 'page');
  }
  await bukaKotakMasuk(halaman);
  await expect(daftar(halaman)).toHaveCount(3);
  await expect.poll(() => halaman.evaluate(() => document.fonts.check('16px "Anek Latin"'))).toBe(true);
  expect(diblokir).toEqual([]);
});

test('ukuran jendela diingat, dan peluncuran kedua tidak membuka jendela baru', async ({ laptop }) => {
  const batas = { x: 40, y: 30, width: 700, height: 600 };
  const ukuran = (aplikasi: ElectronApplication) =>
    aplikasi.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map((jendela) => jendela.getBounds()));

  const { aplikasi } = await laptop.buka();
  await aplikasi.evaluate(({ BrowserWindow }, batas) => BrowserWindow.getAllWindows()[0]!.setBounds(batas), batas);
  // Electron baru mencatat ukurannya sekitar 0,2 detik setelah jendela berhenti diubah.
  await new Promise((selesai) => setTimeout(selesai, 500));
  await aplikasi.close();

  const dibukaLagi = (await laptop.buka()).aplikasi;
  expect(await ukuran(dibukaLagi)).toEqual([batas]);
  const kedua = spawnSync(APLIKASI, TANPA_SANDBOX ? ['--no-sandbox'] : [], { env: laptop.env, timeout: 10_000 });
  expect(kedua.status).toBe(0);
  expect(await ukuran(dibukaLagi)).toEqual([batas]);
});
