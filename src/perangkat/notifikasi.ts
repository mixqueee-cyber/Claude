import { Capacitor, type PermissionState } from '@capacitor/core';
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications';
import { jamDari } from '../data/waktu';
import type { Pengingat } from '../fitur/pengingat/rencana';
import { buatSaluran } from './saluran';

export const bisaNotifikasi: boolean = Capacitor.getPlatform() === 'android';

export type StatusIzin = 'diizinkan' | 'ditolak' | 'belum-ditanya';

const MENIT = 60 * 1000;

const KANAL = {
  id: 'pengingat',
  name: 'Pengingat',
  description: 'Deadline tugas dan ringkasan harian',
  importance: 4, // Tinggi: muncul di atas layar, bukan hanya di daftar notifikasi.
  vibration: true,
} as const;

// Aturan pembagian id ada di fitur/pengingat/rencana.ts.
const UJI = [
  { id: 7, menit: 5, nama: '5 menit' },
  { id: 11, menit: 60, nama: '1 jam' },
  { id: 15, menit: 8 * 60, nama: '8 jam' },
];

// Yang pernah menolak sekali masuk "ditolak" walaupun Android masih mau menampilkan dialognya sekali lagi,
// supaya aplikasi tidak bertanya terus. mintaIzin() tetap boleh dipanggil lagi dari sebuah tombol.
function bacaIzin(display: PermissionState): StatusIzin {
  if (display === 'granted') return 'diizinkan';
  return display === 'prompt' ? 'belum-ditanya' : 'ditolak';
}

export async function statusIzin(): Promise<StatusIzin> {
  if (!bisaNotifikasi) return 'ditolak';
  return bacaIzin((await LocalNotifications.checkPermissions()).display);
}

const pendengarIzin = new Set<() => void>();

/** Dialog izin tidak membuat aplikasi keluar dari layar, jadi hasilnya perlu dikabarkan sendiri. */
export function saatDiizinkan(lakukan: () => void): () => void {
  pendengarIzin.add(lakukan);
  return () => void pendengarIzin.delete(lakukan);
}

export async function mintaIzin(): Promise<StatusIzin> {
  if (!bisaNotifikasi) return 'ditolak';
  const status = bacaIzin((await LocalNotifications.requestPermissions()).display);
  if (status === 'diizinkan') pendengarIzin.forEach((lakukan) => lakukan());
  return status;
}

type Jadwal = Pick<LocalNotificationSchema, 'id' | 'title' | 'body' | 'schedule' | 'extra'>;

async function jadwalkan(daftar: Jadwal[]): Promise<void> {
  if (!daftar.length) return;
  // Tanpa pemeriksaan ini, schedule() membuka layar pengaturan alarm setiap kali izinnya tidak ada.
  const { exact_alarm } = await LocalNotifications.checkExactNotificationSetting();
  // Notifikasi ke kanal yang belum ada akan hilang tanpa pesan.
  await LocalNotifications.createChannel(KANAL);
  await LocalNotifications.schedule({
    notifications: daftar.map((satu) => ({
      ...satu,
      channelId: KANAL.id,
      isExactNotification: exact_alarm === 'granted',
    })),
  });
}

/**
 * Membuat notifikasi yang terjadwal di HP sama dengan rencana. Semuanya dijadwalkan ulang, bukan hanya yang
 * berubah, karena alarm bisa hilang tanpa diketahui plugin, misalnya setelah aplikasi dihentikan paksa.
 */
export async function terapkanRencana(rencana: Pengingat[]): Promise<void> {
  // schedule() membuka dialog izin sendiri kalau belum diizinkan.
  if ((await statusIzin()) !== 'diizinkan') return;

  // Bukan getPending(): di plugin ini isinya termasuk yang sudah muncul dan yang sudah dibatalkan.
  const { notifications: terjadwal } = await LocalNotifications.getAll({ state: 'SCHEDULED' });
  const { notifications: tampil } = await LocalNotifications.getDeliveredNotifications();

  const dipertahankan = new Set([...rencana, ...UJI].map(({ id }) => id));
  const batal = terjadwal.filter(({ id }) => !dipertahankan.has(id)).map(({ id }) => ({ id }));
  // Daftar kosong ditolak plugin.
  if (batal.length) await LocalNotifications.cancel({ notifications: batal });

  // schedule() menghapus notifikasi ber-id sama yang masih tampil. Ringkasan harian yang belum disentuh
  // dilewati: alarm untuk besok sudah dipasang plugin saat ringkasan itu muncul.
  const masihBerlaku = ({ id, waktu, harian }: Pengingat) =>
    harian &&
    tampil.some((satu) => satu.id === id) &&
    terjadwal.some(
      ({ id: idLama, schedule }) =>
        idLama === id && schedule?.on?.hour === waktu.getHours() && schedule.on.minute === waktu.getMinutes(),
    );

  await jadwalkan(
    rencana
      .filter((satu) => !masihBerlaku(satu))
      .map(({ id, waktu, judul, isi, tujuan, harian }) => ({
        id,
        title: judul,
        body: isi,
        schedule: harian
          ? { on: { hour: waktu.getHours(), minute: waktu.getMinutes(), second: 0 }, allowWhileIdle: true }
          : { at: waktu, allowWhileIdle: true },
        extra: { tujuan },
      })),
  );
}

const ketukan = buatSaluran<string>((kirim) => {
  void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const tujuan: unknown = notification?.extra?.tujuan;
    if (typeof tujuan === 'string') kirim(tujuan);
  });
});

/** Termasuk ketukan yang membuka aplikasi dari keadaan tertutup. Hanya ada satu penerima pada satu waktu. */
export function saatDiketuk(lakukan: (tujuan: string) => void): () => void {
  return bisaNotifikasi ? ketukan(lakukan) : () => {};
}

/** Tiga notifikasi untuk menguji penghemat baterai HP. Hasilnya `false` kalau notifikasi tidak diizinkan. */
export async function kirimUji(): Promise<boolean> {
  if ((await mintaIzin()) !== 'diizinkan') return false;
  await jadwalkan(
    UJI.map(({ id, menit, nama }) => {
      const waktu = new Date(Date.now() + menit * MENIT);
      return {
        id,
        title: `Uji pengingat ${nama}`,
        body: `Seharusnya muncul pukul ${jamDari(waktu)}. Catat kalau terlambat.`,
        schedule: { at: waktu, allowWhileIdle: true },
        extra: { tujuan: '#/hari-ini' },
      };
    }),
  );
  return true;
}
