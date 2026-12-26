import { expect, masuk, test } from './uji';

const HALAMAN = ['Hari Ini', 'Jadwal', 'Harian', 'Tugas', 'Mata Kuliah'];
// Judul Hari Ini adalah nama harinya.
const judul = (nama: string) => (nama === 'Hari Ini' ? /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu)$/ : nama);

test('kelima halaman bisa dibuka dari menu', async ({ page, akun }) => {
  await masuk(page, akun);
  await expect(page.getByRole('heading', { level: 1, name: judul('Hari Ini') })).toBeVisible();

  const menu = page.getByRole('navigation', { name: 'Utama' });
  for (const nama of HALAMAN) {
    await menu.getByRole('link', { name: nama }).click();
    await expect(page.getByRole('heading', { level: 1, name: judul(nama) })).toBeVisible();
    await expect(menu.getByRole('link', { name: nama })).toHaveAttribute('aria-current', 'page');
  }
});

test('tombol kembali dan muat ulang tetap di halaman yang benar', async ({ page, akun }) => {
  await masuk(page, akun);
  const menu = page.getByRole('navigation', { name: 'Utama' });
  await menu.getByRole('link', { name: 'Tugas' }).click();
  await page.getByRole('link', { name: 'Kotak Masuk' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Kotak Masuk' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Tugas' })).toBeVisible();
});

test('menu di bawah untuk HP dan di samping untuk laptop, tanpa geser mendatar', async ({ page, akun }, info) => {
  await masuk(page, akun);
  const layar = page.viewportSize()!;
  const kotak = (await page.getByRole('navigation', { name: 'Utama' }).boundingBox())!;

  if (info.project.name === 'hp') {
    expect(kotak.width).toBe(layar.width);
    expect(Math.round(kotak.y + kotak.height)).toBe(layar.height);
  } else {
    expect(kotak.x).toBe(0);
    expect(kotak.width).toBeLessThan(layar.width / 3);
  }

  for (const tautan of await page.getByRole('navigation', { name: 'Utama' }).getByRole('link').all()) {
    expect((await tautan.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const lebarIsi = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(lebarIsi).toBeLessThanOrEqual(layar.width);
});

test('tidak ada tombol di pita yang tertutup gambar', async ({ page, akun }) => {
  await masuk(page, akun);
  for (const jalur of ['hari-ini', 'jadwal', 'harian', 'tugas', 'matkul', 'kotak-masuk']) {
    await page.goto(`/#/${jalur}`);
    await page.waitForTimeout(600);
    const tertutup = await page.getByRole('banner').evaluate((pita) =>
      [...pita.querySelectorAll('a, button')]
        .filter((tombol) => {
          const { x, y, width, height } = tombol.getBoundingClientRect();
          return width > 0 && !tombol.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        })
        .map((tombol) => tombol.getAttribute('aria-label') ?? tombol.textContent),
    );
    expect(tertutup, jalur).toEqual([]);
  }
});
