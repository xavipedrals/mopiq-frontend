import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PUBLIC_ROUTE_MANIFEST } from '../src/seoPaths.js';
import {
  DEFAULT_GEO_LOCALE,
  GEO_LOCALES,
  buildLocalizedGeoPath,
} from '../src/seo/geoLocales.js';
import { SUPPORT_LOCALES, buildSupportPath } from '../src/seo/supportData.js';
import {
  APP_RATING,
  APP_STORE_URL,
  GOOGLE_PLAY_URL,
  PLAN_NAME,
  PRODUCT_NAME,
  SITE_URL,
  SUMMARY_SENTENCE,
} from '../src/seo/siteData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const CONCURRENCY = 6;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function buildSitemapXml() {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_ROUTE_MANIFEST.filter((r) => r.inSitemap !== false);
  const items = urls
    .map((r) => {
      const loc = `${SITE_URL}${r.path === '/' ? '/' : r.path}`;
      const lines = [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${r.changefreq || 'weekly'}</changefreq>`,
        `    <priority>${r.priority || '0.7'}</priority>`,
      ];
      if (r.hasHreflang && r.basePath) {
        if (r.hreflangGroup === 'support') {
          for (const alt of SUPPORT_LOCALES) {
            const altHref = `${SITE_URL}${buildSupportPath(alt.code)}`;
            lines.push(`    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${altHref}"/>`);
          }
          lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/support"/>`);
        } else {
          for (const alt of GEO_LOCALES) {
            const altHref = `${SITE_URL}${buildLocalizedGeoPath(r.basePath, alt.code)}`;
            lines.push(`    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${altHref}"/>`);
          }
          const defaultHref = `${SITE_URL}${buildLocalizedGeoPath(r.basePath, DEFAULT_GEO_LOCALE)}`;
          lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultHref}"/>`);
        }
      }
      lines.push('  </url>');
      return lines.join('\n');
    })
    .join('\n');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    items,
    '</urlset>',
    '',
  ].join('\n');
}

function buildLlmsTxt() {
  const localeSummary = GEO_LOCALES.map((l) => `${l.nativeName} (${l.prefix || '/'})`).join(', ');
  const supportLocaleSummary = SUPPORT_LOCALES.map((l) => `${l.nativeName} (${buildSupportPath(l.code)})`).join(', ');
  const lines = [
    `# ${PRODUCT_NAME}`,
    '',
    `> ${SUMMARY_SENTENCE}`,
    '',
    '## Key Facts',
    `- Platforms: iPhone, iPad, Mac, Android, and Web (${SITE_URL})`,
    `- App Store: ${APP_STORE_URL} (${APP_RATING.value}/5 across ${APP_RATING.count}+ US ratings)`,
    `- Google Play: ${GOOGLE_PLAY_URL}`,
    '- Free Plan: Forever free, no card required — create decks, sync across all 5 platforms, study with adaptive spaced repetition within the daily free allowance, try AI quizzes, upload PDFs, transcribe lecture audio, import Anki (.apkg) decks, and hold 1 streak freeze slot.',
    `- Paid Plan (${PLAN_NAME}): Unlimited daily flashcard reviews, unlimited AI quiz questions and explanations, AI-optimised review scheduling, ready-to-study premade decks in the Apple app, extended lecture audio transcription, larger Anki (.apkg) imports, and 2 streak freeze slots.`,
    '- Supported AI sources: PDF, PowerPoint/slides, Word docs, lecture audio, YouTube videos, photos/OCR, pasted notes, spreadsheets, and Anki (.apkg) files.',
    `- Localized Guide & Comparison Pages: Available in ${localeSummary} (linked via hreflang and top language selector).`,
    `- Localized Help Center (/support): Available in all 14 Mopiq web languages — ${supportLocaleSummary}.`,
    '',
    '## Public Pages (English Canonical; Localized Variants Under /es, /de, /fr, /pt, /ja)',
  ];

  for (const entry of PUBLIC_ROUTE_MANIFEST) {
    if (!entry.llmsSummary) continue;
    const url = `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`;
    lines.push(`- [${entry.breadcrumbName || entry.path}](${url}): ${entry.llmsSummary}`);
  }
  lines.push('');
  return lines.join('\n');
}

function startStaticServer(spaShellHtml) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
        if (reqPath === '/' || !path.extname(reqPath)) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(spaShellHtml);
          return;
        }
        const filePath = path.join(DIST_DIR, reqPath.replace(/^\/+/, ''));
        const stat = await fs.stat(filePath).catch(() => null);
        if (!stat || stat.isDirectory()) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(spaShellHtml);
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const body = await fs.readFile(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(body);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function renderSingleRoute(page, baseUrl, entry) {
  const routePath = entry.path;
  const targetUrl = `${baseUrl}${routePath}`;
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForFunction(
    (expectedPath) => {
      const app = document.getElementById('app');
      if (!app || !app.textContent || app.textContent.trim().length <= 40) return false;
      const geoEl = document.querySelector('[data-geo-ready]');
      if (geoEl && geoEl.getAttribute('data-geo-ready') !== 'true') return false;
      return window.__MOPIQ_SEO_READY__ === expectedPath;
    },
    routePath,
    { timeout: 20_000 },
  );
  await page.waitForTimeout(80);

  await page.evaluate(() => {
    document.querySelectorAll('.cookie-notice, [data-cookie-notice], noscript').forEach((el) => el.remove());
  });

  const html = await page.content();
  const expectedCanonical = `${SITE_URL}${routePath === '/' ? '/' : routePath}`;
  if (!html.includes(`href="${expectedCanonical}"`)) {
    throw new Error(`Prerender check failed for ${routePath}: missing canonical ${expectedCanonical}`);
  }
  if (entry.hasHreflang && !html.includes(`lang="${entry.locale}"`)) {
    throw new Error(`Prerender check failed for ${routePath}: missing <html lang="${entry.locale}">`);
  }
  if (entry.locale === 'he' && !html.includes('dir="rtl"')) {
    throw new Error(`Prerender check failed for ${routePath}: missing dir="rtl" for Hebrew`);
  }
  if (html.includes('cdn.paddle.com') || html.includes('Failed to load Paddle')) {
    throw new Error(`Prerender check failed for ${routePath}: unexpected Paddle script or load error in static HTML`);
  }

  const outFile =
    routePath === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, routePath.replace(/^\/+/, ''), 'index.html');
  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(outFile, html, 'utf8');
  return html.length;
}

async function prerender() {
  const startedAt = Date.now();
  const spaShellHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const { server, port } = await startStaticServer(spaShellHtml);
  const baseUrl = `http://127.0.0.1:${port}`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });

    await context.addInitScript(() => {
      window.__MOPIQ_PRERENDER__ = true;
    });

    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
        return route.continue();
      }
      return route.abort();
    });

    const queue = [...PUBLIC_ROUTE_MANIFEST];
    let completed = 0;

    async function worker() {
      const page = await context.newPage();
      page.on('pageerror', (err) => {
        console.warn('[prerender pageerror]', err.message);
      });
      try {
        while (queue.length > 0) {
          const entry = queue.shift();
          if (!entry) break;
          await renderSingleRoute(page, baseUrl, entry);
          completed += 1;
        }
      } finally {
        await page.close();
      }
    }

    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, PUBLIC_ROUTE_MANIFEST.length) }, () => worker()));

    // Also emit dist/404.html so Firebase Hosting serves real HTTP 404 responses for unknown paths.
    const notFoundPage = await context.newPage();
    try {
      await notFoundPage.goto(`${baseUrl}/__not_found__`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      await notFoundPage.waitForFunction(
        () => {
          const app = document.getElementById('app');
          return Boolean(app && app.textContent && app.textContent.trim().length > 20 && window.__MOPIQ_SEO_READY__ === '/__not_found__');
        },
        { timeout: 15_000 },
      );
      await notFoundPage.waitForTimeout(80);
      await notFoundPage.evaluate(() => {
        document.querySelectorAll('.cookie-notice, [data-cookie-notice], noscript').forEach((el) => el.remove());
      });
      const notFoundHtml = await notFoundPage.content();
      if (!notFoundHtml.includes('content="noindex,nofollow"')) {
        throw new Error('Prerender check failed for 404.html: missing noindex,nofollow');
      }
      await fs.writeFile(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');
    } finally {
      await notFoundPage.close();
    }

    const sitemapXml = buildSitemapXml();
    await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
    await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

    const llmsTxt = buildLlmsTxt();
    await fs.writeFile(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');
    await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf8');

    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`[prerender] Rendered ${completed} routes + sitemap.xml + llms.txt in ${elapsedSec}s.`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

prerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exitCode = 1;
});
