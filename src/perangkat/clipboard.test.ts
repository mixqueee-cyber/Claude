import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { bacaTersalin } from './clipboard';

const hp = vi.hoisted(() => ({ native: true, baca: vi.fn<() => Promise<{ value: string; type: string }>>() }));

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => hp.native } }));
vi.mock('@capacitor/clipboard', () => ({ Clipboard: { read: hp.baca } }));

const KOSONG = new Error('There is no data on the clipboard');

beforeEach(() => {
  hp.native = true;
  hp.baca.mockReset();
  vi.useFakeTimers();
});
afterEach(() => void vi.useRealTimers());

async function hasil() {
  const janji = bacaTersalin();
  await vi.runAllTimersAsync();
  return janji;
}

test('memberikan teks yang disalin', async () => {
  hp.baca.mockResolvedValue({ value: 'https://forms.gle/abc', type: 'text/plain' });
  expect(await hasil()).toBe('https://forms.gle/abc');
  expect(hp.baca).toHaveBeenCalledTimes(1);
});

test('dicoba sekali lagi, karena Android belum memberi akses sesaat setelah aplikasi dibuka', async () => {
  hp.baca.mockRejectedValueOnce(KOSONG).mockResolvedValue({ value: 'isi', type: 'text/plain' });
  expect(await hasil()).toBe('isi');
});

test('clipboard yang memang kosong menjadi null, bukan galat', async () => {
  hp.baca.mockRejectedValue(KOSONG);
  expect(await hasil()).toBeNull();
  expect(hp.baca).toHaveBeenCalledTimes(2);
});

test('di luar Android clipboard tidak pernah dibaca', async () => {
  hp.native = false;
  expect(await hasil()).toBeNull();
  expect(hp.baca).not.toHaveBeenCalled();
});
