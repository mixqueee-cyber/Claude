import type { LocalNotificationSchema } from '@capacitor/local-notifications';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Pengingat } from '../fitur/pengingat/rencana';

const SEKARANG = new Date(2026, 11, 25, 10, 0);

/**
 * Tiruan perilaku plugin 9.0.1 di Android, disalin dari LocalNotificationManager.kt: notifikasi yang sudah muncul
 * tetap tersimpan, schedule() menghapus yang tampil dengan id sama, dan izin yang kurang membuka dialog.
 */
const hp = vi.hoisted(() => {
  type Catatan = LocalNotificationSchema & { dibatalkan?: boolean };
  const awal = () => ({
    platform: 'android',
    izin: 'granted',
    tepat: 'granted',
    simpanan: new Map<number, Catatan>(),
    tampil: new Set<number>(),
    kanal: [] as { id: string; importance?: number }[],
    pendengar: [] as ((aksi: unknown) => void)[],
  });
  const keadaan = awal();

  const sudahMuncul = ({ schedule }: Catatan) => !!schedule?.at && new Date(schedule.at) <= new Date();
  const terjadwal = (n: Catatan) => (n.schedule?.on ? !n.dibatalkan : !sudahMuncul(n));

  return {
    keadaan,
    ulang: () => Object.assign(keadaan, awal()),
    terjadwal: () => [...keadaan.simpanan.values()].filter(terjadwal),
    plugin: {
      checkPermissions: async () => ({ display: keadaan.izin }),
      requestPermissions: async () => {
        if (keadaan.izin === 'prompt') keadaan.izin = 'granted';
        return { display: keadaan.izin === 'granted' ? 'granted' : 'denied' };
      },
      checkExactNotificationSetting: async () => ({ exact_alarm: keadaan.tepat }),
      createChannel: async (kanal: { id: string }) => void keadaan.kanal.push(kanal),
      getAll: async ({ state }: { state: string }) => {
        if (state !== 'SCHEDULED') throw new Error('tidak ditiru');
        return { notifications: [...keadaan.simpanan.values()].filter(terjadwal) };
      },
      getDeliveredNotifications: async () => ({ notifications: [...keadaan.tampil].map((id) => ({ id })) }),
      cancel: async ({ notifications }: { notifications: { id: number }[] }) => {
        if (!notifications.length) throw new Error('Must provide a notifications array');
        for (const { id } of notifications) {
          const catatan = keadaan.simpanan.get(id);
          if (catatan && (sudahMuncul(catatan) || keadaan.tampil.has(id))) catatan.dibatalkan = true;
          else keadaan.simpanan.delete(id);
        }
      },
      schedule: async ({ notifications }: { notifications: LocalNotificationSchema[] }) => {
        if (keadaan.izin !== 'granted') throw new Error('dialog izin terbuka');
        if (keadaan.tepat !== 'granted' && notifications.some((n) => n.isExactNotification !== false)) {
          throw new Error('layar pengaturan alarm terbuka');
        }
        for (const satu of notifications) {
          keadaan.tampil.delete(satu.id);
          keadaan.simpanan.set(satu.id, JSON.parse(JSON.stringify(satu)));
        }
      },
      addListener: async (_nama: string, lakukan: (aksi: unknown) => void) => {
        keadaan.pendengar.push(lakukan);
        return { remove: async () => {} };
      },
    },
  };
});

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => hp.keadaan.platform } }));
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: hp.plugin }));

const muat = () => import('./notifikasi');

beforeEach(() => {
  hp.ulang();
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date'], now: SEKARANG });
});
afterEach(() => {
  vi.useRealTimers();
});

const TUGAS: Pengingat = {
  id: 40,
  waktu: new Date(2026, 11, 29, 23, 59),
  judul: 'Makalah Etika Bisnis',
  isi: 'Dikumpulkan besok, Rabu 23.59 · Manajemen',
  tujuan: '#/tugas/makalah',
  harian: false,
};
const HARIAN: Pengingat = {
  id: 3,
  waktu: new Date(2026, 11, 26, 6, 30),
  judul: 'Cek rencana hari ini',
  isi: 'Buka CariDut.',
  tujuan: '#/hari-ini',
  harian: true,
};
const idTerjadwal = () =>
  hp
    .terjadwal()
    .map(({ id }) => id)
    .toSorted((a, b) => a - b);

describe('terapkanRencana', () => {
  test('isi HP menjadi sama dengan rencana: yang hilang dibatalkan, sisanya dijadwalkan', async () => {
    const { terapkanRencana } = await muat();
    await terapkanRencana([HARIAN, TUGAS, { ...TUGAS, id: 41 }]);
    expect(idTerjadwal()).toEqual([3, 40, 41]);
    await terapkanRencana([TUGAS]);
    expect(idTerjadwal()).toEqual([40]);
    await terapkanRencana([]);
    expect(idTerjadwal()).toEqual([]);
  });

  test('pengingat tugas memakai waktu tepat, yang harian berulang pada jamnya, keduanya juga saat HP tidur', async () => {
    const { terapkanRencana } = await muat();
    await terapkanRencana([HARIAN, TUGAS]);
    expect(hp.keadaan.simpanan.get(40)).toMatchObject({
      title: TUGAS.judul,
      body: TUGAS.isi,
      schedule: { at: TUGAS.waktu.toISOString(), allowWhileIdle: true },
      extra: { tujuan: '#/tugas/makalah' },
    });
    expect(hp.keadaan.simpanan.get(3)?.schedule).toEqual({
      on: { hour: 6, minute: 30, second: 0 },
      allowWhileIdle: true,
    });
  });

  test('kanalnya penting dan sudah ada sebelum dipakai', async () => {
    const { terapkanRencana } = await muat();
    await terapkanRencana([TUGAS]);
    const [kanal] = hp.keadaan.kanal;
    expect(kanal?.importance).toBe(4);
    expect(hp.keadaan.simpanan.get(40)?.channelId).toBe(kanal?.id);
  });

  test('tanpa izin tidak melakukan apa-apa, karena schedule() akan membuka dialog izin sendiri', async () => {
    const { terapkanRencana } = await muat();
    hp.keadaan.izin = 'prompt';
    await terapkanRencana([TUGAS]);
    expect(idTerjadwal()).toEqual([]);
  });

  test('alarm tepat yang tidak diizinkan tidak membuka layar pengaturan', async () => {
    const { terapkanRencana } = await muat();
    hp.keadaan.tepat = 'denied';
    await terapkanRencana([TUGAS]);
    expect(idTerjadwal()).toEqual([40]);
  });

  describe('notifikasi yang masih tampil', () => {
    test('pengingat yang sudah muncul tidak ikut terhapus', async () => {
      const { terapkanRencana } = await muat();
      await terapkanRencana([TUGAS]);
      vi.setSystemTime(TUGAS.waktu);
      hp.keadaan.tampil.add(40);
      await terapkanRencana([]);
      expect(hp.keadaan.tampil).toContain(40);
    });

    test('ringkasan harian yang belum disentuh dibiarkan dan tetap berulang besok', async () => {
      const { terapkanRencana } = await muat();
      await terapkanRencana([HARIAN]);
      hp.keadaan.tampil.add(3);
      await terapkanRencana([{ ...HARIAN, waktu: new Date(2026, 11, 27, 6, 30) }, TUGAS]);
      expect(hp.keadaan.tampil).toContain(3);
      expect(idTerjadwal()).toEqual([3, 40]);
    });

    test('ringkasan harian yang jamnya diganti dijadwalkan ulang', async () => {
      const { terapkanRencana } = await muat();
      await terapkanRencana([HARIAN]);
      hp.keadaan.tampil.add(3);
      await terapkanRencana([{ ...HARIAN, waktu: new Date(2026, 11, 26, 7, 0) }]);
      expect(hp.keadaan.simpanan.get(3)?.schedule?.on).toMatchObject({ hour: 7, minute: 0 });
    });

    test('ringkasan harian yang dimatikan lalu dinyalakan lagi kembali berulang', async () => {
      const { terapkanRencana } = await muat();
      await terapkanRencana([HARIAN]);
      hp.keadaan.tampil.add(3);
      await terapkanRencana([]);
      expect(hp.keadaan.tampil).toContain(3);
      expect(idTerjadwal()).toEqual([]);
      await terapkanRencana([HARIAN]);
      expect(idTerjadwal()).toEqual([3]);
    });
  });
});

describe('kirimUji', () => {
  test('tiga notifikasi: 5 menit, 1 jam, dan 8 jam lagi, dengan jam seharusnya di isinya', async () => {
    const { kirimUji } = await muat();
    expect(await kirimUji()).toBe(true);
    expect(hp.terjadwal().map(({ schedule, body }) => [new Date(schedule!.at!), body])).toEqual([
      [new Date(2026, 11, 25, 10, 5), expect.stringContaining('10.05')],
      [new Date(2026, 11, 25, 11, 0), expect.stringContaining('11.00')],
      [new Date(2026, 11, 25, 18, 0), expect.stringContaining('18.00')],
    ]);
  });

  test('tidak pernah dibatalkan oleh rencana, dan idnya tidak bisa sama dengan pengingat lain', async () => {
    const { kirimUji, terapkanRencana } = await muat();
    await kirimUji();
    await terapkanRencana([TUGAS]);
    await terapkanRencana([]);
    expect(idTerjadwal()).toHaveLength(3);
    // Pengingat tugas berakhir dengan bit 0 sampai 2, ringkasan harian selalu 3.
    for (const id of idTerjadwal()) expect([id % 4, id === 3]).toEqual([3, false]);
  });

  test('false kalau izinnya ditolak', async () => {
    const { kirimUji } = await muat();
    hp.keadaan.izin = 'denied';
    expect(await kirimUji()).toBe(false);
  });
});

describe('izin', () => {
  test.each([
    ['granted', 'diizinkan'],
    ['prompt', 'belum-ditanya'],
    ['prompt-with-rationale', 'ditolak'],
    ['denied', 'ditolak'],
  ])('%s dari Android dibaca %s', async (dariAndroid, status) => {
    hp.keadaan.izin = dariAndroid;
    expect(await (await muat()).statusIzin()).toBe(status);
  });

  test('izin yang baru diberikan dikabarkan supaya pengingat langsung dijadwalkan', async () => {
    const { mintaIzin, saatDiizinkan } = await muat();
    const kabar = vi.fn();
    const lepas = saatDiizinkan(kabar);
    hp.keadaan.izin = 'denied';
    expect(await mintaIzin()).toBe('ditolak');
    expect(kabar).not.toHaveBeenCalled();
    hp.keadaan.izin = 'prompt';
    expect(await mintaIzin()).toBe('diizinkan');
    expect(kabar).toHaveBeenCalledTimes(1);
    lepas();
    await mintaIzin();
    expect(kabar).toHaveBeenCalledTimes(1);
  });
});

test('ketukan meneruskan tujuannya; yang tanpa tujuan diabaikan', async () => {
  const { saatDiketuk } = await muat();
  const lakukan = vi.fn();
  saatDiketuk(lakukan);
  const [ketuk] = hp.keadaan.pendengar;
  ketuk?.({ actionId: 'tap', notification: { id: 40, extra: { tujuan: '#/tugas/makalah' } } });
  ketuk?.({ actionId: 'tap', notification: { id: 41 } });
  ketuk?.({ actionId: 'tap' });
  expect(lakukan.mock.calls).toEqual([['#/tugas/makalah']]);
});

test('di luar Android semuanya diam', async () => {
  hp.keadaan.platform = 'web';
  const perangkat = await muat();
  expect(perangkat.bisaNotifikasi).toBe(false);
  expect(await perangkat.statusIzin()).toBe('ditolak');
  expect(await perangkat.mintaIzin()).toBe('ditolak');
  expect(await perangkat.kirimUji()).toBe(false);
  await perangkat.terapkanRencana([TUGAS]);
  perangkat.saatDiketuk(() => {})();
  expect(hp.keadaan).toMatchObject({ simpanan: new Map(), pendengar: [], kanal: [] });
});
