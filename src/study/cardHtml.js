import { personalFlagChipColors } from './personalFlags.js';
import { darkCardColors } from './cardColors.js';
import { renderMathHtml } from './cardMath.js';
import { cardAudioCss, replaceAudioTagsWithPlayers, replaceTtsTagsWithPlayers } from './cardAudioPlayers.js';
import { cardFontCssFamily } from './deckSettings.js';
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
    if (url) return `<audio controls src="${url}"></audio>`;
    return mediaPending ? '<audio data-audio-pending="1"></audio>' : '';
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

export function extractCardTtsClips(html) {
  const raw = String(html || '');
  if (!raw.includes('anki-tts')) return [];
  const clips = [];
  const tagRe = /<span\b([^>]*\bclass\s*=\s*(?:"[^"]*\banki-tts\b[^"]*"|'[^']*\banki-tts\b[^']*')[^>]*)>\s*<\/span>/gi;
  let match;
  while ((match = tagRe.exec(raw)) !== null) {
    const attrs = match[1] || '';
    const langMatch = attrs.match(/\bdata-tts-lang\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const textMatch = attrs.match(/\bdata-tts-text\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const text = decodeHtmlEntities(textMatch?.[1] ?? textMatch?.[2] ?? '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const language = decodeHtmlEntities(langMatch?.[1] ?? langMatch?.[2] ?? 'auto').trim() || 'auto';
    clips.push({
      id: `${clips.length}:${language}:${text}`,
      language,
      text,
    });
  }
  return clips;
}

export function extractCardTtsBackOnlyClips(backRenderedHtml, frontRenderedHtml) {
  const allBack = extractCardTtsClips(backRenderedHtml);
  if (allBack.length === 0) return [];
  const hrMatch = /<hr\b[^>]*>/i.exec(String(backRenderedHtml || ''));
  if (hrMatch) {
    const afterHr = String(backRenderedHtml || '').slice(hrMatch.index + hrMatch[0].length);
    return extractCardTtsClips(afterHr);
  }
  const frontCount = extractCardTtsClips(frontRenderedHtml).length;
  return frontCount > 0 && allBack.length > frontCount ? allBack.slice(frontCount) : allBack;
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
  let clozeDepth = 0;
  let braceDepth = 0;
  let split = -1;
  for (let i = 0; i < str.length; i += 1) {
    if (braceDepth === 0 && str.startsWith('{{', i)) {
      clozeDepth += 1;
      i += 1;
    } else if (braceDepth === 0 && clozeDepth > 0 && str.startsWith('}}', i)) {
      clozeDepth -= 1;
      i += 1;
    } else if (str[i] === '{') {
      braceDepth += 1;
    } else if (str[i] === '}' && braceDepth > 0) {
      braceDepth -= 1;
    } else if (clozeDepth === 0 && braceDepth === 0 && str.startsWith('::', i)) {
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

    let clozeDepth = 1;
    let braceDepth = 0;
    let pos = bodyStart;
    while (pos < src.length && clozeDepth > 0) {
      if (braceDepth === 0 && src.startsWith('{{', pos)) {
        clozeDepth += 1;
        pos += 2;
      } else if (braceDepth === 0 && src.startsWith('}}', pos)) {
        clozeDepth -= 1;
        if (clozeDepth === 0) break;
        pos += 2;
      } else if (src[pos] === '{') {
        braceDepth += 1;
        pos += 1;
      } else if (src[pos] === '}' && braceDepth > 0) {
        braceDepth -= 1;
        pos += 1;
      } else {
        pos += 1;
      }
    }

    if (clozeDepth !== 0) {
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
    if (reveal) {
      return `<span class="cloze cloze-revealed">${renderClozeHtml(text, { reveal: true })}</span>`;
    }
    const cleanHint = stripHtml(hint || '').trim();
    if (cleanHint) {
      return `<span class="cloze cloze-hidden cloze-hint">${escapeHtml(cleanHint)}</span>`;
    }
    return `<span class="cloze cloze-hidden"><span class="cloze-fill">${unwrapClozeTokens(text)}</span></span>`;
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
  const headerHtml = fields[2] ? rewriteMedia(String(fields[2]), mediaMap, options) : '';
  const backExtraHtml = fields[3] ? rewriteMedia(String(fields[3]), mediaMap, options) : '';
  return renderOcclusionStudyHtml({
    occlusionField,
    imageHtml: fieldHtml(card, 1, mediaMap, options),
    headerHtml,
    backExtraHtml,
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

const TYPE_CHECK_ICON = '<svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5L8.2 14.2L15.8 6.5"/></svg>';
const TYPE_WRONG_ICON = '<svg width="11" height="11" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>';

function isTextInputTag(tagHtml) {
  const typeMatch = String(tagHtml || '').match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if (!typeMatch) return true;
  const rawType = (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? '').trim().toLowerCase();
  return rawType === '' || rawType === 'text';
}

export function cardHasInlineTypeInput(card) {
  const raw = usesPrerenderedAnkiHtml(card)
    ? (card?.question || '')
    : (card?.noteFields?.[0] || card?.question || '');
  if (!/<input\b/i.test(raw)) return false;
  const matches = raw.match(/<input\b[^>]*>/gi) || [];
  return matches.some((tag) => isTextInputTag(tag));
}

function stripInlineTypeInputs(html) {
  return String(html || '').replace(/<input\b[^>]*>/gi, (tag) => (isTextInputTag(tag) ? '' : tag));
}

function upgradeInlineTypeInputs(html, { placeholder = 'Type your answer...', checkLabel = 'Show answer' } = {}) {
  const raw = String(html || '');
  if (!/<input\b/i.test(raw)) return raw;
  const safePlaceholder = escapeHtml(placeholder || 'Type your answer...');
  const safeCheckLabel = escapeHtml(checkLabel || 'Show answer');
  let replaced = false;
  return raw.replace(/<input\b[^>]*>/gi, (tag) => {
    if (!isTextInputTag(tag) || replaced) return tag;
    replaced = true;
    return `<div class="anki-type-wrap"><div class="anki-type-input-wrap">`
      + `<input type="text" class="anki-type-box anki-type-input" placeholder="${safePlaceholder}" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off">`
      + `<button type="button" class="anki-type-keycap" aria-label="${safeCheckLabel}">↵</button>`
      + `</div></div>`;
  });
}

function normalizeTypeAnswer(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function computeTypeAnswerDiff(typedRaw, expectedRaw) {
  const a = String(typedRaw || '').trim();
  const b = String(expectedRaw || '').trim();
  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0 || m * n > 250_000) {
    return {
      typedHtml: m > 0 ? `<span class="diff-wrong">${escapeHtml(a)}</span>` : '',
      expectedHtml: n > 0 ? `<span class="diff-missing">${escapeHtml(b)}</span>` : '',
    };
  }
  const aLower = a.toLowerCase();
  const bLower = b.toLowerCase();
  const stride = n + 1;
  const dp = new Int32Array((m + 1) * stride);
  for (let i = m - 1; i >= 0; i -= 1) {
    const row = i * stride;
    const nextRow = (i + 1) * stride;
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[row + j] = aLower[i] === bLower[j]
        ? dp[nextRow + j + 1] + 1
        : Math.max(dp[nextRow + j], dp[row + j + 1]);
    }
  }
  const typedParts = [];
  const expectedParts = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (aLower[i] === bLower[j]) {
      typedParts.push({ marked: false, ch: a[i++] });
      expectedParts.push({ marked: false, ch: b[j++] });
    } else if (dp[(i + 1) * stride + j] >= dp[i * stride + j + 1]) {
      typedParts.push({ marked: true, ch: a[i++] });
    } else {
      expectedParts.push({ marked: true, ch: b[j++] });
    }
  }
  while (i < m) typedParts.push({ marked: true, ch: a[i++] });
  while (j < n) expectedParts.push({ marked: true, ch: b[j++] });

  const renderRuns = (parts, cls) => {
    let out = '';
    let k = 0;
    while (k < parts.length) {
      const marked = parts[k].marked;
      let buf = '';
      while (k < parts.length && parts[k].marked === marked) buf += parts[k++].ch;
      out += marked ? `<span class="${cls}">${escapeHtml(buf)}</span>` : escapeHtml(buf);
    }
    return out;
  };
  return {
    typedHtml: renderRuns(typedParts, 'diff-wrong'),
    expectedHtml: renderRuns(expectedParts, 'diff-missing'),
  };
}

export function buildTypeAnswerResultHtml(typedAnswer, expectedAnswer) {
  const trimmedTyped = String(typedAnswer || '').trim();
  const trimmedExpected = String(expectedAnswer || '').trim();
  if (!trimmedTyped) {
    return `<div class="anki-type-result anki-type-memory"><div class="anki-type-memory-ans">${escapeHtml(trimmedExpected)}</div></div>`;
  }
  if (normalizeTypeAnswer(trimmedTyped) === normalizeTypeAnswer(trimmedExpected)) {
    return `<div class="anki-type-result anki-type-correct"><div class="anki-type-correct-pill">`
      + `<span class="anki-type-dot anki-type-dot-ok">${TYPE_CHECK_ICON}</span>`
      + `<span class="anki-type-pill-text">${escapeHtml(trimmedExpected)}</span>`
      + `</div></div>`;
  }
  const { typedHtml, expectedHtml } = computeTypeAnswerDiff(trimmedTyped, trimmedExpected);
  return `<div class="anki-type-result anki-type-incorrect"><div class="anki-type-pill-pair">`
    + `<div class="anki-type-typed-pill"><span class="anki-type-dot anki-type-dot-err">${TYPE_WRONG_ICON}</span>`
    + `<span class="anki-type-pill-text">${typedHtml}</span></div>`
    + `<div class="anki-type-connector"></div>`
    + `<div class="anki-type-expected-pill"><span class="anki-type-dot anki-type-dot-ok">${TYPE_CHECK_ICON}</span>`
    + `<span class="anki-type-pill-text">${expectedHtml}</span></div>`
    + `</div></div>`;
}

function extractTrailingAnswerMedia(html) {
  const raw = String(html || '');
  const parts = [];
  const mediaTags = raw.match(/<img\b[^>]*>|<audio\b[^>]*>[\s\S]*?<\/audio>|<span\b[^>]*\banki-tts\b[^>]*>\s*<\/span>/gi) || [];
  if (mediaTags.length > 0) {
    parts.push(`<div class="anki-type-extra">${mediaTags.join('')}</div>`);
  }
  return parts.join('');
}

function findAnswerDivider(backHtmlStr, frontHtmlStr) {
  const backStr = String(backHtmlStr || '');
  const answerIdMatch = /<hr\b[^>]*\bid\s*=\s*(?:"answer"|'answer'|answer)(?=[\s>/])[^>]*>/i.exec(backStr);
  if (answerIdMatch) return answerIdMatch;

  const frontStr = String(frontHtmlStr || '');
  const frontHrCount = (frontStr.match(/<hr\b[^>]*>/gi) || []).length;
  const frontPlain = normalizeTypeAnswer(stripHtml(stripInlineTypeInputs(frontStr)));
  const hrRe = /<hr\b[^>]*>/gi;
  let seen = 0;
  let match;
  while ((match = hrRe.exec(backStr)) !== null) {
    if (seen < frontHrCount) {
      seen += 1;
      continue;
    }
    const before = backStr.slice(0, match.index);
    const beforeHasInput = (before.match(/<input\b[^>]*>/gi) || []).some((tag) => isTextInputTag(tag));
    const beforePlain = normalizeTypeAnswer(stripHtml(stripInlineTypeInputs(before)));
    if (beforeHasInput || !frontPlain || beforePlain === frontPlain || beforePlain.startsWith(frontPlain)) {
      return match;
    }
    return null;
  }
  return null;
}

function resolveTypeAnswerExpectedText(card, answerSegment, frontHtmlStr) {
  const segmentPlain = stripHtml(answerSegment);
  const normSegment = normalizeTypeAnswer(segmentPlain);
  const normFront = normalizeTypeAnswer(stripHtml(frontHtmlStr));
  const fields = Array.isArray(card?.noteFields) ? card.noteFields : [];

  const field1Plain = stripHtml(fields[1] || '');
  const normField1 = normalizeTypeAnswer(field1Plain);
  if (
    field1Plain
    && normField1 !== normFront
    && (!normSegment || normSegment === normField1 || normSegment.startsWith(`${normField1} `))
  ) {
    return field1Plain;
  }

  for (let idx = 0; idx < fields.length; idx += 1) {
    if (idx === 1) continue;
    const candidate = stripHtml(fields[idx] || '');
    const normCandidate = normalizeTypeAnswer(candidate);
    if (!candidate || normCandidate === normFront) continue;
    if (normSegment === normCandidate || normSegment.startsWith(`${normCandidate} `)) {
      return candidate;
    }
  }

  if (field1Plain && normField1 !== normFront && normSegment.includes(normField1)) {
    return field1Plain;
  }

  return segmentPlain || (normField1 !== normFront ? field1Plain : '');
}

const RICH_NON_MEDIA_TAG_RE = /<(?:a|details|summary|table|ruby|math|ul|ol|blockquote|pre|code|hr)\b/i;

function buildTrailingTypeAnswerContent(answerSegment, expectedText) {
  const cleaned = stripInlineTypeInputs(answerSegment).trim();
  if (!cleaned) return '';
  const normExpected = normalizeTypeAnswer(expectedText);
  const normSegment = normalizeTypeAnswer(stripHtml(cleaned));
  if (normSegment === normExpected && !RICH_NON_MEDIA_TAG_RE.test(cleaned)) {
    return extractTrailingAnswerMedia(cleaned);
  }

  // Strip a redundant leading plain-text or simple block match of expectedText while preserving all extra HTML.
  let remainder = cleaned.replace(/^(?:\s|<br\s*\/?>)+/i, '');
  const blockMatch = remainder.match(/^<(div|p)\b[^>]*>([\s\S]*?)<\/\1>/i);
  if (blockMatch) {
    const inner = blockMatch[2] || '';
    const hasMedia = /<(?:img|audio)\b|\banki-tts\b/i.test(inner);
    if (!hasMedia && !RICH_NON_MEDIA_TAG_RE.test(inner) && normalizeTypeAnswer(stripHtml(inner)) === normExpected) {
      remainder = remainder.slice(blockMatch[0].length).replace(/^(?:\s|<br\s*\/?>)+/i, '');
    }
  } else {
    const firstTagIdx = remainder.indexOf('<');
    const leadingText = firstTagIdx === -1 ? remainder : remainder.slice(0, firstTagIdx);
    if (leadingText && normalizeTypeAnswer(decodeHtmlEntities(leadingText)) === normExpected) {
      remainder = (firstTagIdx === -1 ? '' : remainder.slice(firstTagIdx)).replace(/^(?:\s|<br\s*\/?>)+/i, '');
    }
  }

  remainder = remainder.trim();
  return remainder ? `<div class="anki-type-extra">${remainder}</div>` : '';
}

export function frontHtml(card, mediaMap, options = {}) {
  if (cardHasImageOcclusion(card)) return occlusionStudyHtml(card, mediaMap, { ...options, reveal: false });
  const raw = renderClozeHtml(fieldHtml(card, 0, mediaMap, options), { reveal: false });
  return upgradeInlineTypeInputs(raw, {
    placeholder: options.typeAnswerPlaceholder,
    checkLabel: options.typeAnswerCheckLabel,
  });
}

export function backHtml(card, mediaMap, { dark = false, typedAnswer = null, ...options } = {}) {
  if (cardHasImageOcclusion(card)) return occlusionStudyHtml(card, mediaMap, { ...options, reveal: true });
  if (usesPrerenderedAnkiHtml(card)) {
    const rawBack = fieldHtml(card, 1, mediaMap, options);
    const rawFront = fieldHtml(card, 0, mediaMap, options);
    const frontHasInput = cardHasInlineTypeInput(card);
    const front = renderClozeHtml(stripInlineTypeInputs(rawFront), { reveal: true });
    const back = renderClozeHtml(rawBack, { reveal: true });
    if (frontHasInput) {
      const hrMatch = findAnswerDivider(back, rawFront);
      const rawAnswerSegment = hrMatch ? back.slice(hrMatch.index + hrMatch[0].length) : back;
      const answerSegment = stripInlineTypeInputs(rawAnswerSegment);
      const expectedText = resolveTypeAnswerExpectedText(card, answerSegment, front);
      if (expectedText) {
        const resultBlock = buildTypeAnswerResultHtml(typedAnswer, expectedText);
        const extras = buildTrailingTypeAnswerContent(answerSegment, expectedText);
        const frontSection = hrMatch ? stripInlineTypeInputs(back.slice(0, hrMatch.index)) : front;
        return frontSection ? `${frontSection}${cardHr(dark)}${resultBlock}${extras}` : `${resultBlock}${extras}`;
      }
    }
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

export function sanitizeModelCss(rawCss) {
  let css = String(rawCss || '').slice(0, 65_536);
  if (!css.trim()) return '';
  // Strip comments first so dangerous tokens cannot be split across comments.
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  // Prevent breaking out of <style>.
  css = css.replace(/<\/?\s*style\b[^>]*>/gi, '').replace(/[<>]/g, '');
  // Block external imports and legacy script/binding hooks.
  css = css.replace(/@(?:import|charset|namespace)\b[^;{}]*;?/gi, '');
  css = css.replace(/\burl\s*\([^)]*\)/gi, 'none');
  css = css.replace(/\b(?:expression|-moz-binding|behavior)\s*(?:\([^)]*\)|:[^;{}]*)/gi, '');
  return css.trim();
}

export function supportsTemplateDarkMode(css) {
  const lower = String(css || '').toLowerCase();
  return lower.includes('.night_mode')
    || lower.includes('.nightmode')
    || lower.includes('prefers-color-scheme');
}

function cardCss(theme, { browse = false, viewer = false, respectingTemplateTheme = false } = {}) {
  const t = CARD_THEME[theme];
  const darkOverrides = theme === 'dark'
    ? (respectingTemplateTheme
      ? `
    html, body {
      background-color: ${t.background};
      background: ${t.background};
    }
    body { color: ${t.text}; }
    a[href] { color: ${t.link}; }
    img { background-color: white; }
    `
      : `
    html, body, .card {
      background-color: ${t.background};
      background: ${t.background};
    }
    .card {
      background-color: ${t.background} !important;
      background: ${t.background} !important;
      color: ${t.text} !important;
    }
    h1, h2, h3, h4, h5, h6 { color: ${t.heading}; line-height: 1.2; }
    p, div, li, ol, ul { color: ${t.text}; }
    a[href] { color: ${t.link}; }
    img { background-color: white; }
    `)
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
    .anki-tts { display: none; }
    img, video { max-width: 100%; max-height: 100%; height: auto; object-fit: contain; }
    hr {
      border: none;
      border-top: 1px solid ${t.hr};
      margin: 18px 0;
    }
    a[href] { color: ${t.link}; }
    table {
      max-width: 100%;
      border-collapse: collapse;
    }
    td, th {
      border: 1px solid ${theme === 'dark' ? '#64748B' : '#CBD5E1'};
      padding: 6px;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "courier new", monospace;
      font-size: 0.9em;
      color: ${t.codeText};
      background-color: ${t.codeBg};
      padding: 2px 6px;
      border-radius: 5px;
      overflow-wrap: anywhere;
    }
    pre {
      max-width: 100%;
      box-sizing: border-box;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: break-word;
      padding: 10px 12px;
      border-radius: 8px;
      background-color: ${theme === 'dark' ? '#334155' : t.codeBg};
      color: ${theme === 'dark' ? '#f1f5f9' : '#111827'};
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "courier new", monospace;
      font-size: 0.85em;
      line-height: 1.45;
      margin: 12px 0;
      text-align: left;
    }
    pre code {
      background-color: transparent;
      padding: 0;
      border-radius: 0;
      font-size: inherit;
      color: inherit;
    }
    details.anki-hint {
      margin: 4px 0;
    }
    summary.anki-hint-toggle {
      display: inline-block;
      color: ${t.link};
      text-decoration: underline;
      cursor: pointer;
      list-style: none;
    }
    summary.anki-hint-toggle::-webkit-details-marker {
      display: none;
    }
    .anki-hint-body {
      margin-top: 6px;
      width: 100%;
      box-sizing: border-box;
    }
    input {
      -webkit-appearance: none;
      appearance: none;
      display: block;
      box-sizing: border-box;
      margin-top: 8px;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
      font-size: 16.5px;
      font-weight: 500;
      padding: 13px 16px;
      width: 100%;
      max-width: 440px;
      border-radius: 15px;
      background-color: ${theme === 'dark' ? '#1E293B' : '#FFFFFF'};
      color: ${theme === 'dark' ? '#F8FAFC' : '#111827'};
      border: 1.5px solid ${theme === 'dark' ? '#475569' : '#B8C1CE'};
      box-shadow: ${theme === 'dark' ? '0 3px 10px -2px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(0, 0, 0, 0.35)' : '0 2px 8px -2px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.05)'};
      outline: none;
    }
    input:focus {
      border-color: ${theme === 'dark' ? '#60A5FA' : '#2563EB'};
      box-shadow: 0 0 0 4px ${theme === 'dark' ? 'rgba(96, 165, 250, 0.25)' : 'rgba(37, 99, 235, 0.18)'};
    }
    .anki-type-wrap {
      width: 100%;
      max-width: 440px;
      margin: 14px auto 4px;
      box-sizing: border-box;
    }
    .anki-type-input-wrap {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      box-sizing: border-box;
    }
    input.anki-type-input {
      width: 100%;
      max-width: 100%;
      margin: 0;
      padding: 13px 54px 13px 16px;
      text-align: left;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input.anki-type-input::placeholder {
      color: ${theme === 'dark' ? '#94A3B8' : '#7A8394'};
      font-weight: 400;
    }
    .anki-type-keycap {
      -webkit-appearance: none;
      appearance: none;
      position: absolute;
      right: 10px;
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid ${theme === 'dark' ? '#475569' : '#CFD5DF'};
      background-color: ${theme === 'dark' ? '#334155' : '#F1F3F6'};
      color: ${theme === 'dark' ? '#CBD5E1' : '#5B6472'};
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
      font-size: 13px;
      font-weight: 650;
      line-height: 1;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .anki-type-keycap.is-active {
      background-color: ${theme === 'dark' ? '#60A5FA' : '#2563EB'};
      border-color: ${theme === 'dark' ? '#60A5FA' : '#2563EB'};
      color: #FFFFFF;
    }
    .anki-type-result {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      margin: 12px auto 6px;
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
    }
    .anki-type-dot {
      width: 21px;
      height: 21px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF !important;
      flex-shrink: 0;
    }
    .anki-type-dot-ok {
      background-color: ${theme === 'dark' ? '#22C55E' : '#16A34A'} !important;
    }
    .anki-type-dot-err {
      background-color: ${theme === 'dark' ? '#EF4444' : '#DC2626'} !important;
      width: 19px;
      height: 19px;
    }
    .anki-type-pill-text {
      min-width: 0;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .anki-type-correct-pill {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      max-width: 100%;
      box-sizing: border-box;
      background-color: ${theme === 'dark' ? 'rgba(34, 197, 94, 0.14)' : '#EFFDF4'} !important;
      border: 1px solid ${theme === 'dark' ? 'rgba(74, 222, 128, 0.36)' : '#9BE7B5'};
      border-radius: 24px;
      padding: 10px 20px 10px 13px;
      font-size: 19px;
      font-weight: 650;
      color: ${theme === 'dark' ? '#4ADE80' : '#15803D'} !important;
      line-height: 1.3;
    }
    .anki-type-pill-pair {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 100%;
    }
    .anki-type-typed-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      box-sizing: border-box;
      background-color: ${theme === 'dark' ? '#0F172A' : '#FFFFFF'} !important;
      border: 1px solid ${theme === 'dark' ? 'rgba(248, 113, 113, 0.36)' : '#F5BCBC'};
      border-radius: 22px;
      padding: 6px 15px 6px 9px;
      font-size: 15px;
      font-weight: 500;
      color: ${theme === 'dark' ? '#94A3B8' : '#5B6472'} !important;
      line-height: 1.35;
    }
    .anki-type-connector {
      width: 1.5px;
      height: 12px;
      background-color: ${theme === 'dark' ? '#475569' : '#CFD5DF'} !important;
    }
    .anki-type-expected-pill {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      max-width: 100%;
      box-sizing: border-box;
      background-color: ${theme === 'dark' ? '#0F172A' : '#FFFFFF'} !important;
      border: 1.5px solid ${theme === 'dark' ? 'rgba(74, 222, 128, 0.36)' : '#9BE7B5'};
      border-radius: 24px;
      padding: 9px 20px 9px 12px;
      font-size: 19px;
      font-weight: 650;
      color: ${theme === 'dark' ? '#F8FAFC' : '#111827'} !important;
      line-height: 1.3;
    }
    .anki-type-result .diff-wrong {
      background-color: ${theme === 'dark' ? 'rgba(248, 113, 113, 0.25)' : 'rgba(220, 38, 38, 0.17)'};
      color: ${theme === 'dark' ? '#F87171' : '#B91C1C'};
      text-decoration: line-through;
      text-decoration-thickness: 1.5px;
      border-radius: 4px;
      padding: 0 2px;
    }
    .anki-type-result .diff-missing {
      background-color: ${theme === 'dark' ? 'rgba(74, 222, 128, 0.24)' : 'rgba(22, 163, 74, 0.18)'};
      color: ${theme === 'dark' ? '#4ADE80' : '#15803D'};
      border-radius: 4px;
      padding: 0 2px;
      font-weight: 650;
    }
    .anki-type-memory-ans {
      font-size: 24px;
      font-weight: 650;
      letter-spacing: -0.015em;
      color: ${theme === 'dark' ? '#F8FAFC' : '#111827'} !important;
      text-align: center;
      line-height: 1.28;
      word-break: break-word;
    }
    .anki-type-extra {
      margin-top: 10px;
      text-align: center;
    }
    h1, h2, h3, h4, h5, h6 { line-height: 1.2; margin: 0; }
    .card-title { font-size: 2em; font-weight: 700; line-height: 1.2; }
    .card-subtitle { font-size: 1.5em; font-weight: 650; line-height: 1.2; }
    .cloze {
      border-radius: 5px;
      padding: 1px 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      background-color: ${t.clozeBg};
      border-bottom: 2.5px solid ${t.clozeBorder};
      line-height: inherit;
    }
    .cloze-hidden .cloze-fill,
    .cloze-hidden .cloze-fill * {
      visibility: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    .cloze-hidden.cloze-hint,
    .cloze-revealed {
      color: ${t.clozeText};
    }
    math {
      font-size: 1.05em;
    }
    math[display="block"] {
      display: block;
      margin: 12px auto;
      max-width: 100%;
      overflow-x: auto;
    }
    .io-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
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
      display: inline-block;
      margin: 14px auto 4px;
      line-height: 1.2;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid ${theme === 'dark' ? '#475569' : t.hr};
      background: transparent;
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
    .io-enhanced-frame.io-mask-pending {
      min-width: min(320px, 100%);
      min-height: 140px;
      border-radius: 12px;
      background: ${theme === 'dark' ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.18)'};
    }
    .io-enhanced-frame.io-mask-pending .io-enhanced-base,
    .io-enhanced-frame.io-mask-pending .io-enhanced-mask {
      visibility: hidden;
      opacity: 0;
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
    .extra-box {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      background: ${theme === 'dark' ? '#1E293B' : '#F1F5F9'};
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
    ${cardAudioCss(theme === 'dark')}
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

function upgradeLegacyHints(html) {
  const src = String(html || '');
  if (!src.includes('anki-hint')) return src;
  const openRe = /<div\b[^>]*\bclass\s*=\s*(?:"(?:[^"]*\s)?anki-hint(?:\s[^"]*)?"|'(?:[^']*\s)?anki-hint(?:\s[^']*)?')[^>]*>/gi;
  let out = '';
  let cursor = 0;
  let match;
  while ((match = openRe.exec(src)) !== null) {
    out += src.slice(cursor, match.index);
    const bodyStart = match.index + match[0].length;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = bodyStart;
    let depth = 1;
    let endIdx = -1;
    let endTagLen = 0;
    let tagMatch;
    while ((tagMatch = tagRe.exec(src)) !== null) {
      if (/^<\/div/i.test(tagMatch[0])) {
        depth -= 1;
        if (depth === 0) {
          endIdx = tagMatch.index;
          endTagLen = tagMatch[0].length;
          break;
        }
      } else {
        depth += 1;
      }
    }
    if (endIdx === -1) {
      out += match[0];
      cursor = bodyStart;
      continue;
    }
    const inner = src.slice(bodyStart, endIdx);
    out += `<details class="anki-hint"><summary class="anki-hint-toggle">Show hint</summary><div class="anki-hint-body">${inner}</div></details>`;
    cursor = endIdx + endTagLen;
    openRe.lastIndex = cursor;
  }
  return out + src.slice(cursor);
}

const NON_EXTERNAL_ANCHOR_SCHEMES = new Set(['about', 'blob', 'data', 'file', 'javascript', 'vbscript']);

function isExternalAnchorHref(raw) {
  const compact = Array.from(String(raw || '')).filter((ch) => ch.charCodeAt(0) > 0x20).join('');
  if (!compact || compact.startsWith('#')) return false;
  if (compact.startsWith('//')) return true;
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (!schemeMatch) return false;
  return !NON_EXTERNAL_ANCHOR_SCHEMES.has(schemeMatch[1].toLowerCase());
}

function sanitizeCardAnchors(html) {
  return String(html || '').replace(/<a(?=[\s/>])([^>]*)>/gi, (full, attrs) => {
    const rawAttrs = String(attrs || '');
    const parsed = [];
    const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let match;
    let externalHref = false;
    while ((match = attrRe.exec(rawAttrs)) !== null) {
      const name = match[1].toLowerCase();
      const rawValue = match[2] ?? match[3] ?? match[4] ?? '';
      if (name === 'href') {
        const decoded = decodeHtmlEntities(rawValue).trim();
        if (!decoded) continue;
        const compact = Array.from(decoded).filter((ch) => ch.charCodeAt(0) > 0x20).join('').toLowerCase();
        if (compact.startsWith('javascript:') || compact.startsWith('vbscript:') || compact.startsWith('data:text/html')) {
          continue;
        }
        if (isExternalAnchorHref(decoded)) {
          externalHref = true;
        }
      }
      parsed.push({ name, raw: match[0] });
    }
    const kept = externalHref
      ? parsed.filter((attr) => attr.name !== 'target' && attr.name !== 'rel')
      : parsed;
    if (externalHref) {
      kept.push({ name: 'target', raw: 'target="_blank"' });
      kept.push({ name: 'rel', raw: 'rel="noopener noreferrer"' });
    }
    return kept.length ? `<a ${kept.map((attr) => attr.raw).join(' ')}>` : '<a>';
  });
}

function findMatchingDivEnd(src, bodyStart) {
  const tagRe = /<\/?div\b[^>]*>/gi;
  tagRe.lastIndex = bodyStart;
  let depth = 1;
  let tagMatch;
  while ((tagMatch = tagRe.exec(src)) !== null) {
    if (/^<\/div/i.test(tagMatch[0])) {
      depth -= 1;
      if (depth === 0) {
        return { endIdx: tagMatch.index, endTagLen: tagMatch[0].length };
      }
    } else {
      depth += 1;
    }
  }
  return null;
}

function addClassToOpenTag(openTag, extraClasses) {
  const classes = extraClasses.filter(Boolean);
  if (!classes.length) return openTag;
  const classAttrRe = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
  const match = classAttrRe.exec(openTag);
  if (!match) {
    return openTag.replace(/>$/, ` class="${classes.join(' ')}">`);
  }
  const existing = (match[1] ?? match[2] ?? '').split(/\s+/).filter(Boolean);
  for (const cls of classes) {
    if (!existing.includes(cls)) existing.push(cls);
  }
  return openTag.replace(classAttrRe, `class="${existing.join(' ')}"`);
}

function annotateIoEnhancedFrames(html) {
  const src = String(html || '');
  if (!src.includes('io-enhanced-frame')) return src;
  const openRe = /<div\b[^>]*\bclass\s*=\s*(?:"(?:[^"]*\s)?io-enhanced-frame(?:\s[^"]*)?"|'(?:[^']*\s)?io-enhanced-frame(?:\s[^']*)?')[^>]*>/gi;
  const maskOpenRe = /<div\b[^>]*\bclass\s*=\s*(?:"(?:[^"]*\s)?io-enhanced-mask(?:\s[^"]*)?"|'(?:[^']*\s)?io-enhanced-mask(?:\s[^']*)?')[^>]*>/gi;
  let out = '';
  let cursor = 0;
  let match;
  while ((match = openRe.exec(src)) !== null) {
    out += src.slice(cursor, match.index);
    const bodyStart = match.index + match[0].length;
    const end = findMatchingDivEnd(src, bodyStart);
    if (!end) {
      out += match[0];
      cursor = bodyStart;
      continue;
    }
    const inner = src.slice(bodyStart, end.endIdx);
    let hasMaskImg = false;
    let hasMaskLoading = false;
    maskOpenRe.lastIndex = 0;
    let maskMatch;
    while ((maskMatch = maskOpenRe.exec(inner)) !== null) {
      const maskBodyStart = maskMatch.index + maskMatch[0].length;
      const maskEnd = findMatchingDivEnd(inner, maskBodyStart);
      if (!maskEnd) break;
      const maskInner = inner.slice(maskBodyStart, maskEnd.endIdx);
      if (/\bmopiq-media-loading\b/.test(maskInner)) {
        hasMaskLoading = true;
      }
      if (/<img\b[^>]*\bsrc\s*=\s*(?:"[^"]+"|'[^']+')/i.test(maskInner)) {
        hasMaskImg = true;
      }
      maskOpenRe.lastIndex = maskEnd.endIdx + maskEnd.endTagLen;
    }
    const extraClasses = hasMaskLoading
      ? ['io-mask-pending', 'io-mask-loading']
      : (hasMaskImg ? ['io-mask-pending'] : []);
    out += addClassToOpenTag(match[0], extraClasses);
    out += inner;
    out += src.slice(end.endIdx, end.endIdx + end.endTagLen);
    cursor = end.endIdx + end.endTagLen;
    openRe.lastIndex = cursor;
  }
  return out + src.slice(cursor);
}

function waitForImageReady(img) {
  return new Promise((resolve) => {
    const finalize = () => {
      const hasSize = img.naturalWidth > 0 || img.naturalHeight > 0;
      if (!hasSize) {
        resolve(false);
        return;
      }
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => resolve(true),
          () => resolve(img.naturalWidth > 0 || img.naturalHeight > 0),
        );
      } else {
        resolve(true);
      }
    };
    if (img.complete) {
      finalize();
      return;
    }
    const onLoad = () => {
      img.removeEventListener('error', onError);
      finalize();
    };
    const onError = () => {
      img.removeEventListener('load', onLoad);
      resolve(false);
    };
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
  });
}

export function revealIoEnhancedFrames(doc, { allowUnmaskedFallback = false } = {}) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return () => {};
  let cancelled = false;
  const frames = [...doc.querySelectorAll('.io-enhanced-frame.io-mask-pending')];
  for (const frame of frames) {
    if (frame.classList.contains('io-mask-loading')) continue;
    const maskImgs = [...frame.querySelectorAll('.io-enhanced-mask img')];
    if (!maskImgs.length) {
      frame.classList.remove('io-mask-pending');
      frame.classList.add('io-mask-ready');
      continue;
    }
    const baseImgs = [...frame.querySelectorAll('.io-enhanced-base img')];
    Promise.all([
      Promise.all(maskImgs.map(waitForImageReady)),
      Promise.all(baseImgs.map((img) => waitForImageReady(img).catch(() => false))),
    ]).then(([maskResults]) => {
      if (cancelled || frame.isConnected === false) return;
      if (maskResults.every(Boolean) || allowUnmaskedFallback) {
        frame.classList.remove('io-mask-pending');
        frame.classList.add('io-mask-ready');
      } else {
        frame.classList.add('io-mask-error');
      }
    });
  }
  return () => {
    cancelled = true;
  };
}

const PRELOADED_IMAGE_URLS = new Set();
const MAX_PRELOADED_IMAGE_URLS = 128;

export function preloadCardImageUrls(urls = []) {
  if (typeof Image === 'undefined') return;
  for (const raw of urls) {
    const url = String(raw || '').trim();
    if (!url || !/^https?:\/\//i.test(url) || PRELOADED_IMAGE_URLS.has(url)) continue;
    if (PRELOADED_IMAGE_URLS.size >= MAX_PRELOADED_IMAGE_URLS) {
      const oldest = PRELOADED_IMAGE_URLS.values().next().value;
      if (oldest) PRELOADED_IMAGE_URLS.delete(oldest);
    }
    PRELOADED_IMAGE_URLS.add(url);
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = url;
  }
}

export function cardDocument(bodyHtml, { dark = false, browse = false, viewer = false, flags = [], modelCss = '', cardFont = 'default' } = {}) {
  const theme = dark ? 'dark' : 'light';
  const night = dark ? ' night_mode nightMode' : '';
  const safeModelCss = sanitizeModelCss(modelCss);
  const respectingTemplateTheme = dark && supportsTemplateDarkMode(safeModelCss);
  const darkCardSafety = dark && safeModelCss && !respectingTemplateTheme
    ? `\n  <style>html, body, .card { background: ${CARD_THEME.dark.background} !important; background-color: ${CARD_THEME.dark.background} !important; color: ${CARD_THEME.dark.text} !important; }</style>`
    : '';
  const modelStyleTag = safeModelCss
    ? `\n  <style data-mopiq-model-css>${safeModelCss}</style>${darkCardSafety}\n  <style>${cardAudioCss(dark)}</style>`
    : '';
  const overrideFamily = cardFontCssFamily(cardFont);
  const fontOverrideTag = overrideFamily
    ? `\n  <style data-mopiq-font-override>body, .card, .card :not(code):not(pre):not(kbd):not(samp):not(mjx-container):not(mjx-container *):not(math):not(math *):not(svg):not(svg *) { font-family: ${overrideFamily} !important; }</style>`
    : '';
  const normalizedBody = annotateIoEnhancedFrames(
    replaceTtsTagsWithPlayers(
      replaceAudioTagsWithPlayers(sanitizeCardAnchors(upgradeLegacyHints(bodyHtml))),
    ),
  );
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="${theme}">
  <style>${cardCss(theme, { browse, viewer, respectingTemplateTheme })}</style>${modelStyleTag}${fontOverrideTag}
</head>
<body class="${night.trim()}">
<div class="card${night}">
${cardFlagsHtml(flags, dark)}
${renderMathHtml(dark ? darkCardColors(normalizedBody) : normalizedBody) || `<p>${escapeHtml('')}</p>`}
</div>
</body>
</html>`;
}
