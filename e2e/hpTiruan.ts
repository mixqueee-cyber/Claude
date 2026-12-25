import type { Page } from '@playwright/test';

type Panggilan = { pluginId: string; methodName: string; options: Record<string, any> };

const PLUGIN = {
  LocalNotifications: [
    'checkPermissions',
    'requestPermissions',
    'getAll',
    'getDeliveredNotifications',
    'cancel',
    'schedule',
    'createChannel',
    'checkExactNotificationSetting',
  ],
  Clipboard: ['read'],
  CapacitorShareTarget: [],
};

/**
 * Membuat halaman mengira berjalan di Android. Jembatannya asli dari Capacitor, hanya sisi Android-nya yang ditiru.
 * Yang diuji adalah sambungan aplikasi ke plugin, bukan perilaku HP sungguhan.
 */
export async function pasangHpTiruan(page: Page, awal: { izin?: 'prompt' | 'granted'; tersalin?: string } = {}) {
  await page.addInitScript(
    ({ plugin, izin, tersalin }) => {
      const w = window as any;
      const hp = (w.hpTiruan = { izin, tersalin, panggilan: [] as any[], terjadwal: [] as any[], pendengar: {} as any });
      w.Capacitor = {
        PluginHeaders: Object.entries(plugin).map(([name, metode]) => ({
          name,
          methods: [
            ...(metode as string[]).map((nama) => ({ name: nama, rtype: 'promise' })),
            { name: 'addListener' },
            { name: 'removeListener' },
          ],
        })),
      };
      const jawab: Record<string, (isi: any) => any> = {
        checkPermissions: () => ({ display: hp.izin }),
        requestPermissions: () => ({ display: (hp.izin = 'granted') }),
        checkExactNotificationSetting: () => ({ exact_alarm: 'granted' }),
        getAll: () => ({ notifications: hp.terjadwal }),
        getDeliveredNotifications: () => ({ notifications: [] }),
        cancel: ({ notifications }) => {
          const batal = notifications.map((satu: any) => satu.id);
          hp.terjadwal = hp.terjadwal.filter((satu) => !batal.includes(satu.id));
        },
        schedule: ({ notifications }) => {
          const baru = notifications.map((satu: any) => satu.id);
          hp.terjadwal = [...hp.terjadwal.filter((satu) => !baru.includes(satu.id)), ...notifications];
        },
        read: () => ({ value: hp.tersalin, type: 'text/plain' }),
      };
      w.androidBridge = {
        postMessage(pesan: string) {
          const { callbackId, pluginId, methodName, options } = JSON.parse(pesan);
          if (!pluginId) return;
          hp.panggilan.push({ pluginId, methodName, options });
          if (methodName === 'addListener') {
            hp.pendengar[options.eventName] = { callbackId, pluginId };
            return;
          }
          if (methodName === 'read' && !hp.tersalin) {
            setTimeout(() => w.Capacitor.fromNative({ callbackId, pluginId, methodName, success: false, error: { message: 'kosong' } }));
            return;
          }
          const data = jawab[methodName]?.(options) ?? {};
          setTimeout(() => w.Capacitor.fromNative({ callbackId, pluginId, methodName, success: true, data }));
        },
      };
      w.kirimPeristiwa = (nama: string, data: any) =>
        w.Capacitor.fromNative({ ...hp.pendengar[nama], methodName: 'addListener', success: true, save: true, data });
    },
    { plugin: PLUGIN, izin: awal.izin ?? 'granted', tersalin: awal.tersalin ?? '' },
  );
  await page.addInitScript({ path: 'node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js' });

  return {
    terjadwal: () => page.evaluate(() => (window as any).hpTiruan.terjadwal) as Promise<Record<string, any>[]>,
    panggilan: () => page.evaluate(() => (window as any).hpTiruan.panggilan) as Promise<Panggilan[]>,
    salin: (teks: string) => page.evaluate((isi) => void ((window as any).hpTiruan.tersalin = isi), teks),
    kirim: (nama: string, data: object) =>
      page.evaluate(([n, d]) => (window as any).kirimPeristiwa(n, d), [nama, data] as const),
    /** Seperti kembali dari aplikasi lain. */
    tampilLagi: () => page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange'))),
  };
}
