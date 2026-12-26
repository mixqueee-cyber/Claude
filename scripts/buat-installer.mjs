// Membuat installer Windows. Cara pakainya ada di docs/pasang-laptop.md.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { Arch, build as kemas, Platform } from 'electron-builder';
import { build as buatWeb } from 'vite';

const akar = resolve(import.meta.dirname, '..');

if (!process.env.VITE_FIREBASE_PROJECT_ID && !existsSync(join(akar, '.env.production.local'))) {
  console.error('\nKonfigurasi Firebase belum ada. Isi .env.production.local.\nLihat docs/pasang-laptop.md.');
  process.exit(1);
}

await buatWeb({ root: akar });
const hasil = await kemas({
  projectDir: akar,
  config: 'desktop/electron-builder.yml',
  targets: Platform.WINDOWS.createTarget('nsis', Arch.x64),
});

const installer = hasil.find((berkas) => berkas.endsWith('.exe'));
if (!installer) throw new Error('electron-builder selesai tanpa menghasilkan installer.');

const tujuan = join(akar, 'installer', basename(installer));
mkdirSync(join(akar, 'installer'), { recursive: true });
copyFileSync(installer, tujuan);
console.log(`\nInstaller siap: ${tujuan}`);
