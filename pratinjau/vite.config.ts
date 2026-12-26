import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const SINI = import.meta.dirname;
const HASIL = join(SINI, '../dist-pratinjau');
const berkas = (nama: string) => join(SINI, nama);

/** Kode aplikasinya tidak diubah. Hanya yang bergantung pada alamat, penyimpanan, dan jenis perangkat yang dialihkan. */
const alihkan: Plugin = {
  name: 'alihkan',
  enforce: 'pre',
  transform(kode, id) {
    // Tailwind mencari kelas mulai dari folder pratinjau, padahal semuanya ada di src.
    if (id.endsWith('/src/gaya.css')) return kode.replace("@import 'tailwindcss'", "@import 'tailwindcss' source('.')");
    if (!id.includes('/src/') || !/\.tsx?$/.test(id)) return;
    return kode
      .replaceAll('window.location', 'globalThis.__lokasi')
      .replaceAll('window.history', 'globalThis.__riwayat')
      .replaceAll('window.navigation', 'globalThis.__navigasi')
      .replaceAll('localStorage.', 'globalThis.__simpanan.')
      .replace("Capacitor.getPlatform() === 'android'", 'true');
  },
};

/** Satu file HTML tanpa file lain, supaya bisa dibuka di mana saja. */
const satukan: Plugin = {
  name: 'satukan',
  closeBundle() {
    const html = readFileSync(join(HASIL, 'index.html'), 'utf8')
      .replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/, '')
      .replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/, (_, css) => `<style>${readFileSync(join(HASIL, css), 'utf8')}</style>`);
    const js = readFileSync(join(HASIL, 'app.js'), 'utf8').replaceAll('</script', '<\\/script').replaceAll('\uFFFD', '\\uFFFD');
    writeFileSync(join(HASIL, 'index.html'), html.replace('</body>', () => `<script type="module">${js}</script>\n  </body>`));
    rmSync(join(HASIL, 'app.js'));
    rmSync(join(HASIL, 'app.css'));
  },
};

export default defineConfig({
  root: SINI,
  base: './',
  plugins: [alihkan, react(), tailwindcss(), satukan],
  define: { 'import.meta.env.VITE_FIREBASE_PROJECT_ID': '"pratinjau"' },
  resolve: {
    alias: [
      { find: /^firebase\/(app|auth|firestore)$/, replacement: berkas('cloud.ts') },
      { find: /^@capacitor\/(local-notifications|clipboard)$/, replacement: berkas('perangkat.ts') },
      { find: '@capgo/capacitor-share-target', replacement: berkas('perangkat.ts') },
    ],
  },
  build: {
    outDir: HASIL,
    emptyOutDir: true,
    assetsInlineLimit: 1_000_000,
    cssCodeSplit: false,
    rolldownOptions: {
      output: { codeSplitting: false, entryFileNames: 'app.js', assetFileNames: 'app[extname]' },
    },
  },
});
