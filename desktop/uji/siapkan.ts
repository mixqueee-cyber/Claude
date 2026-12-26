import { join } from 'node:path';
import { build as kemas, Platform } from 'electron-builder';
import { build as buatWeb } from 'vite';

const AKAR = join(import.meta.dirname, '../..');
const HASIL = '.cache/uji-desktop';

export const APLIKASI = join(AKAR, HASIL, 'linux-unpacked/caridut');

/** Mengemas aplikasi dengan pengaturan yang sama seperti rilis, tetapi terhubung ke emulator. */
export default async function siapkan() {
  await buatWeb({ root: AKAR, mode: 'emulator', logLevel: 'warn', build: { outDir: `${HASIL}/web`, emptyOutDir: true } });
  await kemas({
    projectDir: AKAR,
    targets: Platform.LINUX.createTarget('dir'),
    config: {
      extends: 'desktop/electron-builder.yml',
      directories: { output: HASIL },
      files: ['!dist/**', { from: `${HASIL}/web`, to: 'dist' }],
      extraMetadata: {
        emulator: [process.env.VITE_PORT_AUTH ?? 9099, process.env.VITE_PORT_FIRESTORE ?? 8080]
          .map((port) => `http://127.0.0.1:${port}`)
          .join(' '),
      },
    },
  });
}
