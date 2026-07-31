import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base: './' keeps the built site portable to sub-path hosting
// (e.g. GitHub Pages project sites) as well as root domains (Vercel).
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
});
