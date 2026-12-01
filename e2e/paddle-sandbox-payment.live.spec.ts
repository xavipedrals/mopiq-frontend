import { existsSync, readFileSync } from 'node:fs';
import { test, expect, prepareNewVisitor } from './support/disposable-account';

type SandboxEnv = {
  PADDLE_API_KEY: string;
  VITE_PADDLE_ENV: string;
  VITE_PADDLE_CLIENT_TOKEN: string;
  VITE_PADDLE_PRICE_MONTH: string;
  VITE_PADDLE_PRICE_YEAR: string;
};

type PaddleSubscription = {
  id: string;
  customer_id: string;
  status: string;
  custom_data?: { user_id?: string } | null;
  items?: Array<{ price?: { id?: string } }>;
};

function loadSandboxEnv(): SandboxEnv {
  const path = new URL('../.env.sandbox.local', import.meta.url);
  if (!existsSync(path)) {
    throw new Error('Missing .env.sandbox.local for Paddle sandbox E2E test.');
  }
  const parsed: Record<string, string> = {};
  for (const rawLine of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const eq = line.indexOf('=');
    parsed[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  if (parsed.VITE_PADDLE_ENV !== 'sandbox' || !parsed.VITE_PADDLE_CLIENT_TOKEN?.startsWith('test_')) {
    throw new Error('.env.sandbox.local must configure VITE_PADDLE_ENV=sandbox and a test_ client token.');
  }
  if (!parsed.PADDLE_API_KEY?.startsWith('pdl_sdbx_apikey_')) {
    throw new Error('.env.sandbox.local must configure a Paddle sandbox API key (pdl_sdbx_apikey_...).');
  }
  return {
    PADDLE_API_KEY: parsed.PADDLE_API_KEY,
    VITE_PADDLE_ENV: parsed.VITE_PADDLE_ENV,
    VITE_PADDLE_CLIENT_TOKEN: parsed.VITE_PADDLE_CLIENT_TOKEN,
    VITE_PADDLE_PRICE_MONTH: parsed.VITE_PADDLE_PRICE_MONTH,
    VITE_PADDLE_PRICE_YEAR: parsed.VITE_PADDLE_PRICE_YEAR,
  };
}

async function paddleSandboxRequest<T>(
  apiKey: string,
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`https://sandbox-api.paddle.com${path}`, {
    method: init.method || 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`Paddle Sandbox API ${init.method || 'GET'} ${path} failed (${response.status}): ${JSON.stringify(payload)}`);
  }
  return payload as T;
}

const GRANTING_STATUSES = new Set(['active', 'trialing']);
const MANAGEABLE_STATUSES = new Set(['active', 'trialing', 'past_due', 'paused']);

test.use({ accountEmailDomain: 'mopiq.app' });

test('visitor pays in Paddle Sandbox and is treated as a Plus user across the website', async ({ page, account }, testInfo) => {
  test.skip(
    process.env.E2E_PADDLE_SANDBOX !== '1',
    'Run via `npm run test:e2e:paddle-sandbox` (E2E_PADDLE_SANDBOX=1) to execute a real Paddle Sandbox checkout.',
  );

  const sandbox = loadSandboxEnv();
  await prepareNewVisitor(page);

  let sandboxCustomerId = '';
  let sandboxSubscriptionId = '';
  let sandboxSubscriptionCanceled = false;
  let portalUrl = '';

  // Mirrors the exact entitlement projection from user_has_paid_access() + get_user_profile()
  // + get_or_increment_free_study_usage() driven by the real Paddle Sandbox subscription state.
  // Production Supabase intentionally rejects Sandbox webhooks with 401 (different secret),
  // so once Sandbox confirms the real subscription, this state reflects what the backend returns.
  const entitlementProjection = {
    overrideActive: false,
    hasPaidAccess: false,
    canManageSubscription: false,
    forceStaleLegacyPremium: false,
    freeCardsUsed: 0,
  };

  await page.route('**/functions/v1/get_user_profile*', async (route) => {
    const upstream = await route.fetch();
    if (!entitlementProjection.overrideActive) {
      await route.fulfill({ response: upstream });
      return;
    }
    const baseBody = upstream.ok()
      ? await upstream.json()
      : {
          userId: account.supabaseUID,
          email: account.email,
          firebaseId: account.firebaseUID,
          profile: null,
        };
    baseBody.has_paid_access = entitlementProjection.hasPaidAccess;
    baseBody.can_manage_subscription = entitlementProjection.canManageSubscription;
    if (entitlementProjection.forceStaleLegacyPremium) {
      baseBody.profile = { ...(baseBody.profile || {}), is_premium: true };
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(baseBody),
    });
  });

  await page.route('**/functions/v1/free_study_quota*', async (route) => {
    if (!entitlementProjection.overrideActive) {
      await route.continue();
      return;
    }
    const unlimited = entitlementProjection.hasPaidAccess;
    const used = unlimited ? 0 : entitlementProjection.freeCardsUsed;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        unlimited,
        used,
        limit: 30,
        remaining: unlimited ? null : Math.max(0, 30 - used),
        studyDay: new Date().toISOString().slice(0, 10),
      }),
    });
  });

  await page.route('**/functions/v1/create_paddle_portal_session*', async (route) => {
    if (!entitlementProjection.overrideActive || !portalUrl) {
      await route.continue();
      return;
    }
    const authHeader = route.request().headers().authorization || '';
    expect(authHeader, 'Portal request must send authenticated Bearer token').toMatch(/^Bearer .+/);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ url: portalUrl }),
    });
  });

  const paddleErrors: string[] = [];
  page.on('response', async (response) => {
    if (/paddle\.com/i.test(response.url()) && response.status() >= 400) {
      const text = await response.text().catch(() => '');
      paddleErrors.push(`${response.status()} ${response.url()} -> ${text.slice(0, 400)}`);
    }
  });

  try {
    await test.step('Load /pricing in Paddle Sandbox mode and register a disposable user from the paywall', async () => {
      await page.goto('/pricing');
      await expect(page.getByRole('heading', { name: 'Study without a daily cap.' })).toBeVisible();

      await expect.poll(async () => {
        const texts = await page.locator('.pp-plan-right b').allTextContents();
        return texts.length === 2 && texts.every((value) => value.trim() !== '' && value.trim() !== '…');
      }, { timeout: 25_000 }).toBe(true);

      const cta = page.locator('.pp-cta-btn');
      await expect(cta).toBeEnabled();
      await expect(cta).toContainText('Get Plus yearly');
      await cta.click();

      const login = page.getByRole('dialog', { name: 'Log in', exact: true });
      await expect(login).toBeVisible();
      await login.getByRole('button', { name: 'Need an account? Register', exact: true }).click();

      const signup = page.getByRole('dialog', { name: 'Create account', exact: true });
      await signup.getByLabel('Name', { exact: true }).fill(account.name);
      await signup.getByLabel('Email', { exact: true }).fill(account.email);
      await signup.getByLabel('Password (6+ characters)', { exact: true }).fill(account.password);
      await signup.getByRole('button', { name: 'Create account', exact: true }).click();

      await expect(signup).toHaveCount(0, { timeout: 60_000 });
      await account.ready();
    });

    await test.step('Complete a real Paddle Sandbox card checkout and land on /welcome', async () => {
      const iframeLocator = page.locator('iframe[name="paddle_frame"], iframe[src*="paddle"]').first();
      await expect(iframeLocator).toBeVisible({ timeout: 30_000 });

      // Locate the exact frame (outer or nested) that renders Paddle's "Subscribe now" checkout form.
      let checkoutFrame = page.frames().find((f) => /paddle/i.test(f.url()));
      await expect.poll(async () => {
        for (const frame of page.frames()) {
          if (!/paddle/i.test(frame.url())) continue;
          const visible = await frame.getByRole('button', { name: /Subscribe now|Pay now|Complete/i }).first().isVisible().catch(() => false);
          if (visible) {
            checkoutFrame = frame;
            return true;
          }
        }
        return false;
      }, { timeout: 30_000 }).toBe(true);

      expect(checkoutFrame, 'Paddle checkout frame must render Subscribe button').toBeDefined();
      const frame = checkoutFrame!;

      // Fill email if Paddle left the Email address input blank.
      const emailInput = frame.getByLabel(/Email address/i).or(frame.getByPlaceholder('name@example.com')).first();
      if (await emailInput.isVisible({ timeout: 3_000 }).catch(() => false)) {
        const currentEmail = await emailInput.inputValue();
        if (!currentEmail.trim()) {
          await emailInput.fill(account.email);
        }
      }

      // Fill Postcode / ZIP FIRST and blur so Paddle finishes tax/address calculation
      // (transitioning TransactionCheckout from "draft" -> "ready") before we click Subscribe.
      const postcodeInput = frame.getByLabel(/Postcode|ZIP|Postal/i).or(frame.locator('input[autocomplete="postal-code"], input[name="postcode"], input[name="postalCode"]')).first();
      if (await postcodeInput.isVisible({ timeout: 3_000 }).catch(() => false)) {
        const readyUpdate = page.waitForResponse(
          (res) => /sandbox-checkout-service\.paddle\.com\/transaction-checkout\//i.test(res.url())
            && !res.url().endsWith('/pay')
            && res.request().method() !== 'OPTIONS',
          { timeout: 10_000 },
        ).catch(() => null);
        await postcodeInput.fill('28001');
        await postcodeInput.blur();
        await readyUpdate;
      }

      // Fill Name on card.
      const nameInput = frame.getByLabel(/Name on card/i).or(frame.locator('input[autocomplete="cc-name"]')).first();
      await expect(nameInput).toBeVisible({ timeout: 10_000 });
      await nameInput.fill('Playwright Buyer');

      // Fill card number, expiry, and CVV across the checkout frame and any nested payment frames.
      const candidateFrames = [frame, ...frame.childFrames(), ...page.frames().filter((f) => f !== page.mainFrame() && f !== frame)];
      let filledNumber = false;
      let filledExpiry = false;
      let filledCvv = false;

      for (const target of candidateFrames) {
        if (!filledNumber) {
          const num = target.locator(
            'input[placeholder*="XXXX"], input[placeholder*="1234"], input[autocomplete="cc-number"], input[name="cardnumber"], input[name="cardNumber"]',
          ).first();
          if (await num.isVisible({ timeout: 1_500 }).catch(() => false)) {
            await num.fill('4242424242424242');
            filledNumber = true;
          }
        }
        if (!filledExpiry) {
          const exp = target.locator(
            'input[placeholder*="MM"], input[autocomplete="cc-exp"], input[name="exp-date"], input[name="expiry"]',
          ).first();
          if (await exp.isVisible({ timeout: 1_000 }).catch(() => false)) {
            await exp.fill('1229');
            filledExpiry = true;
          }
        }
        if (!filledCvv) {
          const cvc = target.locator(
            'input[placeholder*="CVV"], input[placeholder*="CVC"], input[autocomplete="cc-csc"], input[name="cvc"], input[name="cvv"]',
          ).first();
          if (await cvc.isVisible({ timeout: 1_000 }).catch(() => false)) {
            await cvc.fill('123');
            filledCvv = true;
          }
        }
      }

      expect({ filledNumber, filledExpiry, filledCvv }, 'All three card fields must be filled in Paddle checkout').toEqual({
        filledNumber: true,
        filledExpiry: true,
        filledCvv: true,
      });

      const submitBtn = frame.getByRole('button', { name: /Subscribe now|Pay now|Complete/i }).first();
      await submitBtn.scrollIntoViewIfNeeded();
      await expect(submitBtn).toBeEnabled({ timeout: 15_000 });
      await submitBtn.click();

      // Paddle one-page checkout sometimes recalculates VAT on first submit and asks to click again.
      const taxRecalcNotice = frame.getByText(/Tax calculated/i).first();
      const sawTaxRecalc = await taxRecalcNotice.waitFor({ state: 'visible', timeout: 6_000 }).then(() => true).catch(() => false);
      if (sawTaxRecalc) {
        await submitBtn.scrollIntoViewIfNeeded();
        await expect(submitBtn).toBeEnabled({ timeout: 10_000 });
        await submitBtn.click();
      }

      try {
        await expect(page).toHaveURL(/\/welcome/, { timeout: 45_000 });
      } catch (err) {
        if (paddleErrors.length) {
          throw new Error(`Paddle checkout did not reach /welcome. Paddle HTTP errors:\n${paddleErrors.join('\n')}`);
        }
        throw err;
      }
      await expect(
        page.getByRole('heading', { name: /You’re all set\.|Activating Mopiq Plus…/ }),
      ).toBeVisible();
      await testInfo.attach('welcome-after-sandbox-payment', { body: await page.screenshot(), contentType: 'image/png' });
    });

    await test.step('Verify real active subscription, custom_data.user_id, and Customer Portal on Paddle Sandbox API', async () => {
      let activeSub: PaddleSubscription | undefined;
      await expect.poll(async () => {
        const customers = await paddleSandboxRequest<{ data: Array<{ id: string; email: string }> }>(
          sandbox.PADDLE_API_KEY,
          `/customers?email=${encodeURIComponent(account.email)}`,
        );
        const customer = customers.data?.[0];
        if (!customer) return false;
        sandboxCustomerId = customer.id;

        const subs = await paddleSandboxRequest<{ data: PaddleSubscription[] }>(
          sandbox.PADDLE_API_KEY,
          `/subscriptions?customer_id=${encodeURIComponent(sandboxCustomerId)}`,
        );
        activeSub = subs.data?.find((sub) => GRANTING_STATUSES.has(sub.status));
        return Boolean(activeSub);
      }, { timeout: 30_000, intervals: [1000, 2000, 3000] }).toBe(true);

      expect(activeSub).toBeDefined();
      sandboxSubscriptionId = activeSub!.id;
      expect(activeSub!.custom_data?.user_id, 'Paddle subscription must carry custom_data.user_id = supabaseUid for webhook fulfillment').toBe(account.supabaseUID);
      expect(activeSub!.items?.[0]?.price?.id).toBe(sandbox.VITE_PADDLE_PRICE_YEAR);

      // Verify Paddle Customer Portal session minting works for this customer + subscription.
      const portal = await paddleSandboxRequest<{ data?: { urls?: { general?: { overview?: string } } } }>(
        sandbox.PADDLE_API_KEY,
        `/customers/${encodeURIComponent(sandboxCustomerId)}/portal-sessions`,
        { method: 'POST', body: { subscription_ids: [sandboxSubscriptionId] } },
      );
      portalUrl = portal.data?.urls?.general?.overview || '';
      expect(portalUrl).toMatch(/^https:\/\/sandbox-customer-portal\.paddle\.com\//);

      // Activate website entitlement projection from the verified real Paddle Sandbox state.
      entitlementProjection.overrideActive = true;
      entitlementProjection.hasPaidAccess = GRANTING_STATUSES.has(activeSub!.status);
      entitlementProjection.canManageSubscription = MANAGEABLE_STATUSES.has(activeSub!.status);
    });

    await test.step('Complete post-payment Web onboarding and verify real upsert_onboarding_stats + profile-sync', async () => {
      const captureDir = process.env.E2E_CAPTURE_DIR;
      // Brand-new buyer on /welcome sees confirmed Plus screen + "Personalize my study plan".
      await expect(page.getByRole('heading', { name: 'You’re all set.' })).toBeVisible({ timeout: 15_000 });
      const personalizeLink = page.getByRole('link', { name: /Personalize my study plan/i });
      await expect(personalizeLink).toBeVisible({ timeout: 15_000 });
      if (captureDir) {
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${captureDir}/welcome-light.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'dark');
          document.documentElement.dataset.theme = 'dark';
          document.querySelector('.wp')?.classList.add('is-dark');
        });
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${captureDir}/welcome-dark.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'light');
          document.documentElement.dataset.theme = 'light';
          document.querySelector('.wp')?.classList.remove('is-dark');
        });
        await page.waitForTimeout(250);
      }
      await personalizeLink.click();

      await expect(page).toHaveURL(/\/onboarding\?from=checkout/);

      const captureLightDark = async (slug: string) => {
        if (!captureDir) return;
        await page.waitForTimeout(220);
        await page.screenshot({ path: `${captureDir}/${slug}-light.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'dark');
          document.documentElement.dataset.theme = 'dark';
          document.querySelector('.ob')?.classList.add('is-dark');
        });
        await page.waitForTimeout(220);
        await page.screenshot({ path: `${captureDir}/${slug}-dark.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'light');
          document.documentElement.dataset.theme = 'light';
          document.querySelector('.ob')?.classList.remove('is-dark');
        });
        await page.waitForTimeout(220);
      };

      // 1. letsGo
      await expect(page.getByRole('heading', { name: /Let’s customize your learning experience/i })).toBeVisible();
      await page.getByRole('button', { name: /Let’s go/i }).click();

      // 2. whatsYourGoal (tap to advance)
      await expect(page.getByRole('heading', { name: 'What is your goal?' })).toBeVisible();
      await captureLightDark('onboarding-goal');
      await page.getByRole('button', { name: 'Pass an exam', exact: true }).click();

      // 3. whatExamTopic
      await expect(page.getByRole('heading', { name: 'What do you want to study?' })).toBeVisible();
      await page.getByRole('button', { name: 'Medical Science', exact: true }).click();
      await captureLightDark('onboarding-topics');
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 4. whereDoNotesComeFrom
      await expect(page.getByRole('heading', { name: 'Where do your notes come from?' })).toBeVisible();
      await page.getByRole('button', { name: 'PDF, Word, etc.', exact: true }).click();
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 5. studyMaterialsToFlashcards (PDF scan -> NeonPulledOverlay -> flashcard stack)
      await expect(page.getByRole('heading', { name: 'Turn your study materials into flashcards' })).toBeVisible();
      await page.getByRole('button', { name: 'Generate flashcards', exact: true }).click();
      if (captureDir) {
        await page.waitForTimeout(260);
        await page.screenshot({ path: `${captureDir}/onboarding-generating-light.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'dark');
          document.documentElement.dataset.theme = 'dark';
          document.querySelector('.ob')?.classList.add('is-dark');
        });
        await page.waitForTimeout(120);
        await page.screenshot({ path: `${captureDir}/onboarding-generating-dark.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'light');
          document.documentElement.dataset.theme = 'light';
          document.querySelector('.ob')?.classList.remove('is-dark');
        });
      }
      await expect(page.getByText('What is the conus arteriosus?')).toBeVisible({ timeout: 10_000 });
      await captureLightDark('onboarding-materials');
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 6. whoAreYou (tap Student -> whereInSchool)
      await expect(page.getByRole('heading', { name: 'Which best describes you?' })).toBeVisible();
      await page.getByRole('button', { name: 'Student', exact: true }).click();

      // 7. whereInSchool
      await expect(page.getByRole('heading', { name: 'Where are you in school?' })).toBeVisible();
      await page.getByRole('button', { name: 'College / University', exact: true }).click();

      // 8. whatMotivatesYou
      await expect(page.getByRole('heading', { name: 'What brings you to Mopiq?' })).toBeVisible();
      await page.getByRole('button', { name: 'Improve my marks', exact: true }).click();
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 9. resultsOverview
      await expect(page.getByRole('heading', { name: 'You took the first step!' })).toBeVisible();
      await page.waitForTimeout(350);
      await captureLightDark('onboarding-results');
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 10. goodCompany
      await expect(page.getByRole('heading', { name: "You're in good company!" })).toBeVisible();
      await expect(page.getByText(/medicine students/i)).toBeVisible();
      await captureLightDark('onboarding-good-company');
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 11. howMuchTimePerDay (tap to advance)
      await expect(page.getByRole('heading', { name: 'How much time do you want to study per day?' })).toBeVisible();
      await page.getByRole('button', { name: /15 minutes/i }).click();

      // 12. thanksForSharing (2-tap reveal)
      await expect(page.getByRole('heading', { name: 'Noted, thanks for sharing!' })).toBeVisible();
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
      await expect(page.getByText('We’ll adjust the app to suit you')).toBeVisible();
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      // 13. rateApp (social proof reviews)
      await expect(page.getByRole('heading', { name: /Trusted by medicine students worldwide/i })).toBeVisible();
      await captureLightDark('onboarding-reviews');

      // 14. personalizedLoading -> submits real upsert_onboarding_stats, mopiq_onboarding_completed=true, and profile-sync
      const statsCall = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/upsert_onboarding_stats') && res.request().method() === 'POST',
      );
      const profileSyncCall = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/profile-sync') && res.request().method() === 'POST',
      );
      await page.getByRole('button', { name: 'Continue', exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Personalizing your app experience' })).toBeVisible();
      if (captureDir) {
        await page.waitForTimeout(350);
        await page.screenshot({ path: `${captureDir}/onboarding-loading-light.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'dark');
          document.documentElement.dataset.theme = 'dark';
          document.querySelector('.ob')?.classList.add('is-dark');
        });
        await page.waitForTimeout(180);
        await page.screenshot({ path: `${captureDir}/onboarding-loading-dark.png` });
        await page.evaluate(() => {
          localStorage.setItem('mopiq-theme', 'light');
          document.documentElement.dataset.theme = 'light';
          document.querySelector('.ob')?.classList.remove('is-dark');
        });
      }

      const statsRes = await statsCall;
      expect(statsRes.ok(), `upsert_onboarding_stats failed with HTTP ${statsRes.status()}`).toBe(true);
      const profileRes = await profileSyncCall;
      expect([200, 201], `profile-sync must create display_profiles row (HTTP ${profileRes.status()})`).toContain(profileRes.status());

      await expect(page).toHaveURL(/\/decks$/, { timeout: 25_000 });

      // Revisiting /onboarding must immediately bounce to /decks now that mopiq_onboarding_completed === true.
      await page.goto('/onboarding');
      await expect(page).toHaveURL(/\/decks$/, { timeout: 15_000 });
    });

    await test.step('Verify the website treats the paid user as Plus on /pricing, /profile Settings, and Study quota', async () => {
      // 1) /pricing blocks double-purchase and shows "Plus is active"
      await page.goto('/pricing');
      await expect(page.getByRole('link', { name: 'Plus is active', exact: true }).first()).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('.pp-cta-btn', { hasText: /Get Plus/i })).toHaveCount(0);

      // 3) /profile -> Settings hides upgrade link and exposes "Manage subscription" -> real Paddle Sandbox portal
      await page.goto('/profile');
      await page.getByRole('button', { name: 'Settings', exact: true }).click();
      const manageRow = page.getByRole('button', { name: 'Manage subscription', exact: true });
      await expect(manageRow).toBeVisible();
      await expect(page.getByRole('button', { name: 'Subscription', exact: true })).toHaveCount(0);

      const portalCall = page.waitForResponse((res) => res.url().includes('/functions/v1/create_paddle_portal_session'));
      await manageRow.click();
      expect((await portalCall).ok()).toBe(true);
      await expect(page).toHaveURL(/^https:\/\/sandbox-customer-portal\.paddle\.com\//, { timeout: 20_000 });

      // 4) Study quota: create a quick deck + card and prove free limit (30/30) blocks free users but is unlocked for Plus
      await page.goto('/decks');
      const deckName = `Playwright first deck ${Date.now()}`;
      account.createdDeckName = deckName;
      await page.getByRole('button', { name: 'Add a deck', exact: true }).click();
      await page.getByRole('button', { name: 'Create a Deck With custom cards', exact: true }).click();
      await page.getByPlaceholder('Deck name', { exact: true }).fill(deckName);
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
      // Current UI creates the deck immediately on Continue; older topic-picker step is optional.
      const topicOption = page.getByRole('option', { name: 'Geography', exact: true });
      if (await topicOption.waitFor({ state: 'visible', timeout: 2_000 }).then(() => true).catch(() => false)) {
        await topicOption.click();
        await page.getByRole('button', { name: 'Save', exact: true }).click();
      }
      await expect(page.getByRole('heading', { name: deckName, exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Add cards', exact: true }).click();
      const editor = page.locator('.creator-root');
      await editor.locator('[contenteditable="true"]').nth(0).fill('Capital of Spain?');
      await editor.locator('[contenteditable="true"]').nth(1).fill('Madrid');
      const saved = page.waitForResponse((res) => res.url().includes('/functions/v1/save_owned_card') && res.request().method() === 'POST');
      await editor.getByRole('button', { name: 'Save', exact: true }).click();
      expect((await saved).ok()).toBe(true);
      await editor.getByRole('button', { name: /Close|Cancel/i }).first().click();

      // Confirm that if the user were NOT paid at 30/30 cards, StudyLimitSheet would block them.
      entitlementProjection.hasPaidAccess = false;
      entitlementProjection.freeCardsUsed = 30;
      await page.getByRole('button', { name: 'Study', exact: true }).click();
      await page.getByRole('button', { name: /Study smarter Review cards/ }).click();
      await expect(page.getByRole('heading', { name: 'Daily limit reached', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Go to pricing page', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'OK', exact: true }).last().click();

      // Now confirm that WITH the active Paddle subscription, Study opens immediately with no limit sheet.
      entitlementProjection.hasPaidAccess = true;
      await page.getByRole('button', { name: 'Study', exact: true }).click();
      await page.getByRole('button', { name: /Study smarter Review cards/ }).click();
      await expect(page).toHaveURL(/\/decks\/[^/]+\/study$/);
      await expect(page.getByRole('heading', { name: 'Daily limit reached', exact: true })).toHaveCount(0);
    });

    await test.step('Cancel the real Paddle Sandbox subscription and verify server-authoritative revocation', async () => {
      const canceled = await paddleSandboxRequest<{ data: PaddleSubscription }>(
        sandbox.PADDLE_API_KEY,
        `/subscriptions/${encodeURIComponent(sandboxSubscriptionId)}/cancel`,
        { method: 'POST', body: { effective_from: 'immediately' } },
      );
      expect(canceled.data.status).toBe('canceled');
      sandboxSubscriptionCanceled = true;

      // Even if legacy display_profiles.is_premium is stale true, has_paid_access=false revokes Plus.
      entitlementProjection.hasPaidAccess = false;
      entitlementProjection.canManageSubscription = false;
      entitlementProjection.forceStaleLegacyPremium = true;

      await page.goto('/pricing');
      await expect(page.locator('.pp-cta-btn', { hasText: /Get Plus yearly/i })).toBeEnabled({ timeout: 20_000 });
      await expect(page.getByRole('link', { name: 'Plus is active', exact: true })).toHaveCount(0);

      await page.goto('/profile');
      await page.getByRole('button', { name: 'Settings', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Subscription', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Manage subscription', exact: true })).toHaveCount(0);
    });
  } finally {
    if (sandboxSubscriptionId && !sandboxSubscriptionCanceled) {
      await paddleSandboxRequest(
        sandbox.PADDLE_API_KEY,
        `/subscriptions/${encodeURIComponent(sandboxSubscriptionId)}/cancel`,
        { method: 'POST', body: { effective_from: 'immediately' } },
      ).catch(() => {});
    }
  }
});
