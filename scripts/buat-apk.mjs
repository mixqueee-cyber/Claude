// Membuat APK bertanda tangan. Cara pakainya ada di docs/pasang-android.md.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const akar = resolve(import.meta.dirname, '..');

/**
 * @param {string} pesan
 * @returns {never}
 */
function berhenti(pesan) {
  console.error(`\n${pesan}\nLihat docs/pasang-android.md.`);
  process.exit(1);
}

/**
 * @param {string} perintah
 * @param {string[]} argumen
 * @param {{ cwd?: string, env?: NodeJS.ProcessEnv }} [opsi]
 */
function jalankan(perintah, argumen, { cwd = akar, env = {} } = {}) {
  const hasil = spawnSync(perintah, argumen, { cwd, env: { ...process.env, ...env }, stdio: 'inherit' });
  if (hasil.status !== 0) throw new Error(`Gagal: ${perintah} ${argumen.join(' ')}`);
}

const berkasKunci = process.env.CARIDUT_KUNCI;
if (!berkasKunci || !existsSync(berkasKunci)) {
  berhenti('File kunci tidak ditemukan. Isi CARIDUT_KUNCI dengan lokasi caridut-kunci.json.');
}
if (!process.env.ANDROID_HOME) berhenti('Android SDK tidak ditemukan. Isi ANDROID_HOME.');
if (!process.env.VITE_FIREBASE_PROJECT_ID && !existsSync(join(akar, '.env.production.local'))) {
  berhenti('Konfigurasi Firebase belum ada. Isi .env.production.local.');
}

const { version } = JSON.parse(readFileSync(join(akar, 'package.json'), 'utf8'));
const kunci = JSON.parse(readFileSync(berkasKunci, 'utf8'));
const sementara = mkdtempSync(join(tmpdir(), 'caridut-'));

try {
  const keystore = join(sementara, 'caridut.p12');
  writeFileSync(keystore, Buffer.from(kunci.keystore, 'base64'), { mode: 0o600 });

  jalankan('npx', ['vite', 'build']);
  jalankan('npx', ['cap', 'sync', 'android']);
  jalankan('./gradlew', ['assembleRelease', '--no-daemon'], {
    cwd: join(akar, 'android'),
    env: { CARIDUT_KEYSTORE: keystore, CARIDUT_KEYSTORE_PASSWORD: kunci.password },
  });

  const tujuan = join(akar, 'apk', `CariDut-${version}.apk`);
  mkdirSync(join(akar, 'apk'), { recursive: true });
  copyFileSync(join(akar, 'android/app/build/outputs/apk/release/app-release.apk'), tujuan);
  console.log(`\nAPK siap: ${tujuan}`);
} finally {
  rmSync(sementara, { recursive: true, force: true });
}
