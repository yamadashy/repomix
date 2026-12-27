import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { inlineAssets } from './scripts/inlineAssets.ts';

export default defineConfig({
  // Relative URLs, so the page works below /repomix/dev/bench/ and anywhere else.
  base: './',
  plugins: [react(), tailwindcss(), inlineAssets()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { assetsInlineLimit: Number.MAX_SAFE_INTEGER, modulePreload: false, chunkSizeWarningLimit: 1000 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'], watch: false },
});
