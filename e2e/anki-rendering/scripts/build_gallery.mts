import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CORPUS_ROOT = join(__dirname, "..");
const REPORT_ROOT = join(CORPUS_ROOT, "report");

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

type PlatformReport = {
  platform: "ios" | "android" | "web";
  engine: string;
  generatedAt: string;
  cardCount: number;
  results: PlatformCardResult[];
};

type CorpusCard = {
  id: string;
  category: string;
  title: string;
  source: "real" | "synthetic";
  sourceDeck: string;
  sourceCardId?: string;
  sourceModelId: string;
  ankiVersion: string;
  features: string[];
  replaceWithRealWhenAvailable: boolean;
  syntheticReason?: string;
};

type CorpusManifest = {
  schemaVersion: number;
  generatedAt: string;
  sourceDecks: string[];
  counts: { total: number; real: number; synthetic: number };
  cards: CorpusCard[];
};

function readPlatformReport(platform: "ios" | "android" | "web"): PlatformReport | null {
  const path = join(REPORT_ROOT, platform, "results.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as PlatformReport;
}

function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

function main() {
  mkdirSync(REPORT_ROOT, { recursive: true });
  const manifest = JSON.parse(readFileSync(join(CORPUS_ROOT, "corpus.json"), "utf8")) as CorpusManifest;

  const platforms: Array<"ios" | "android" | "web"> = ["ios", "android", "web"];
  const reports: Record<string, PlatformReport | null> = {
    ios: readPlatformReport("ios"),
    android: readPlatformReport("android"),
    web: readPlatformReport("web"),
  };

  const summary = platforms.map((p) => {
    const rep = reports[p];
    if (!rep) return { platform: p, present: false, cards: 0, issueCards: 0, totalIssues: 0, engine: "Not run yet" };
    let issueCards = 0;
    let totalIssues = 0;
    for (const r of rep.results) {
      const n =
        r.previewIssues.length +
        r.frontLight.issues.length +
        r.backLight.issues.length +
        r.frontDark.issues.length +
        r.backDark.issues.length;
      if (n > 0) issueCards += 1;
      totalIssues += n;
    }
    return {
      platform: p,
      present: true,
      cards: rep.cardCount,
      issueCards,
      totalIssues,
      engine: rep.engine,
      generatedAt: rep.generatedAt,
    };
  });

  const byPlatformCard: Record<string, Record<string, PlatformCardResult>> = {
    ios: {},
    android: {},
    web: {},
  };
  for (const p of platforms) {
    for (const r of reports[p]?.results ?? []) {
      byPlatformCard[p][r.cardId] = r;
    }
  }

  const payload = {
    manifest,
    summary,
    resultsByPlatform: byPlatformCard,
  };

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mopiq Cross-Platform Anki Rendering Gallery (iOS · Android · Web)</title>
<style>
  :root {
    --bg: #f1f5f9;
    --surface: #ffffff;
    --border: #cbd5e1;
    --text: #0f172a;
    --muted: #475569;
    --chip-bg: #e2e8f0;
    --accent: #0284c7;
    --real-bg: #dcfce7;
    --real-fg: #166534;
    --synth-bg: #fef3c7;
    --synth-fg: #92400e;
    --err-bg: #fee2e2;
    --err-fg: #991b1b;
    --ok-bg: #e0f2fe;
    --ok-fg: #075985;
  }
  body.gallery-dark {
    --bg: #020617;
    --surface: #0f172a;
    --border: #334155;
    --text: #f1f5f9;
    --muted: #94a3b8;
    --chip-bg: #1e293b;
    --real-bg: #14532d;
    --real-fg: #bbf7d0;
    --synth-bg: #78350f;
    --synth-fg: #fde68a;
    --err-bg: #7f1d1d;
    --err-fg: #fecaca;
    --ok-bg: #0c4a6e;
    --ok-fg: #bae6fd;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.4;
  }
  header.topbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 12px 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    box-shadow: 0 2px 12px rgba(15, 23, 42, 0.08);
  }
  .brand { font-weight: 700; font-size: 16px; margin-right: 8px; }
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  button.ctrl {
    border: 1px solid var(--border);
    background: var(--chip-bg);
    color: var(--text);
    padding: 7px 13px;
    border-radius: 999px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
  }
  button.ctrl.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }
  button.ctrl.active {
    background: var(--text);
    color: var(--surface);
    border-color: var(--text);
  }
  select.ctrl {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 13px;
  }
  .stats-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px 20px 6px;
  }
  .stat-pill {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 13px;
  }
  .stat-pill strong { font-size: 15px; display: block; }
  main { padding: 12px 20px 64px; max-width: 1440px; margin: 0 auto; }
  .card-block {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    margin-bottom: 20px;
    overflow: hidden;
  }
  .card-head {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .card-title-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .card-title { font-weight: 700; font-size: 15px; }
  .badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .badge.real { background: var(--real-bg); color: var(--real-fg); }
  .badge.synthetic { background: var(--synth-bg); color: var(--synth-fg); }
  .badge.cat { background: var(--chip-bg); color: var(--muted); }
  .badge.ver { background: var(--ok-bg); color: var(--ok-fg); }
  .badge.err { background: var(--err-bg); color: var(--err-fg); }
  .synth-note {
    padding: 6px 16px;
    font-size: 12px;
    background: var(--synth-bg);
    color: var(--synth-fg);
    border-bottom: 1px solid var(--border);
  }
  .feature-row {
    padding: 6px 16px;
    font-size: 11px;
    color: var(--muted);
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .feature-tag {
    background: var(--chip-bg);
    padding: 1px 7px;
    border-radius: 6px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .grid3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    padding: 14px 16px 16px;
  }
  @media (max-width: 1100px) {
    .grid3 { grid-template-columns: 1fr; }
  }
  .col {
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }
  .col-head {
    padding: 8px 12px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .preview-box {
    padding: 6px 10px;
    font-size: 11px;
    color: var(--muted);
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .shot-wrap {
    position: relative;
    cursor: pointer;
    background: #fff;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 420px;
  }
  body.gallery-dark .shot-wrap { background: #020617; }
  .shot-wrap img {
    width: 100%;
    height: auto;
    display: block;
    max-width: 390px;
  }
  .shot-wrap iframe {
    width: 390px;
    max-width: 100%;
    height: 500px;
    border: 0;
    background: transparent;
  }
  .side-pill {
    position: absolute;
    top: 8px;
    right: 8px;
    background: rgba(15, 23, 42, 0.72);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 999px;
    pointer-events: none;
  }
  .issues-list {
    margin: 0;
    padding: 8px 12px 8px 26px;
    background: var(--err-bg);
    color: var(--err-fg);
    font-size: 12px;
    border-top: 1px solid var(--border);
  }
  .missing-platform {
    padding: 40px 16px;
    text-align: center;
    color: var(--muted);
    font-size: 13px;
  }
</style>
</head>
<body>
<header class="topbar">
  <span class="brand">Mopiq Anki Rendering Parity</span>
  <div class="controls">
    <button id="toggleSideBtn" class="ctrl primary" type="button">Showing: ALL QUESTIONS (Tap to reveal all answers)</button>
    <button id="toggleThemeBtn" class="ctrl" type="button">Theme: Light</button>
    <button id="toggleModeBtn" class="ctrl" type="button">View: Real Device Screenshots</button>
    <button class="ctrl active" data-filter="all" type="button">All</button>
    <button class="ctrl" data-filter="real" type="button">Real (Captain Hook)</button>
    <button class="ctrl" data-filter="synthetic" type="button">Synthetic (Replace Later)</button>
    <button class="ctrl" data-filter="issues" type="button">Issues Only</button>
    <select id="categorySelect" class="ctrl"><option value="all">All Categories</option></select>
  </div>
</header>
<section id="statsBar" class="stats-bar"></section>
<main id="gallery"></main>

<script>
const DATA = ${escapeJsonForScript(payload)};
let globalSide = 'front';
let globalTheme = 'light';
let viewMode = 'screenshot';
let sourceFilter = 'all';
let categoryFilter = 'all';
const perCardSide = {};

const categories = [...new Set(DATA.manifest.cards.map(c => c.category))];
const catSelect = document.getElementById('categorySelect');
for (const cat of categories) {
  const opt = document.createElement('option');
  opt.value = cat;
  opt.textContent = cat;
  catSelect.appendChild(opt);
}

function cardHasAnyIssue(cardId) {
  for (const p of ['ios', 'android', 'web']) {
    const r = DATA.resultsByPlatform[p][cardId];
    if (!r) continue;
    const total = r.previewIssues.length + r.frontLight.issues.length + r.backLight.issues.length + r.frontDark.issues.length + r.backDark.issues.length;
    if (total > 0) return true;
  }
  return false;
}

function renderStats() {
  const bar = document.getElementById('statsBar');
  const corpusPill = \`<div class="stat-pill"><strong>\${DATA.manifest.counts.total} Cards</strong>\${DATA.manifest.counts.real} real (Captain Hook) · \${DATA.manifest.counts.synthetic} synthetic</div>\`;
  const platPills = DATA.summary.map(s => {
    const status = !s.present
      ? 'Not captured yet'
      : \`\${s.cards} cards · \${s.issueCards} with findings (\${s.totalIssues} total)\`;
    return \`<div class="stat-pill"><strong>\${s.platform.toUpperCase()}</strong>\${status}<div style="font-size:11px;color:var(--muted)">\${s.engine}</div></div>\`;
  }).join('');
  bar.innerHTML = corpusPill + platPills;
}

function sideKey(side, theme) {
  return (side === 'front' ? 'front' : 'back') + (theme === 'dark' ? 'Dark' : 'Light');
}

function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderGallery() {
  document.body.classList.toggle('gallery-dark', globalTheme === 'dark');
  document.getElementById('toggleSideBtn').textContent =
    globalSide === 'front'
      ? 'Showing: ALL QUESTIONS (Tap to reveal all answers)'
      : 'Showing: ALL ANSWERS (Tap to show all questions)';
  document.getElementById('toggleThemeBtn').textContent = 'Theme: ' + (globalTheme === 'dark' ? 'Dark' : 'Light');
  document.getElementById('toggleModeBtn').textContent = 'View: ' + (viewMode === 'screenshot' ? 'Real Device Screenshots' : 'Live HTML Frames');

  const container = document.getElementById('gallery');
  const visible = DATA.manifest.cards.filter(c => {
    if (sourceFilter === 'real' && c.source !== 'real') return false;
    if (sourceFilter === 'synthetic' && c.source !== 'synthetic') return false;
    if (sourceFilter === 'issues' && !cardHasAnyIssue(c.id)) return false;
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
    return true;
  });

  if (!visible.length) {
    container.innerHTML = '<p style="padding:32px;color:var(--muted)">No cards match the current filter.</p>';
    return;
  }

  container.innerHTML = visible.map(card => {
    const side = perCardSide[card.id] || globalSide;
    const key = sideKey(side, globalTheme);
    const sourceBadge = card.source === 'synthetic'
      ? '<span class="badge synthetic">SYNTHETIC · REPLACE LATER</span>'
      : \`<span class="badge real">REAL · \${esc(card.sourceDeck)}</span>\`;

    const cols = ['ios', 'android', 'web'].map(p => {
      const r = DATA.resultsByPlatform[p][card.id];
      if (!r) {
        return \`<div class="col"><div class="col-head"><span>\${p.toUpperCase()}</span></div><div class="missing-platform">No report captured yet for \${p.toUpperCase()}.</div></div>\`;
      }
      const cap = r[key];
      const allIssues = [...r.previewIssues, ...(cap?.issues || [])];
      const badge = allIssues.length
        ? \`<span class="badge err">\${allIssues.length} issue\${allIssues.length === 1 ? '' : 's'}</span>\`
        : '<span class="badge real">OK</span>';
      const preview = side === 'front' ? r.frontPreview : r.backPreview;
      const mediaHtml = viewMode === 'screenshot'
        ? \`<img loading="lazy" src="\${p}/\${cap.screenshot}" alt="\${esc(card.title)} (\${p} \${side} \${globalTheme})">\`
        : \`<iframe loading="lazy" sandbox="allow-same-origin" src="\${p}/\${cap.html}"></iframe>\`;
      const issuesHtml = allIssues.length
        ? \`<ul class="issues-list">\${allIssues.map(i => \`<li>\${esc(i)}</li>\`).join('')}</ul>\`
        : '';
      return \`<div class="col">
        <div class="col-head"><span>\${p.toUpperCase()}</span>\${badge}</div>
        <div class="preview-box" title="\${esc(preview)}">Preview: \${esc(preview || '(empty)')}</div>
        <div class="shot-wrap" data-flip-card="\${card.id}" title="Click to flip this card">
          \${mediaHtml}
          <span class="side-pill">\${side === 'front' ? 'Q' : 'A'} · \${globalTheme}</span>
        </div>
        \${issuesHtml}
      </div>\`;
    }).join('');

    const synthNote = card.source === 'synthetic' && card.syntheticReason
      ? \`<div class="synth-note"><strong>Synthetic placeholder:</strong> \${esc(card.syntheticReason)}</div>\`
      : '';

    return \`<article class="card-block" id="card-\${card.id}">
      <div class="card-head">
        <div class="card-title-wrap">
          \${sourceBadge}
          <span class="badge cat">\${esc(card.category)}</span>
          <span class="badge ver">Anki \${esc(card.ankiVersion)}</span>
          <span class="card-title">\${esc(card.title)}</span>
        </div>
        <button class="ctrl" type="button" data-flip-card="\${card.id}">Flip (\${side === 'front' ? 'Show Answer' : 'Show Question'})</button>
      </div>
      \${synthNote}
      <div class="feature-row">\${card.features.map(f => \`<span class="feature-tag">\${esc(f)}</span>\`).join('')}</div>
      <div class="grid3">\${cols}</div>
    </article>\`;
  }).join('');
}

document.getElementById('toggleSideBtn').addEventListener('click', () => {
  globalSide = globalSide === 'front' ? 'back' : 'front';
  for (const k of Object.keys(perCardSide)) delete perCardSide[k];
  renderGallery();
});
document.getElementById('toggleThemeBtn').addEventListener('click', () => {
  globalTheme = globalTheme === 'light' ? 'dark' : 'light';
  renderGallery();
});
document.getElementById('toggleModeBtn').addEventListener('click', () => {
  viewMode = viewMode === 'screenshot' ? 'html' : 'screenshot';
  renderGallery();
});
document.querySelectorAll('button[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    sourceFilter = btn.dataset.filter;
    document.querySelectorAll('button[data-filter]').forEach(b => b.classList.toggle('active', b === btn));
    renderGallery();
  });
});
catSelect.addEventListener('change', () => {
  categoryFilter = catSelect.value;
  renderGallery();
});
document.getElementById('gallery').addEventListener('click', (e) => {
  const target = e.target.closest('[data-flip-card]');
  if (!target) return;
  const id = target.getAttribute('data-flip-card');
  const cur = perCardSide[id] || globalSide;
  perCardSide[id] = cur === 'front' ? 'back' : 'front';
  renderGallery();
});

renderStats();
renderGallery();
</script>
</body>
</html>
`;

  writeFileSync(join(REPORT_ROOT, "index.html"), html, "utf8");
  console.log("Built cross-platform visual gallery:", join(REPORT_ROOT, "index.html"));
  for (const s of summary) {
    console.log(`  ${s.platform.toUpperCase()}: ${s.present ? `${s.cards} cards, ${s.issueCards} with findings (${s.totalIssues} total)` : "not run yet"}`);
  }
}

main();
