import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Alamat relatif supaya hasil build bisa dibuka dari dalam APK dan Electron.
  base: './',
  plugins: [react(), tailwindcss()],
});
