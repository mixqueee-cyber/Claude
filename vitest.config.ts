import { defineConfig } from 'vitest/config';

// Aplikasi ini dipakai di Indonesia, jadi tes waktu memakai jam Jakarta.
process.env.TZ = 'Asia/Jakarta';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
