import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.PORT_E2E ?? 4173);
const HASIL_BUILD = '.cache/e2e';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'hp', use: { viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true } },
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `vite build --mode emulator --outDir ${HASIL_BUILD} --emptyOutDir && vite preview --outDir ${HASIL_BUILD} --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
  },
});
