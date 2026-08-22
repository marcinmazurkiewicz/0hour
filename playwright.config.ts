import { defineConfig, devices } from '@playwright/test'

// Mobile-first: the project's non-negotiable is a mobile browser
// experience (US-007), so E2E runs against a real phone viewport/UA
// rather than a desktop one.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
  },
  projects: [
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 0.0.0.0',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
