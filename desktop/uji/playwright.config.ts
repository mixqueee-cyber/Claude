import { defineConfig } from '@playwright/test';

// Butuh Linux, emulator, dan layar tiruan. Perintah lengkapnya ada di docs/pasang-laptop.md.
export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results/laptop',
  globalSetup: './siapkan.ts',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
});
