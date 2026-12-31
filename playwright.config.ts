import { defineConfig, devices } from '@playwright/test';

const sandboxMode = process.env.E2E_PADDLE_SANDBOX === '1';
const ankiLiveMode = process.env.E2E_ANKI_LIVE === '1'
  || process.env.E2E_RELEASE_PROD === '1'
  || process.env.E2E_QUOTA_UNLOCK_PROD === '1'
  || process.env.E2E_QUIZ_100_PROD === '1'
  || process.env.E2E_PREMIUM_STUDY_DAY_PROD === '1'
  || process.env.E2E_CARD_CRUD_PROD === '1'
  || process.env.E2E_BROWSE_VIEWER_PROD === '1'
  || process.env.E2E_LIBRARY_FOLDERS_PROD === '1'
  || process.env.E2E_LIBRARY_FOLDER_SORTING_PROD === '1'
  || process.env.E2E_QUIZLET_IMPORT_PROD === '1'
  || process.env.E2E_DECK_DUPLICATES_PROD === '1'
  || process.env.E2E_FSRS6_200_PROD === '1'
  || process.env.E2E_FSRS6_TRANSITION_PROD === '1'
  || process.env.E2E_FILTERED_STUDY_PROD === '1'
  || process.env.E2E_ON_DEMAND_MEDIA_PROD === '1'
  || process.env.E2E_WEBP_MEDIA_PROD === '1'
  || process.env.E2E_FSRS6_CROSS_DEVICE_PROD === '1'
  || process.env.E2E_MULTI_ROOT_PROD === '1';
const externalBaseURL = process.env.E2E_BASE_URL;
// GCS staging bucket CORS allows http://127.0.0.1:5173 (plus https://mopiq.app).
const localPort = sandboxMode ? 4174 : (ankiLiveMode ? 5173 : 4173);
const baseURL = externalBaseURL || `http://127.0.0.1:${localPort}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  timeout: 60_000,
  globalTimeout: ankiLiveMode ? 45 * 60_000 : 10 * 60_000,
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
      timeout: 900_000,
      // Auth responses contain bearer tokens; keep them out of traces.
      // Video records screen pixels only (password fields stay masked).
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: 'no-preference',
      },
    },
    {
      name: 'release-prod',
      testMatch: '**/release-apkg-prod.live.spec.ts',
      timeout: 900_000,
      // Auth responses contain bearer tokens; keep them out of traces.
      // Opt-in video (`E2E_VIDEO=1`) records screen pixels only (password fields stay masked).
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '1' ? { mode: 'on', size: { width: 1280, height: 800 } } : 'off',
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '1' ? 'no-preference' : 'reduce',
      },
    },
    {
      name: 'quota-unlock-prod',
      testMatch: '**/free-quota-unlock-prod.live.spec.ts',
      timeout: 240_000,
      // Auth responses contain bearer tokens; keep them out of traces.
      // Opt-in video (`E2E_VIDEO=1`) records screen pixels only (password fields stay masked).
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '1' ? { mode: 'on', size: { width: 1280, height: 800 } } : 'off',
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '1' ? 'no-preference' : 'reduce',
      },
    },
    {
      name: 'quiz-100-prod',
      testMatch: '**/quiz-100-prod.live.spec.ts',
      timeout: 900_000,
      // Auth responses contain bearer tokens; keep them out of traces.
      // Video is recorded by default (set E2E_VIDEO=0 to disable).
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'premium-study-day-prod',
      testMatch: '**/premium-study-day-complete-prod.live.spec.ts',
      timeout: 300_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'card-crud-prod',
      testMatch: '**/card-crud-postgres-prod.live.spec.ts',
      timeout: 300_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'browse-and-viewer-actions-prod',
      testMatch: '**/browse-and-viewer-actions-postgres-prod.live.spec.ts',
      timeout: 360_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'library-decks-folders-prod',
      testMatch: '**/library-decks-folders-prod.live.spec.ts',
      timeout: 300_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'library-folder-sorting-prod',
      testMatch: '**/library-folder-sorting-prod.live.spec.ts',
      timeout: 300_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'quizlet-import-prod',
      testMatch: '**/quizlet-import-prod.live.spec.ts',
      timeout: 300_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'deck-duplicates-prod',
      testMatch: '**/deck-duplicates-prod.live.spec.ts',
      timeout: 420_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'fsrs6-200-prod',
      testMatch: '**/fsrs6-200-cards-study-prod.live.spec.ts',
      timeout: 420_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'fsrs6-transition-prod',
      testMatch: '**/fsrs6-transition-prod.live.spec.ts',
      timeout: 420_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'filtered-study-prod',
      testMatch: '**/filtered-study-prod.live.spec.ts',
      timeout: 240_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'on-demand-media-prod',
      testMatch: '**/on-demand-media-prod.live.spec.ts',
      timeout: 240_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'webp-media-prod',
      testMatch: '**/webp-media-optimization-prod.live.spec.ts',
      timeout: 240_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'fsrs6-cross-device-web',
      testMatch: '**/fsrs6-cross-device-web-step-prod.live.spec.ts',
      timeout: 240_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
    },
    {
      name: 'apkg-multi-root-prod',
      testMatch: '**/apkg-single-and-multi-root-prod.live.spec.ts',
      timeout: 420_000,
      use: {
        trace: 'off',
        video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
        viewport: { width: 1280, height: 800 },
        reducedMotion: process.env.E2E_VIDEO === '0' ? 'reduce' : 'no-preference',
      },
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
      ? `npm run dev -- --mode sandbox --host 127.0.0.1 --port ${localPort} --strictPort`
      : `npm run dev -- --host 127.0.0.1 --port ${localPort} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI && !sandboxMode,
    timeout: 60_000,
    env: sandboxMode
      ? { VITE_PADDLE_ENV: 'sandbox' }
      : { VITE_PADDLE_ENV: process.env.VITE_PADDLE_ENV || 'production' },
  },
});
