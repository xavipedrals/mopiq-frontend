import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
// @ts-expect-error JS study module has no .d.ts declarations
import { backHtml, cardDocument, cardPreviewText, frontHtml } from '../../src/study/cardHtml.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CORPUS_PATH = join(__dirname, 'corpus.json');
const MEDIA_DIR = join(__dirname, 'media');
const REPORT_DIR = join(__dirname, 'report', 'web');
const SHOTS_DIR = join(REPORT_DIR, 'shots');
const HTML_DIR = join(REPORT_DIR, 'html');

type CorpusCard = {
  id: string;
  category: string;
  title: string;
  source: 'real' | 'synthetic';
  postgres: {
    id: string;
    noteModelId: string;
    templateIndex: number;
    noteFields: string[];
    question: string;
    answer: string;
    hasImage: boolean;
    hasAudio: boolean;
    referencedMedia: string[];
  };
  expectations: {
    forbidRawClozeOnFront: boolean;
    forbidRawClozeOnBack: boolean;
    forbidRawMustache: boolean;
    expectImagesOnFront: number;
    expectImagesOnBack: number;
    expectIoEnhanced?: boolean;
    expectNativeIo?: boolean;
    expectAudio?: boolean;
    expectNoDuplicateFrontOnBack?: boolean;
  };
};

type CorpusManifest = {
  cards: CorpusCard[];
};

type SideCapture = {
  screenshot: string;
  html: string;
  issues: string[];
  imgCount: number;
  brokenImgs: number;
};

type PlatformCardResult = {
  cardId: string;
  frontPreview: string;
  backPreview: string;
  previewIssues: string[];
  frontLight: SideCapture;
  backLight: SideCapture;
  frontDark: SideCapture;
  backDark: SideCapture;
};

function mimeForFile(name: string): string {
  const ext = extname(name).toLowerCase();
  switch (ext) {
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.gif': return 'image/gif';
    case '.webp': return 'image/webp';
    case '.svg': return 'image/svg+xml';
    case '.mp3': return 'audio/mpeg';
    case '.wav': return 'audio/wav';
    case '.ogg': return 'audio/ogg';
    case '.m4a': return 'audio/mp4';
    default: return 'application/octet-stream';
  }
}

test('renders all Anki corpus cards in real Chromium sandboxed iframe (Light + Dark, Q + A)', async ({ page }) => {
  test.setTimeout(300_000);
  mkdirSync(SHOTS_DIR, { recursive: true });
  mkdirSync(HTML_DIR, { recursive: true });

  const manifest = JSON.parse(readFileSync(CORPUS_PATH, 'utf8')) as CorpusManifest;

  // Serve local fixture media files under a synthetic HTTPS origin so <img src="https://..."> loads cleanly
  const MEDIA_ORIGIN = 'https://corpus-media.mopiq.test/media/';
  await page.route(`${MEDIA_ORIGIN}**`, async (route) => {
    const rawName = decodeURIComponent(route.request().url().slice(MEDIA_ORIGIN.length));
    const filePath = join(MEDIA_DIR, rawName);
    if (!existsSync(filePath)) {
      await route.fulfill({ status: 404, body: 'Not found' });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: mimeForFile(rawName),
      body: readFileSync(filePath),
    });
  });

  // Abort external internet URLs quickly in offline corpus mode so dead Quizlet/BBC links don't stall for 10s
  await page.route(/^https?:\/\/(?!corpus-media\.mopiq\.test|127\.0\.0\.1|localhost)/i, async (route) => {
    await route.abort('blockedbyclient');
  });

  await page.setViewportSize({ width: 420, height: 600 });
  await page.setContent(`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    html, body { margin: 0; padding: 12px; background: #e2e8f0; box-sizing: border-box; }
    body.dark { background: #0f172a; }
    #paper {
      width: 390px;
      height: 540px;
      border-radius: 20px;
      overflow: hidden;
      background: #ffffff;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);
      display: flex;
      flex-direction: column;
    }
    body.dark #paper { background: #020617; }
    iframe { width: 100%; flex: 1 1 auto; min-height: 0; border: 0; display: block; }
  </style>
</head>
<body>
  <div id="paper">
    <iframe id="card-frame" sandbox="allow-same-origin" referrerpolicy="no-referrer"></iframe>
  </div>
</body>
</html>`);

  const audioPlayersSource = readFileSync(join(__dirname, '..', '..', 'src', 'study', 'cardAudioPlayers.js'), 'utf8')
    .replace(/export\s+const\s+/g, 'const ')
    .replace(/export\s+function\s+/g, 'function ');
  const cardContrastSource = readFileSync(join(__dirname, '..', '..', 'src', 'study', 'cardContrast.js'), 'utf8')
    .replace(/export\s+const\s+/g, 'const ')
    .replace(/export\s+function\s+/g, 'function ');
  await page.addScriptTag({
    content: `${audioPlayersSource}\nwindow.__bindCardAudioPlayers = bindCardAudioPlayers;\n${cardContrastSource}\nwindow.__fixCardContrast = fixCardContrast;`,
  });

  const results: PlatformCardResult[] = [];

  for (const entry of manifest.cards) {
    const card = entry.postgres;
    const mediaMap: Record<string, string> = {};
    for (const fileName of card.referencedMedia) {
      mediaMap[fileName] = `${MEDIA_ORIGIN}${encodeURIComponent(fileName)}`;
    }

    const frontPreview = cardPreviewText(card.question || card.noteFields[0] || '', {
      occlusionLabel: 'Image occlusion',
    });
    const backPreview = cardPreviewText(card.answer || card.noteFields[1] || '', {
      occlusionLabel: 'Image occlusion',
    });
    const previewIssues: string[] = [];
    if (frontPreview.includes('&nbsp;') || backPreview.includes('&nbsp;')) {
      previewIssues.push('Preview leaked literal &nbsp;');
    }
    if (/\{\{c\d+::/i.test(frontPreview) || /\{\{c\d+::/i.test(backPreview)) {
      previewIssues.push('Preview leaked raw {{cN::...}}');
    }
    if (entry.expectations.expectIoEnhanced && /^[a-f0-9]{32}-(ao|oa)-\d+$/i.test(frontPreview)) {
      previewIssues.push('Preview exposed raw IO Enhanced ID');
    }

    const renderSide = async (side: 'front' | 'back', dark: boolean): Promise<SideCapture> => {
      const theme = dark ? 'dark' : 'light';
      const bodyHtml =
        side === 'front'
          ? frontHtml(card, mediaMap, { showAnswers: 'Show Answers', hideAnswers: 'Hide Answers' })
          : backHtml(card, mediaMap, { dark, showAnswers: 'Show Answers', hideAnswers: 'Hide Answers' });
      const docHtml = cardDocument(bodyHtml, { dark, viewer: true, modelCss: entry.model?.css || '' });

      const htmlRel = `html/${entry.id}-${side}-${theme}.html`;
      const shotRel = `shots/${entry.id}-${side}-${theme}.png`;
      writeFileSync(join(REPORT_DIR, htmlRel), docHtml, 'utf8');

      await page.evaluate(
        ({ html, isDark }) => {
          document.body.classList.toggle('dark', isDark);
          const frame = document.getElementById('card-frame') as HTMLIFrameElement;
          frame.srcdoc = html;
        },
        { html: docHtml, isDark: dark },
      );

      // Wait for iframe load + images settled
      const frameEl = page.locator('#card-frame');
      await expect
        .poll(
          async () => {
            const handle = await frameEl.elementHandle();
            const frame = await handle?.contentFrame();
            if (!frame) return false;
            return frame.evaluate(() => {
              if (document.readyState !== 'complete') return false;
              const imgs = [...document.querySelectorAll('img')];
              return imgs.every((img) => img.complete);
            });
          },
          { timeout: 10_000, intervals: [60, 120, 250] },
        )
        .toBe(true);

      // Bind production iOS-matching audio players from parent window (zero scripts in iframe)
      // and wait for audio metadata so long clips (> 5s) switch to the expanded capsule UI.
      await page.evaluate((isDark) => {
        const win = window as unknown as {
          __cleanupCardAudio?: () => void;
          __bindCardAudioPlayers?: (doc: Document, opts: { autoplay: boolean }) => () => void;
          __fixCardContrast?: (doc: Document, opts: { dark: boolean }) => number;
        };
        win.__cleanupCardAudio?.();
        const frame = document.getElementById('card-frame') as HTMLIFrameElement;
        if (frame?.contentDocument && win.__fixCardContrast) {
          win.__fixCardContrast(frame.contentDocument, { dark: isDark });
        }
        if (frame?.contentDocument && win.__bindCardAudioPlayers) {
          win.__cleanupCardAudio = win.__bindCardAudioPlayers(frame.contentDocument, { autoplay: false });
        }
      }, dark);

      await expect
        .poll(
          async () => {
            const handle = await frameEl.elementHandle();
            const frame = await handle?.contentFrame();
            if (!frame) return false;
            return frame.evaluate(() => {
              const audios = [...document.querySelectorAll('audio[src]')];
              return audios.every((a) => a.readyState >= 1 || a.error != null);
            });
          },
          { timeout: 6_000, intervals: [50, 100, 200] },
        )
        .toBe(true);
      await page.waitForTimeout(40);

      const handle = await frameEl.elementHandle();
      const frame = await handle?.contentFrame();
      if (!frame) throw new Error(`Missing iframe for ${entry.id}`);

      const metrics = await frame.evaluate(() => {
        const text = document.body.innerText || '';
        const imgs = [...document.querySelectorAll('img')].map((img) => ({
          src: img.getAttribute('src') || '',
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        }));
        const ioBase = document.querySelector('.io-enhanced-base img');
        const ioMask = document.querySelector('.io-enhanced-mask img');
        const ioBaseRect = ioBase ? ioBase.getBoundingClientRect().toJSON() : null;
        const ioMaskRect = ioMask ? ioMask.getBoundingClientRect().toJSON() : null;
        const ioMaskBg = ioMask ? getComputedStyle(ioMask).backgroundColor : null;
        const nativeMasks = document.querySelectorAll('.io-mask').length;
        const audios = document.querySelectorAll('audio').length;
        const hasScript = document.querySelectorAll('script').length > 0;
        const xssTriggered = Boolean((window as unknown as { __xss?: unknown }).__xss);
        return {
          text,
          imgs,
          ioBaseRect,
          ioMaskRect,
          ioMaskBg,
          nativeMasks,
          audios,
          hasScript,
          xssTriggered,
        };
      });

      const issues: string[] = [];
      if (metrics.xssTriggered) issues.push('XSS script executed inside iframe!');
      if (metrics.hasScript) issues.push('Unsanitized <script> tag in DOM');
      if (
        (side === 'front' && entry.expectations.forbidRawClozeOnFront) ||
        (side === 'back' && entry.expectations.forbidRawClozeOnBack)
      ) {
        if (/\{\{c\d+::/i.test(metrics.text)) issues.push('Raw {{cN::...}} leaked in rendered text');
      }
      if (entry.expectations.forbidRawMustache) {
        for (const m of metrics.text.matchAll(/\{\{([^{}]+)\}\}/g)) {
          if (!/^c\d+::/i.test(m[1])) issues.push(`Raw Mustache tag leaked: ${m[0]}`);
        }
      }
      if (metrics.text.includes('&nbsp;')) issues.push('Literal &nbsp; visible in rendered text');

      let brokenLocal = 0;
      for (const img of metrics.imgs) {
        if (/^https?:\/\/(?!corpus-media\.mopiq\.test)/i.test(img.src)) continue; // external URL blocked offline
        if (!img.src.startsWith(MEDIA_ORIGIN)) {
          brokenLocal += 1;
          issues.push(`Un-rewritten local img src: ${img.src.slice(0, 60)}`);
        } else if (img.naturalWidth === 0) {
          brokenLocal += 1;
          issues.push(`Image failed to load (naturalWidth=0): ${img.src.slice(MEDIA_ORIGIN.length)}`);
        }
      }
      const expectedImgCount =
        side === 'front' ? entry.expectations.expectImagesOnFront : entry.expectations.expectImagesOnBack;
      if (expectedImgCount > 0 && metrics.imgs.length < expectedImgCount) {
        issues.push(`Expected >= ${expectedImgCount} image(s), rendered ${metrics.imgs.length}`);
      }
      if (entry.expectations.expectIoEnhanced) {
        if (!metrics.ioBaseRect || !metrics.ioMaskRect) {
          issues.push('IO Enhanced missing .io-enhanced-base or .io-enhanced-mask');
        } else {
          if (Math.abs(metrics.ioBaseRect.top - metrics.ioMaskRect.top) > 4) {
            issues.push(`IO Enhanced mask misaligned vertically (base=${metrics.ioBaseRect.top}, mask=${metrics.ioMaskRect.top})`);
          }
          if (metrics.ioMaskBg && metrics.ioMaskBg !== 'rgba(0, 0, 0, 0)') {
            issues.push(`IO Enhanced mask background not transparent (${metrics.ioMaskBg})`);
          }
        }
      }
      if (entry.expectations.expectNativeIo && side === 'front' && metrics.nativeMasks === 0) {
        issues.push('Native IO front missing .io-mask overlays');
      }
      if (entry.expectations.expectAudio && metrics.audios === 0) {
        issues.push('Expected <audio> element for [sound:...]');
      }

      await page.locator('#paper').screenshot({ path: join(REPORT_DIR, shotRel) });

      return {
        screenshot: shotRel,
        html: htmlRel,
        issues,
        imgCount: metrics.imgs.length,
        brokenImgs: brokenLocal,
      };
    };

    const frontLight = await renderSide('front', false);
    const backLight = await renderSide('back', false);
    const frontDark = await renderSide('front', true);
    const backDark = await renderSide('back', true);

    results.push({
      cardId: entry.id,
      frontPreview,
      backPreview,
      previewIssues,
      frontLight,
      backLight,
      frontDark,
      backDark,
    });
  }

  const out = {
    platform: 'web',
    engine: 'Chromium sandboxed iframe (src/study/cardHtml.js)',
    generatedAt: new Date().toISOString(),
    cardCount: results.length,
    results,
  };
  writeFileSync(join(REPORT_DIR, 'results.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');

  const totalIssues = results.reduce(
    (sum, r) =>
      sum +
      r.previewIssues.length +
      r.frontLight.issues.length +
      r.backLight.issues.length +
      r.frontDark.issues.length +
      r.backDark.issues.length,
    0,
  );
  console.log(`Web rendering corpus complete: ${results.length} cards, ${totalIssues} flagged issues.`);
  if (process.env.ANKI_RENDERING_STRICT === '1') {
    expect(totalIssues, 'Strict mode: zero rendering issues allowed').toBe(0);
  }
});
