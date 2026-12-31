/**
 * Production E2E: Transparent WebP Media Optimization Consumption (Web, Real Production Firebase + Supabase)
 *
 * Replaces the previously mocked `e2e/webp-media-optimization.spec.ts` with a real production test:
 *   1. Creates a disposable Premium prod user + 1-card Postgres deck referencing `diagram.png` (front)
 *      and `tiny.png` (back), and uploads both real PNGs via prod `upload_deck_media`.
 *   2. Phase 1: Loads Study on real prod -> verifies both images decode from real prod signed URLs as PNG.
 *   3. Uploads a real optimized WebP for `diagram.png` to prod Storage (`<uid>/decks/<deckId>/optimized/<sha256_32>.webp`)
 *      and registers it via real prod `set_deck_media_optimized_for_caller` (`done` for `diagram.png`, `skipped` for `tiny.png`).
 *      Card HTML stays completely untouched (`<img src="diagram.png">`).
 *   4. Phase 2: Reloads Study -> observes REAL prod network responses: `diagram.png` transparently resolves to
 *      the `/optimized/...webp` signed URL with `image/webp`, `tiny.png` stays `image/png`, both decode cleanly,
 *      and Web issues 0 optimization write calls.
 *   5. Always deletes the disposable prod deck & account in `finally`.
 */
import { randomUUID } from 'node:crypto';
import { test, expect, type Page } from '@playwright/test';
import {
  createDisposableProdUser,
  markDeckMediaSkippedProd,
  optimizedWebPFileName,
  seedPostgresDeckProd,
  signInWebProd,
  uploadDeckMediaProd,
  uploadOptimizedWebPProd,
} from './support/prod-e2e-helpers';

const VALID_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6V8AAAAASUVORK5CYII=',
  'base64',
);
const VALID_WEBP = Buffer.from(
  'UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=',
  'base64',
);

async function expectStudyIframeImagesLoaded(page: Page) {
  const frameLocator = page.frameLocator('iframe.card-frame').first();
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
test.setTimeout(180_000);

test('Prod WebP Media Optimization E2E: Web transparently consumes optimized WebP without rewriting card HTML', async ({ page }) => {
  test.skip(
    process.env.E2E_WEBP_MEDIA_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production WebP media optimization E2E only; run with E2E_WEBP_MEDIA_PROD=1.',
  );

  const user = await createDisposableProdUser({
    prefix: 'webp-media-web',
    name: 'WebP Media Web',
    requirePremium: true,
  });

  try {
    // upload_deck_media preserves UUID filenames (<uuid>.png)
    const diagramFile = `${randomUUID()}.png`;
    const tinyFile = `${randomUUID()}.png`;
    const seeded = await seedPostgresDeckProd(user, {
      name: 'WebP Prod E2E Deck',
      topic: 'medicine',
      presetId: 0,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        {
          question: `<div>Inspect this anatomy diagram:<br><img src="${diagramFile}"></div>`,
          answer: `<div>Small icon stays PNG:<br><img src="${tinyFile}"></div>`,
          hasImage: true,
        },
      ],
    });
    const cardId = seeded.cards[0].cardId;

    await uploadDeckMediaProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId,
      fileName: diagramFile,
      contentType: 'image/png',
      buffer: VALID_PNG,
    });
    await uploadDeckMediaProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId,
      fileName: tinyFile,
      contentType: 'image/png',
      buffer: VALID_PNG,
    });

    interface ObservedImageResponse {
      url: string;
      contentType: string;
    }
    const imageResponses: ObservedImageResponse[] = [];
    let unexpectedOptimizationWrites = 0;

    page.on('request', (req) => {
      const url = req.url();
      if (
        (req.method() === 'POST' && url.includes('/storage/v1/object/deck-media/')) ||
        url.includes('set_deck_media_optimized_for_caller') ||
        url.includes('upload_optimized_deck_media')
      ) {
        unexpectedOptimizationWrites += 1;
      }
    });
    page.on('response', (res) => {
      const url = res.url();
      if (url.includes('/storage/v1/object/sign/deck-media/') && res.status() === 200) {
        imageResponses.push({
          url: decodeURIComponent(url),
          contentType: (res.headers()['content-type'] || '').toLowerCase(),
        });
      }
    });

    await signInWebProd(page, user, 'light');

    // Phase 1: Before WebP optimization -> real prod serves original PNGs
    await page.goto(`/decks/${seeded.deckId}/study`);
    await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
    await expectStudyIframeImagesLoaded(page);
    await page.locator('button.show-answer').click();
    await expectStudyIframeImagesLoaded(page);

    expect(imageResponses.some((r) => r.url.includes(diagramFile) && r.contentType.includes('image/png'))).toBe(true);
    expect(imageResponses.some((r) => r.url.includes(tinyFile) && r.contentType.includes('image/png'))).toBe(true);
    expect(imageResponses.some((r) => r.contentType.includes('image/webp'))).toBe(false);

    // Phase 2: Mobile uploads WebP & registers optimized_storage_path via real prod RPC (card HTML untouched!)
    const optFile = optimizedWebPFileName(diagramFile);
    await uploadOptimizedWebPProd(user, {
      deckId: seeded.deckId,
      fileName: diagramFile,
      webpBuffer: VALID_WEBP,
    });
    await markDeckMediaSkippedProd(user.sbHeaders, {
      deckId: seeded.deckId,
      fileName: tinyFile,
    });

    imageResponses.length = 0;
    await page.reload();
    await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
    await expectStudyIframeImagesLoaded(page);
    await page.locator('button.show-answer').click();
    await expectStudyIframeImagesLoaded(page);

    expect(
      imageResponses.some((r) => r.url.includes(`/optimized/${optFile}`) && r.contentType.includes('image/webp')),
      'diagram image must transparently resolve to real prod optimized WebP signed URL',
    ).toBe(true);
    expect(
      imageResponses.some((r) => r.url.includes(tinyFile) && r.contentType.includes('image/png')),
      'skipped tiny image must remain on original PNG',
    ).toBe(true);
    expect(unexpectedOptimizationWrites, 'Web must never upload or register WebP optimization').toBe(0);
  } finally {
    await user.cleanup();
  }
});
