import { defineConfig, devices } from '@playwright/test';

// NOTE: On Node v24+, set PLAYWRIGHT_FORCE_ASYNC_LOADER=1 env var before running tests.
// This is set in package.json scripts and .github/workflows/e2e-tests.yml.
// Do NOT set process.env here — it runs after the loader is already initialized.

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retry failed tests both locally and in CI for flakiness resilience
  retries: process.env.CI ? 2 : 1,
  // In CI each project is its own job (3 jobs, one per browser), so we
  // can use 2 workers per project to parallelize tests within a browser.
  // Locally, 3 workers for the active project.
  workers: process.env.CI ? 2 : 3,
  // Default timeout per test; tests that answer many questions use test.slow()
  timeout: 30000,
  reporter: process.env.CI
    ? [
        ['list'],
        ['blob', { outputDir: 'blob-report' }],
        ['junit', { outputFile: 'junit-results.xml' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
      ],
  use: {
    baseURL: 'http://localhost:3000',
    testIdAttribute: 'data-test-id',
    trace: 'on',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      // Firefox refuses to launch as root when $HOME is owned by another
      // uid. In the Playwright container, the default $HOME is owned by
      // uid 1001, which trips the sandbox check. See the Playwright
      // Firefox launch error message for details.
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      // WebKit headless on Linux is significantly slower than Chromium
      // for some interactions (especially clicking after a state
      // transition). The 30s default test timeout is too tight for
      // tests that complete an exam (40 questions) and then continue.
      timeout: 60000,
      use: { ...devices['Desktop Safari'], actionTimeout: 20000 },
    },
    {
      // Mobile viewport testing project
      name: 'mobile-chromium',
      testMatch: /mobile\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
        actionTimeout: 10000,
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});