import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end smoke tests for Playusha itself, run against the production
 * build (so the service worker and the /playusha/ base path are real).
 */
const PORT = 4173;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/playusha/`,
    trace: 'retain-on-failure',
    // Every test starts as someone who has already pressed Start on the welcome screen.
    // e2e/welcome.spec.ts overrides this to test the first run.
    storageState: 'e2e/state/welcomed.json',
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/playusha/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
});
