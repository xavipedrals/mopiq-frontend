import { defineConfig, devices } from '@playwright/test';

const sandboxMode = process.env.E2E_PADDLE_SANDBOX === '1';
const externalBaseURL = process.env.E2E_BASE_URL;
const baseURL = externalBaseURL || (sandboxMode ? 'http://127.0.0.1:4174' : 'http://127.0.0.1:4173');

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  timeout: 60_000,
  globalTimeout: 10 * 60_000,
  expect: { timeout: 15_000 },
  outputDir: 'test-results',
  reporter: [['list', { printSteps: true }], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    locale: 'en-US',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', testMatch: '**/*.spec.ts', testIgnore: ['**/*.live.spec.ts', '**/anki-rendering/**'] },
    {
      name: 'account-lifecycle',
      testMatch: '**/account-lifecycle.live.spec.ts',
      timeout: 240_000,
      // Auth responses contain bearer tokens. Keep them out of trace/video files.
      use: { trace: 'off', video: 'off' },
    },
    {
      name: 'paddle-sandbox',
      testMatch: '**/paddle-sandbox-payment.live.spec.ts',
      timeout: 240_000,
      // Auth responses and Paddle sandbox keys must stay out of trace/video files.
      use: { trace: 'off', video: 'off' },
    },
    {
      name: 'anki-import',
      testMatch: '**/anki-import.live.spec.ts',
      timeout: 600_000,
      // Auth responses contain bearer tokens. Keep them out of trace/video files.
      use: { trace: 'off', video: 'off' },
    },
    {
      name: 'anki-rendering-web',
      testMatch: '**/anki-rendering/web-anki-rendering.spec.ts',
      timeout: 300_000,
      use: { trace: 'off', video: 'off' },
    },
  ],
  webServer: (externalBaseURL || process.env.E2E_NO_WEBSERVER === '1') ? undefined : {
    command: sandboxMode
      ? 'npm run dev -- --mode sandbox --host 127.0.0.1 --port 4174 --strictPort'
      : 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI && !sandboxMode,
    timeout: 60_000,
    env: sandboxMode
      ? { VITE_PADDLE_ENV: 'sandbox' }
      : { VITE_PADDLE_ENV: process.env.VITE_PADDLE_ENV || 'production' },
  },
});
