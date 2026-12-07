import { personalFlagChipColors } from './personalFlags.js';
import { darkCardColors } from './cardColors.js';
import {
  containsClozeMarkup,
  WEB_CLOZE_NOTE_MODEL_ID,
  WEB_OCCLUSION_NOTE_MODEL_ID,
  WEB_QA_NOTE_MODEL_ID,
} from './sanitizeCardHtml.js';
import { cardHasImageOcclusion, renderOcclusionStudyHtml } from './imageOcclusion.js';

const STANDARD_MOPIQ_MODEL_IDS = new Set([
  '',
  '0',
  WEB_QA_NOTE_MODEL_ID,
  WEB_CLOZE_NOTE_MODEL_ID,
  WEB_OCCLUSION_NOTE_MODEL_ID,
]);

export const CARD_THEME = {
  light: {
    background: 'transparent',
    text: '#1E293D',
    heading: '#1E293D',
    hr: '#CBD5E1',
    codeBg: '#f1f1f1',
    codeText: 'black',
    inputBg: '#ffffff',
    inputText: '#1E293D',
    inputBorder: '#CBD5E1',
    link: '#0A7AFF',
    clozeBg: '#cffafe',
    clozeBorder: '#67e8f9',
    clozeText: '#164e63',
  },
  dark: {
    background: '#020617',
    text: '#cbd5e1',
    heading: '#f1f5f9',
    hr: '#334155',
    codeBg: '#475569',
    codeText: 'white',
    inputBg: '#334155',
    inputText: '#f1f5f9',
    inputBorder: '#64748b',
    link: '#F0F8FF',
    clozeBg: '#0e7490',
    clozeBorder: '#22d3ee',
    clozeText: '#ecfeff',
  },
};

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeDecodeUriComponent(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function decodeHtmlEntities(value) {
  return String(value || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (full, code) => {
      const n = Number.parseInt(code, 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : full;
    })
    .replace(/&#x([0-9a-f]+);/gi, (full, hex) => {
      const n = Number.parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : full;
    });
}

function resolveMediaUrl(rawSrc, mediaMap) {
  const map = mediaMap || {};
  const trimmed = String(rawSrc || '').trim();
  if (!trimmed) return '';
  if (map[trimmed]) return map[trimmed];
  const entityDecoded = decodeHtmlEntities(trimmed);
  if (map[entityDecoded]) return map[entityDecoded];
  const tail = trimmed.split('/').pop() || trimmed;
  const decodedTail = safeDecodeUriComponent(tail);
  const entityTail = decodeHtmlEntities(tail);
  const decodedEntityTail = safeDecodeUriComponent(entityTail);
  return map[decodedTail] || map[tail] || map[decodedEntityTail] || map[entityTail] || '';
}

function rewriteMedia(html, mediaMap, { mediaPending = false } = {}) {
  if (!html) return '';
  let next = html.replace(/\[sound:([^\]]+)\]/gi, (_, file) => {
    const url = resolveMediaUrl(file, mediaMap);
    return url ? `<audio controls src="${url}"></audio>` : '';
  });
  next = next.replace(/<img\b([^>]*?)>/gi, (tag, attrs) => {
    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!srcMatch) return tag;
    const rawSrc = (srcMatch[1] ?? srcMatch[2] ?? '').trim();
    if (!rawSrc || /^https?:|^data:|^blob:/i.test(rawSrc)) return tag;
    const url = resolveMediaUrl(rawSrc, mediaMap);
    if (url) {
      return tag.replace(/\bsrc\s*=\s*(?:"[^"]+"|'[^']+')/i, `src="${url}"`);
    }
    if (mediaPending) {
      return '<span class="mopiq-media-loading" aria-label="Loading image"></span>';
    }
    return tag;
  });
  next = next.replace(/(\bsrc\s*=\s*)(?:"([^"]+)"|'([^']+)')/gi, (full, pre, dqSrc, sqSrc) => {
    const quote = dqSrc !== undefined ? '"' : "'";
    const src = String(dqSrc ?? sqSrc ?? '').trim();
    if (!src || /^https?:|^data:|^blob:/i.test(src)) return full;
    const url = resolveMediaUrl(src, mediaMap);
    return url ? `${pre}${quote}${url}${quote}` : full;
  });
  return next;
}

export function stripHtml(value) {
  return decodeHtmlEntities(
    String(value || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\[sound:[^\]]+\]/gi, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function unwrapClozeTokens(html) {
  return replaceBalancedClozeTokens(html, ({ text }) => unwrapClozeTokens(text));
}

export function cardPreviewText(html, { occlusionLabel = 'Image occlusion' } = {}) {
  const raw = String(html || '');
  if (/image-occlusion:/i.test(raw)) return occlusionLabel;
  const withoutCloze = unwrapClozeTokens(raw);
  const plain = stripHtml(withoutCloze);
  if (!plain && raw.includes('io-enhanced-frame')) return occlusionLabel;
  return plain;
}

export function usesPrerenderedAnkiHtml(card) {
  const modelId = String(card?.noteModelId || '').trim();
  if (STANDARD_MOPIQ_MODEL_IDS.has(modelId)) return false;
  if (cardHasImageOcclusion(card)) return false;
  return Boolean(String(card?.question || '').trim() || String(card?.answer || '').trim());
}

export function cardPlainText(card, index) {
  if (usesPrerenderedAnkiHtml(card)) {
    const rendered = index === 0 ? card?.question : card?.answer;
    if (rendered) return stripHtml(rendered);
  }
  const fields = card?.noteFields || [];
  const raw = fields[index];
  if (raw == null || raw === '') {
    return stripHtml(index === 0 ? card?.question : card?.answer);
  }
  return stripHtml(raw);
}

export function fieldHtml(card, index, mediaMap, options = {}) {
  if (usesPrerenderedAnkiHtml(card)) {
    const rendered = index === 0 ? card?.question : card?.answer;
    if (rendered) return rewriteMedia(rendered, mediaMap, options);
  }
  const fields = card.noteFields || [];
  const raw = fields[index];
  if (raw == null || raw === '') {
    const fallback = index === 0 ? card.question : card.answer;
    if (!fallback) return '';
    return rewriteMedia(fallback, mediaMap, options);
  }
  return rewriteMedia(raw, mediaMap, options);
}

function splitClozeInner(inner) {
  const str = String(inner || '');
  let depth = 0;
  let split = -1;
  for (let i = 0; i < str.length; i += 1) {
    if (str.startsWith('{{', i)) {
      depth += 1;
      i += 1;
    } else if (str.startsWith('}}', i)) {
      depth = Math.max(0, depth - 1);
      i += 1;
    } else if (depth === 0 && str.startsWith('::', i)) {
      split = i;
      i += 1;
    }
  }
  if (split === -1) return { text: str, hint: '' };
  const candidateHint = str.slice(split + 2);
  if (/[<>]/.test(candidateHint)) return { text: str, hint: '' };
  return { text: str.slice(0, split), hint: candidateHint };
}

function replaceBalancedClozeTokens(html, transform) {
  const src = String(html || '');
  if (!/\{\{c\d+::/i.test(src)) return src;
  const startRe = /\{\{c(\d+)::/gi;
  let out = '';
  let cursor = 0;
  while (cursor < src.length) {
    startRe.lastIndex = cursor;
    const match = startRe.exec(src);
    if (!match) {
      out += src.slice(cursor);
      break;
    }
    const start = match.index;
    const bodyStart = start + match[0].length;
    out += src.slice(cursor, start);

    let depth = 1;
    let pos = bodyStart;
    while (pos < src.length && depth > 0) {
      if (src.startsWith('{{', pos)) {
        depth += 1;
        pos += 2;
      } else if (src.startsWith('}}', pos)) {
        depth -= 1;
        if (depth === 0) break;
        pos += 2;
      } else {
        pos += 1;
      }
    }

    if (depth !== 0) {
      out += src.slice(start, bodyStart);
      cursor = bodyStart;
      continue;
    }

    const rawInner = src.slice(bodyStart, pos);
    const { text, hint } = splitClozeInner(rawInner);
    out += transform({ num: Number.parseInt(match[1], 10), text, hint });
    cursor = pos + 2;
  }
  return out;
}

export function renderClozeHtml(html, { reveal = false } = {}) {
  const raw = String(html || '');
  if (!/\{\{c\d+::/i.test(raw)) return raw;
  return replaceBalancedClozeTokens(raw, ({ text, hint }) => {
    if (reveal) return `<span class="cloze">${renderClozeHtml(text, { reveal: true })}</span>`;
    const label = String(hint || '').trim() || '...';
    return `<span class="cloze">[${escapeHtml(stripHtml(label) || '...')}]</span>`;
  });
}

export function cardHasCloze(card) {
  const fields = card?.noteFields || [];
  if (String(card?.noteModelId || '') === WEB_CLOZE_NOTE_MODEL_ID) return true;
  return containsClozeMarkup(fields[0] || '') || containsClozeMarkup(card?.question || '');
}

function occlusionStudyHtml(card, mediaMap, options) {
  const fields = card?.noteFields || [];
  const occlusionField = fields[0] == null || fields[0] === ''
    ? (card?.question || '')
    : fields[0];
  return renderOcclusionStudyHtml({
    occlusionField,
    imageHtml: fieldHtml(card, 1, mediaMap),
    templateIndex: card?.templateIndex || 0,
    reveal: options.reveal,
    showAnswers: options.showAnswers,
    hideAnswers: options.hideAnswers,
  });
}

function cardHr(dark) {
  const hr = CARD_THEME[dark ? 'dark' : 'light'].hr;
  return `<hr style="border:none;border-top:1px solid ${hr};margin:18px 0;">`;
}

export function frontHtml(card, mediaMap, options = {}) {
  if (cardHasImageOcclusion(card)) return occlusionStudyHtml(card, mediaMap, { ...options, reveal: false });
  if (usesPrerenderedAnkiHtml(card)) {
    return renderClozeHtml(fieldHtml(card, 0, mediaMap, options), { reveal: false });
  }
  return renderClozeHtml(fieldHtml(card, 0, mediaMap, options), { reveal: false });
}

export function backHtml(card, mediaMap, { dark = false, ...options } = {}) {
  if (cardHasImageOcclusion(card)) return occlusionStudyHtml(card, mediaMap, { ...options, reveal: true });
  if (usesPrerenderedAnkiHtml(card)) {
    const rawBack = fieldHtml(card, 1, mediaMap, options);
    const rawFront = fieldHtml(card, 0, mediaMap, options);
    const front = renderClozeHtml(rawFront, { reveal: true });
    const back = renderClozeHtml(rawBack, { reveal: true });
    if (!back) return front;
    const bothCloze = containsClozeMarkup(rawFront) && containsClozeMarkup(rawBack);
    const frontPlain = stripHtml(front);
    const backPlain = stripHtml(back);
    const alreadyContainsFront =
      back.includes('io-enhanced-frame')
      || /<hr\b/i.test(back)
      || back.indexOf(front) !== -1
      || bothCloze
      || (Boolean(frontPlain) && backPlain.startsWith(frontPlain));
    if (front && !alreadyContainsFront) {
      return `${front}${cardHr(dark)}${back}`;
    }
    return back;
  }
  if (cardHasCloze(card)) {
    const revealed = renderClozeHtml(fieldHtml(card, 0, mediaMap, options), { reveal: true });
    const extra = fieldHtml(card, 1, mediaMap, options);
    if (!extra) return revealed;
    return `${revealed}${cardHr(dark)}${extra}`;
  }
  const back = fieldHtml(card, 1, mediaMap, options);
  const front = fieldHtml(card, 0, mediaMap, options);
  if (!back) return front;
  if (front && back.indexOf(front) === -1) {
    return `${front}${cardHr(dark)}${back}`;
  }
  return back;
}

// Tabler Icons (MIT), matching the filled flag used by iOS CardFlagTilesHTML.
const FLAG_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 5a1 1 0 0 1 .3 -.714a6 6 0 0 1 8.213 -.176l.351 .328a4 4 0 0 0 5.272 0l.249 -.227c.61 -.483 1.527 -.097 1.61 .676l.005 .113v9a1 1 0 0 1 -.3 .714a6 6 0 0 1 -8.213 .176l-.351 -.328a4 4 0 0 0 -5.136 -.114v6.552a1 1 0 0 1 -1.993 .117l-.007 -.117v-16z"/></svg>';

function cardFlagsHtml(flags, dark) {
  const chips = flags.filter(flag => !flag.deleted).map(flag => {
    const colors = personalFlagChipColors(flag, dark);
    const name = escapeHtml(flag.name);
    const mark = flag.emoji ? `<span class="mopiq-emoji" aria-hidden="true">${escapeHtml(flag.emoji)}</span>` : FLAG_ICON;
    return `<span class="mopiq-flag" title="${name}" style="color:${colors.foreground};background-color:${colors.background};border-color:${colors.border}">${mark}<span>${name}</span></span>`;
  }).join('');
  return chips ? `<div class="mopiq-flags">${chips}</div>` : '';
}

function cardCss(theme, { browse = false, viewer = false } = {}) {
  const t = CARD_THEME[theme];
  const darkOverrides = theme === 'dark'
    ? `
    html, body, .card {
      background-color: ${t.background};
      background: ${t.background};
    }
    .card {
      background-color: ${t.background} !important;
      background: ${t.background} !important;
    }
    h1, h2, h3, h4, h5, h6 { color: ${t.heading}; line-height: 1.2; }
    p, div, li, ol, ul { color: ${t.text}; }
    a { color: ${t.link}; }
    img { background-color: white; }
    `
    : '';
  return `
    html, body { margin: 0; padding: 0; background: ${t.background}; height: 100%; }
    body {
      font-family: ${browse ? '-apple-system, system-ui, "Helvetica Neue", sans-serif' : 'system-ui, -apple-system, "Helvetica Neue", sans-serif'};
      font-size: ${browse ? '14pt' : '22px'};
      line-height: ${browse ? '1.5' : '1.45'};
      color: ${t.text};
      padding: ${browse ? '0' : '8px 4px'};
      word-wrap: break-word;
      box-sizing: border-box;
    }
    .card {
      width: ${browse ? '90%' : '100%'};
      ${browse ? 'max-width: 90%; min-height: 100%; margin-left: auto; margin-right: auto; padding-top: 30px; padding-bottom: 30px;' : ''}
      box-sizing: border-box;
    }
    ${browse ? 'p { margin-block-start: 0; margin-block-end: 0; }' : ''}
    img, video { max-width: 100%; max-height: 100%; height: auto; object-fit: contain; }
    audio { width: 100%; margin: 8px 0; }
    hr {
      border: none;
      border-top: 1px solid ${t.hr};
      margin: 18px 0;
    }
    code {
      font-family: Consolas, "courier new", monospace;
      font-size: 22px;
      color: ${t.codeText};
      background-color: ${t.codeBg};
      padding: 6px;
    }
    input {
      font-family: Consolas, "courier new", monospace;
      font-size: 20px;
      padding: 10px;
      width: 90%;
      border-radius: 8px;
      background-color: ${t.inputBg};
      color: ${t.inputText};
      border: 1px solid ${t.inputBorder};
    }
    h1, h2, h3, h4, h5, h6 { line-height: 1.2; margin: 0; }
    .card-title { font-size: 2em; font-weight: 700; line-height: 1.2; }
    .card-subtitle { font-size: 1.5em; font-weight: 650; line-height: 1.2; }
    .cloze {
      border-radius: 5px;
      padding: 1px 4px;
      background-color: ${t.clozeBg};
      border-bottom: 2.5px solid ${t.clozeBorder};
      color: ${t.clozeText};
    }
    .io-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }
    .io-frame {
      position: relative;
      display: block;
      max-width: 100%;
      line-height: 0;
    }
    .io-frame img {
      display: block;
      max-width: 100%;
      max-height: 70vh;
      width: auto;
      height: auto;
      object-fit: contain;
    }
    .io-masks {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .io-mask {
      position: absolute;
      box-sizing: border-box;
    }
    .io-mask.target {
      background: #A7F3D0;
      border: 1px solid #34D399;
    }
    .io-mask.other {
      background: #FDE68A;
      border: 1px solid #FBBF24;
    }
    .io-check {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: 0;
      border: 0;
      opacity: 0;
    }
    .io-toggle {
      display: block;
      margin: 16px auto 0;
      line-height: 1.2;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid ${t.hr};
      color: ${t.text};
      font-size: 15px;
      cursor: pointer;
    }
    .io-check:checked ~ .io-toggle .io-hide { display: none; }
    .io-check:not(:checked) ~ .io-toggle .io-show { display: none; }
    .io-check:not(:checked) ~ .io-frame .io-masks { display: none; }
    .io-enhanced-frame {
      position: relative;
      display: inline-block;
      max-width: 100%;
      line-height: 0;
    }
    .io-enhanced-base img {
      display: block;
      max-width: 100%;
      max-height: 70vh;
      width: auto;
      height: auto;
      object-fit: contain;
    }
    .io-enhanced-mask {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .io-enhanced-mask img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: transparent !important;
    }
    .io-header, .io-footer, .io-extra, .io-enhanced-header, .io-enhanced-extra {
      margin: 10px 0;
      line-height: 1.45;
    }
    .mopiq-media-loading {
      display: inline-block;
      width: min(320px, 100%);
      height: 140px;
      border-radius: 12px;
      background: ${theme === 'dark' ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.18)'};
      vertical-align: middle;
    }
    .mopiq-flags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 0 0 18px;
      padding: 0;
      text-align: start;
    }
    .mopiq-flag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      box-sizing: border-box;
      margin: 0;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 8px 14px;
      font: 600 16px/1.2 -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .mopiq-flag svg { width: 18px; height: 18px; flex: none; }
    .mopiq-emoji { flex: none; font-size: 18px; line-height: 24px; height: 24px; }
    .mopiq-flag > span:not(.mopiq-emoji) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ${darkOverrides}
    ${viewer ? `
    html { height: 100%; }
    body {
      min-height: 100%;
      height: auto;
      display: flex;
      flex-direction: column;
      padding: 24px clamp(20px, 4vw, 40px);
    }
    .card {
      flex: 0 0 auto;
      width: 100%;
      max-width: 100%;
      min-height: 0 !important;
      margin-top: auto !important;
      margin-bottom: auto !important;
    }` : ''}
  `;
}

export function cardDocument(bodyHtml, { dark = false, browse = false, viewer = false, flags = [] } = {}) {
  const theme = dark ? 'dark' : 'light';
  const night = dark ? ' night_mode nightMode' : '';
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="${theme}">
  <style>${cardCss(theme, { browse, viewer })}</style>
</head>
<body class="${night.trim()}">
<div class="card${night}">
${cardFlagsHtml(flags, dark)}
${(dark ? darkCardColors(bodyHtml) : bodyHtml) || `<p>${escapeHtml('')}</p>`}
</div>
</body>
</html>`;
}
