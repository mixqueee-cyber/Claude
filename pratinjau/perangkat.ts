// Pengganti plugin HP untuk pratinjau: pengaturan pengingat terlihat, tetapi tidak ada notifikasi sungguhan.
const izin = async () => ({ display: 'granted' });
export const LocalNotifications = {
  checkPermissions: izin,
  requestPermissions: izin,
  checkExactNotificationSetting: async () => ({ exact_alarm: 'granted' }),
  createChannel: async () => {},
  schedule: async () => {},
  getAll: async () => ({ notifications: [] }),
  getDeliveredNotifications: async () => ({ notifications: [] }),
  cancel: async () => {},
  addListener: async () => ({ remove: async () => {} }),
};
export const CapacitorShareTarget = { addListener: async () => ({ remove: async () => {} }) };
export const Clipboard = { read: async () => ({ value: '', type: 'text/plain' }) };
