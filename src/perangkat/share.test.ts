import { beforeEach, expect, test, vi } from 'vitest';

const hp = vi.hoisted(() => ({ native: true, bagikan: undefined as ((isi: unknown) => void) | undefined }));

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => hp.native } }));
vi.mock('@capgo/capacitor-share-target', () => ({
  CapacitorShareTarget: {
    addListener: async (_nama: string, lakukan: (isi: unknown) => void) => {
      hp.bagikan = lakukan;
      return { remove: async () => {} };
    },
  },
}));

const muat = () => import('./share');

beforeEach(() => {
  vi.resetModules();
  Object.assign(hp, { native: true, bagikan: undefined });
});

test('teks yang dibagikan diteruskan, judul halamannya menyusul di baris sendiri', async () => {
  const { saatDibagikan } = await muat();
  const terima = vi.fn();
  saatDibagikan(terima);
  hp.bagikan?.({ title: '', texts: ['Isi https://forms.gle/abc ya'], files: [] });
  hp.bagikan?.({ title: 'Silabus Etika Bisnis', texts: ['https://contoh.id/a'], files: [] });
  hp.bagikan?.({ title: 'Sama', texts: ['Sama'], files: [] });
  expect(terima.mock.calls).toEqual([
    ['Isi https://forms.gle/abc ya'],
    ['https://contoh.id/a\nSilabus Etika Bisnis'],
    ['Sama'],
  ]);
});

test('kiriman tanpa teks diabaikan', async () => {
  const { saatDibagikan } = await muat();
  const terima = vi.fn();
  saatDibagikan(terima);
  hp.bagikan?.({ title: '', texts: [], files: [] });
  expect(terima).not.toHaveBeenCalled();
});

test('di luar Android tidak memasang apa-apa', async () => {
  hp.native = false;
  const { saatDibagikan } = await muat();
  saatDibagikan(() => {})();
  expect(hp.bagikan).toBeUndefined();
});
