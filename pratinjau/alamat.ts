// Alamat dan riwayat di dalam memori. Halaman pratinjau tampil di dalam bingkai yang alamatnya tidak bisa dipakai bebas,
// tetapi tombol kembali di HP tetap harus berfungsi, jadi riwayat browser dipakai tanpa mengubah alamatnya.
type Keadaan = { nomor: number };
const g = globalThis as Record<string, unknown>;
const daftar: string[] = [(g.__hash as string) ?? '#/hari-ini'];
let nomor = 0;

const berubah = () => window.dispatchEvent(new Event('hashchange'));
history.replaceState({ nomor } satisfies Keadaan, '');
window.addEventListener('popstate', ({ state }) => {
  nomor = Math.min((state as Keadaan | null)?.nomor ?? 0, daftar.length - 1);
  berubah();
});

const lokasi = {
  get hash() {
    return daftar[nomor]!;
  },
  set hash(baru: string) {
    if (baru === daftar[nomor]) return;
    daftar.splice(++nomor, Infinity, baru);
    history.pushState({ nomor } satisfies Keadaan, '');
    berubah();
  },
  replace(baru: string) {
    daftar[nomor] = baru;
    berubah();
  },
  reload: () => window.location.reload(),
};

g.__lokasi = lokasi;
g.__riwayat = { get length() { return nomor + 1; }, back: () => history.back(), go: (langkah: number) => history.go(langkah) };
const catatan = (index: number) => ({ index, url: `https://pratinjau/${daftar[index]}` });
g.__navigasi = { entries: () => daftar.map((_, index) => catatan(index)), get currentEntry() { return catatan(nomor); } };

const simpanan = new Map<string, string>();
g.__simpanan = { getItem: (k: string) => simpanan.get(k) ?? null, setItem: (k: string, v: string) => void simpanan.set(k, v) };

document.addEventListener('click', (event) => {
  const tautan = (event.target as Element).closest?.('a[href^="#/"]');
  if (!tautan || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  lokasi.hash = tautan.getAttribute('href')!;
});
export {};
