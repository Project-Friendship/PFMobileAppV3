import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests run against their own Expo web server on a dedicated port
 * (default 8099), separate from the usual `expo start` port 8081. That way the
 * tests never attach to a developer's server, which could be running different
 * code or the real AWS configuration.
 *
 * Playwright starts the server, waits until it responds, and stops it when the
 * run ends. Set E2E_REUSE_SERVER=1 to reuse a server you already started on
 * the same port with the same settings (see README).
 *
 * See https://playwright.dev/docs/test-configuration.
 */
const PORT = Number(process.env.E2E_PORT ?? 8099);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  // Playwright owns *.spec.* files only; Jest owns *.test.* files.
  testMatch: '**/*.spec.{ts,js}',
  testIgnore: ['**/*.test.*', '**/fixtures/**'],
  // Compiles the web bundle once before tests run (see tests/global-setup.js).
  globalSetup: './tests/global-setup.js',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Run tests in parallel on CI - use 50% of available cores */
  workers: process.env.CI ? '50%' : undefined,
  // The development bundle is large, so allow more than the 30s default per test.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // 'never' stops the HTML report from opening a blocking server after failures.
  reporter: [['list'], ['html', { open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  webServer: {
    // --offline skips Expo's online version checks so startup needs no network.
    command: `npx expo start --web --port ${PORT} --offline`,
    url: baseURL,
    reuseExistingServer: process.env.E2E_REUSE_SERVER === '1',
    // The first Metro start (and cache rebuild) can be slow, especially in CI.
    timeout: 240_000,
    stdout: 'pipe',
    stderr: 'pipe',
    env: {
      // Non-interactive Expo CLI; never opens a browser on its own.
      CI: '1',
      BROWSER: 'none',
      EXPO_NO_TELEMETRY: '1',
      // Swap in the fake Amplify config (see metro.config.js and tests/fixtures/).
      PF_E2E_FAKE_AWS_CONFIG: '1',
    },
  },
});
