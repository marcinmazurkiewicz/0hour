/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // maplibre-gl loads its own worker via a `new URL(...)` import that Vite's
  // dep pre-bundler can't follow, producing a spurious "file does not
  // exist... maplibre-gl-worker.mjs" warning on every dev/e2e run otherwise.
  optimizeDeps: { exclude: ['maplibre-gl'] },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    globals: true,
    // tests/e2e/*.spec.ts are Playwright tests (run via `npm run test:e2e`),
    // not Vitest — exclude them so their `test`/`expect` globals don't
    // collide with Vitest's.
    exclude: ['node_modules/**', 'tests/e2e/**'],
  },
})
