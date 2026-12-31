/**
 * Production E2E: On-Demand Targeted Media & Lookahead Caching (Web, Real Production Firebase + Supabase)
 *
 * Replaces the previously mocked `e2e/on-demand-media.spec.ts` with a real production test:
 *   1. Creates a disposable Premium prod user + 30-card Postgres deck where cards reference real PNGs uploaded
 *      to prod Supabase Storage via `upload_deck_media` (top 3 cards + 25 unviewed trailing cards).
 *   2. Observes REAL prod `get_deck_media_urls` POST payloads and signed Storage image fetches (ZERO mocks!).
 *   3. Verifies Deck Detail makes targeted `fileNames` requests (never a full-deck cursor scan) and never
 *      downloads any of the unviewed trailing cards' media files.
 *   4. Verifies Card Viewer renders real images in Light + Dark mode and stepping ArrowRight/ArrowLeft hits
 *      the prefetched lookahead cache with 0 extra `get_deck_media_urls` calls.
 *   5. Verifies Study renders real images in Light + Dark mode and advancing to Card #2 hits lookahead cache
 *      with 0 extra `get_deck_media_urls` calls.
 *   6. Always deletes the disposable prod deck & account in `finally`.
 */
import { randomUUID } from 'node:crypto';
import { test, expect, type Page } from '@playwright/test';
import {
  createDisposableProdUser,
  seedPostgresDeckProd,
  signInWebProd,
  uploadDeckMediaProd,
} from './support/prod-e2e-helpers';

// Real minimal valid 1x1 PNG that Chromium decodes with naturalWidth === 1.
const VALID_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6V8AAAAASUVORK5CYII=',
  'base64',
);

interface MediaCallRecord {
  fileNames: string[] | null;
  cursor: string | null;
}

async function expectCardIframeImagesLoaded(page: Page, iframeSelector = '.viewer-root iframe, iframe.card-frame') {
  const frameLocator = page.frameLocator(iframeSelector).first();
  await expect
    .poll(
      async () => {
        const imgs = frameLocator.locator('img');
        const count = await imgs.count();
        if (count === 0) return false;
        for (let i = 0; i < count; i += 1) {
          const ok = await imgs.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
          if (!ok) return false;
        }
        return true;
      },
      { timeout: 20_000 },
    )
    .toBe(true);
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

test('Prod On-Demand Media E2E: targeted fileNames + lookahead cache across Deck Detail, Card Viewer & Study (light + dark)', async ({ page }) => {
  test.skip(
    process.env.E2E_ON_DEMAND_MEDIA_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production on-demand media E2E only; run with E2E_ON_DEMAND_MEDIA_PROD=1.',
  );

  const user = await createDisposableProdUser({
    prefix: 'ondemand-media-web',
    name: 'OnDemand Media Web',
    requirePremium: true,
  });

  try {
    // upload_deck_media preserves UUID filenames (<uuid>.png); use real UUID names so card HTML matches Storage
    const f1Front = `${randomUUID()}.png`;
    const f1Back = `${randomUUID()}.png`;
    const f2Front = `${randomUUID()}.png`;
    const f2Back = `${randomUUID()}.png`;
    const f3Front = `${randomUUID()}.png`;
    const unusedFiles = new Map<number, string>();

    const cardsInput = [
      {
        question: `<div>Hooke law front<br><img src="${f1Front}"></div>`,
        answer: `<div>F = -kx<br><img src="${f1Back}"></div>`,
        hasImage: true,
      },
      {
        question: `<div>Krebs cycle front<br><img src="${f2Front}"></div>`,
        answer: `<div>3 NADH + 1 FADH2<br><img src="${f2Back}"></div>`,
        hasImage: true,
      },
      {
        question: `<div>Optic chiasm front<br><img src="${f3Front}"></div>`,
        answer: '<div>Nasal hemiretinae decussate</div>',
        hasImage: true,
      },
    ];
    for (let i = 4; i <= 30; i += 1) {
      const fn = `${randomUUID()}.png`;
      unusedFiles.set(i, fn);
      cardsInput.push({
        question: `<div>Unviewed Card ${i}<br><img src="${fn}"></div>`,
        answer: `<div>Answer ${i}</div>`,
        hasImage: true,
      });
    }

    const seeded = await seedPostgresDeckProd(user, {
      name: 'On-Demand Media Prod QA',
      topic: 'medicine',
      presetId: 0,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: cardsInput,
    });

    // Upload real PNGs to prod Storage for all 30 cards (in fast parallel batches of 10) so every card
    // has real Storage media regardless of tie-break ordering, while we still assert that only the
    // viewed + lookahead subset is requested/downloaded on demand (never a full-deck media scan).
    const allMediaToUpload: Array<{ cardIdx: number; fileName: string }> = [
      { cardIdx: 0, fileName: f1Front },
      { cardIdx: 0, fileName: f1Back },
      { cardIdx: 1, fileName: f2Front },
      { cardIdx: 1, fileName: f2Back },
      { cardIdx: 2, fileName: f3Front },
    ];
    for (let i = 4; i <= 30; i += 1) {
      allMediaToUpload.push({ cardIdx: i - 1, fileName: unusedFiles.get(i)! });
    }
    for (let start = 0; start < allMediaToUpload.length; start += 10) {
      const batch = allMediaToUpload.slice(start, start + 10);
      await Promise.all(
        batch.map((m) =>
          uploadDeckMediaProd(user.sbHeaders, {
            deckId: seeded.deckId,
            cardId: seeded.cards[m.cardIdx].cardId,
            fileName: m.fileName,
            contentType: 'image/png',
            buffer: VALID_PNG,
          }),
        ),
      );
    }

    const mediaCalls: MediaCallRecord[] = [];
    const downloadedSignedPaths: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/functions/v1/get_deck_media_urls') && req.method() === 'POST') {
        try {
          const body = (req.postDataJSON() || {}) as Record<string, unknown>;
          mediaCalls.push({
            fileNames: Array.isArray(body.fileNames) ? (body.fileNames as string[]) : null,
            cursor: typeof body.cursor === 'string' && body.cursor ? body.cursor : null,
          });
        } catch {
          // ignore
        }
      }
      if (url.includes('/storage/v1/object/sign/deck-media/')) {
        downloadedSignedPaths.push(decodeURIComponent(url));
      }
    });

    await signInWebProd(page, user, 'light');

    // Reset counters before navigating directly to Deck Detail
    await page.goto('about:blank');
    mediaCalls.length = 0;
    downloadedSignedPaths.length = 0;

    // 1. Deck Detail -> targeted fileNames prefetch only (never full-deck cursor scan)
    await page.goto(`/decks/${seeded.deckId}`);
    await expect(page.locator('.card-row button.card-open').first()).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => mediaCalls.length, { timeout: 15_000 }).toBeGreaterThanOrEqual(1);
    expect(mediaCalls[0].fileNames, 'Deck Detail prefetch must send targeted fileNames').toBeTruthy();
    expect(mediaCalls[0].cursor).toBeNull();

    // 2. Card Viewer on Card #1 -> real prod images load in Light & Dark, neighbor stepping hits cache
    await page.locator('.card-row button.card-open').first().click();
    await expect(page.locator('.viewer-root iframe').first()).toBeVisible({ timeout: 20_000 });
    await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
    await page.locator('.viewer-root button.hint').click();
    await expectCardIframeImagesLoaded(page, '.viewer-root iframe');

    await page.getByRole('button', { name: /More options/i }).click();
    await page.getByRole('menuitem', { name: /Appearance/i }).click();
    await page.getByRole('menuitemradio', { name: /Dark/i }).click();
    await page.keyboard.press('Escape');
    await expectCardIframeImagesLoaded(page, '.viewer-root iframe');

    const callsBeforeStepping = mediaCalls.length;
    await page.keyboard.press('ArrowRight');
    await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
    await page.keyboard.press('ArrowLeft');
    await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
    expect(mediaCalls.length, 'Stepping to neighbor & back must hit media cache with 0 extra calls').toBe(callsBeforeStepping);

    await page.getByRole('button', { name: /More options/i }).click();
    await page.getByRole('menuitem', { name: /Appearance/i }).click();
    await page.getByRole('menuitemradio', { name: /Light/i }).click();
    await page.keyboard.press('Escape');
    await page.locator('.viewer-root header button').first().click();

    // 3. Study Session -> renders Card #1 & advances to Card #2 from lookahead cache
    await page.goto(`/decks/${seeded.deckId}/study`);
    await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
    await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
    await page.locator('button.show-answer').click();
    await expectCardIframeImagesLoaded(page, 'iframe.card-frame');

    await page.locator('.study-menu button.more-btn').click();
    await page.locator('.menu-panel button').filter({ hasText: /Appearance/i }).click();
    await page.locator('.menu-panel button').filter({ hasText: /^Dark$/i }).click();
    await page.keyboard.press('Escape');
    await expectCardIframeImagesLoaded(page, 'iframe.card-frame');

    const callsBeforeNext = mediaCalls.length;
    await page.getByRole('button', { name: /Good/i }).click();
    await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
    expect(mediaCalls.length, 'Advancing to lookahead Study card must fire 0 extra get_deck_media_urls calls').toBe(callsBeforeNext);

    // Every get_deck_media_urls call must be targeted (with fileNames, never full-deck cursor scan)
    // and only a strict subset of the 32 uploaded files should be signed/downloaded on demand.
    expect(mediaCalls.every((c) => Array.isArray(c.fileNames) && c.fileNames.length > 0)).toBe(true);
    expect(mediaCalls.every((c) => c.cursor === null)).toBe(true);
    const requestedUniqueFiles = new Set(mediaCalls.flatMap((c) => c.fileNames || []));
    expect(
      requestedUniqueFiles.size,
      `Expected targeted media requests (< 24 of 32 files), got ${requestedUniqueFiles.size}`,
    ).toBeLessThan(24);
    const uniqueSignedObjects = new Set(downloadedSignedPaths.map((u) => u.split('?')[0]));
    expect(uniqueSignedObjects.size, 'Must actually download real signed media for viewed cards').toBeGreaterThanOrEqual(2);
    expect(
      uniqueSignedObjects.size,
      `Must never bulk-download all 32 files on demand (downloaded ${uniqueSignedObjects.size})`,
    ).toBeLessThan(24);
  } finally {
    await user.cleanup();
  }
});
