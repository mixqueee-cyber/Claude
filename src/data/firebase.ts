import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

const env = import.meta.env;

if (!env.VITE_FIREBASE_PROJECT_ID) {
  throw new Error('Konfigurasi Firebase belum diisi. Lihat .env.emulator untuk daftar nilainya.');
}

// Nilai ini ikut terbawa di aplikasi dan bukan rahasia. Yang melindungi data adalah firestore.rules.
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});

// Data disimpan di perangkat supaya semua halaman tetap bisa dipakai tanpa internet.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// Ditulis lengkap supaya bagian ini terbuang dari versi rilis.
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, `http://127.0.0.1:${env.VITE_PORT_AUTH}`, { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', Number(env.VITE_PORT_FIRESTORE));
}
