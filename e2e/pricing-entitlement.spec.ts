import { test, expect } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });
});

test('pricing page loads Paddle prices, switches billing period, and gates checkout behind inline sign-in', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/pricing');
  await expect(page.getByRole('heading', { name: 'Study without a daily cap.' })).toBeVisible();

  // Wait for live Paddle PricePreview to replace placeholder ellipses with formatted prices.
  await expect.poll(async () => {
    const texts = await page.locator('.pp-plan-right b').allTextContents();
    return texts.length === 2 && texts.every((value) => value.trim() !== '' && value.trim() !== '…');
  }).toBe(true);

  const cta = page.locator('.pp-cta-btn');
  await expect(cta).toBeEnabled();
  await expect(cta).toContainText('Get Pro yearly');
  await expect(page.locator('.pp-save-pill')).toContainText(/SAVE \d+%/);

  // Switching to monthly updates CTA and billing fine print.
  await page.getByRole('radio', { name: /Monthly/i }).click();
  await expect(cta).toContainText('Get Pro monthly');
  await expect(page.locator('.pp-fine')).toContainText(/every month until you cancel/);

  // Switching back to yearly and clicking subscribe opens inline login without leaving /pricing.
  await page.getByRole('radio', { name: /Yearly/i }).click();
  await expect(cta).toContainText('Get Pro yearly');
  await cta.click();

  const loginDialog = page.getByRole('dialog', { name: 'Log in', exact: true });
  await expect(loginDialog).toBeVisible();
  await expect(loginDialog).toContainText('Sign in so Mopiq Pro is linked to your Mopiq account.');
  await expect(page).toHaveURL(/\/pricing$/);

  await page.keyboard.press('Escape');
  await expect(loginDialog).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('logged-out visitor on /welcome is redirected to the main landing page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/welcome');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: /Remember everything you study/i })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toHaveCount(0);
  await expect(page.getByText('Mopiq Pro active')).toHaveCount(0);
  expect(errors).toEqual([]);
});
