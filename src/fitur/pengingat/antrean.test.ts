import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buatAntrean } from './antrean';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test('perubahan beruntun hanya menjalankan yang terakhir, setelah reda', async () => {
  const antre = buatAntrean(500);
  const jejak: string[] = [];
  antre(async () => void jejak.push('a'));
  await vi.advanceTimersByTimeAsync(400);
  antre(async () => void jejak.push('b'));
  await vi.advanceTimersByTimeAsync(499);
  expect(jejak).toEqual([]);
  await vi.advanceTimersByTimeAsync(1);
  expect(jejak).toEqual(['b']);
});

test('tidak pernah dua sekaligus; yang datang saat masih berjalan menyusul sesudahnya', async () => {
  const antre = buatAntrean(500);
  const jejak: string[] = [];
  const lambat = (nama: string) => async () => {
    jejak.push(`${nama} mulai`);
    await new Promise((selesai) => setTimeout(selesai, 2000));
    jejak.push(`${nama} selesai`);
  };
  antre(lambat('a'));
  await vi.advanceTimersByTimeAsync(600);
  antre(lambat('b'));
  await vi.advanceTimersByTimeAsync(600);
  antre(lambat('c'));
  await vi.advanceTimersByTimeAsync(10_000);
  expect(jejak).toEqual(['a mulai', 'a selesai', 'c mulai', 'c selesai']);
});

test('kegagalan dicatat dan tidak menghentikan yang berikutnya', async () => {
  const catat = vi.spyOn(console, 'error').mockImplementation(() => {});
  const antre = buatAntrean(500);
  const berikutnya = vi.fn(async () => {});
  antre(() => Promise.reject(new Error('gagal')));
  await vi.advanceTimersByTimeAsync(500);
  antre(berikutnya);
  await vi.advanceTimersByTimeAsync(500);
  expect(berikutnya).toHaveBeenCalledTimes(1);
  expect(catat).toHaveBeenCalledTimes(1);
  catat.mockRestore();
});

test('segera menjalankan yang masih menunggu, sekali saja', async () => {
  const antre = buatAntrean(500);
  const jejak: string[] = [];
  antre(async () => void jejak.push('a'));
  antre.segera();
  expect(jejak).toEqual(['a']);
  await vi.advanceTimersByTimeAsync(1000);
  antre.segera();
  expect(jejak).toEqual(['a']);
});
