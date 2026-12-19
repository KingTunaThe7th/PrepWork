import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Relative base so the production build works from any GitHub Pages sub-path.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    // The PDF.js reader is a lazy chunk fetched only when a .pdf is uploaded.
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
  },
})
