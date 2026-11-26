import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry'
  },
  webServer: [
    {
      command: 'npm run dev:server',
      port: 4000,
      reuseExistingServer: !process.env.CI,
      timeout: 15000
    },
    {
      command: 'npm run dev:client',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      timeout: 15000
    }
  ],
  projects: [
    {
      name: 'Mobile 360px',
      use: {
        viewport: { width: 360, height: 740 },
        isMobile: true
      }
    }
  ]
});
