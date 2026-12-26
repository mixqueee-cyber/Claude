export {};

type Hot = { ready?: (mulai: (data: Record<string, unknown>) => void) => void; snapshot?: (ambil: () => unknown) => void; data?: unknown };
const hot = (window as { claude?: { hot?: Hot } }).claude?.hot;
const g = globalThis as Record<string, unknown>;

// Tanggal ikut berubah menjadi teks saat disimpan, jadi dikembalikan dulu.
const TANGGAL = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/;
const hidupkan = (_: string, nilai: unknown) => (typeof nilai === 'string' && TANGGAL.test(nilai) ? new Date(nilai) : nilai);

async function mulai(data: { hash?: string; data?: string } = {}) {
  if (data.hash) g.__hash = data.hash;
  if (data.data) g.__data = JSON.parse(data.data, hidupkan);
  await import('./alamat');
  const { salinan } = await import('./cloud');
  hot?.snapshot?.(() => ({ hash: (g.__lokasi as { hash: string }).hash, data: JSON.stringify(salinan()) }));
  await import('../src/main');
}

if (hot?.ready) hot.ready((data) => void mulai(data));
else void mulai((hot?.data as object | undefined) ?? {});
