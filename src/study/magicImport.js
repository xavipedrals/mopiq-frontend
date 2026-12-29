export const MAGIC_IMPORT_BUCKET = 'user-imports';
export const ANKI_IMPORT_BUCKET = 'anki-imports';
export const POLL_INTERVAL_MS = 2000;
export const MIN_PROMPT_CHARS = 8;
export const MAX_PROMPT_CHARS = 2000;
export const MIN_NOTES_CHARS = 200;
export const MAX_NOTES_CHARS = 400_000;
export const MAX_IMPORT_BYTES = 100 * 1024 * 1024;
export const MAX_ANKI_BYTES_FREE = 500 * 1024 * 1024;
export const MAX_ANKI_BYTES_PREMIUM = 3 * 1024 * 1024 * 1024;
export const MAX_ANKI_BYTES = MAX_ANKI_BYTES_FREE;
export const MAX_ANKI_CARDS_FREE = 2_000;
export const MAX_ANKI_CARDS_PREMIUM = 25_000;
export const MAX_ANKI_MEDIA_FREE = 1_000;
export const MAX_ANKI_MEDIA_PREMIUM = 20_000;

let runtimeFreeApkgBytes = MAX_ANKI_BYTES_FREE;
let runtimePremiumApkgBytes = MAX_ANKI_BYTES_PREMIUM;
let runtimeFreeCards = MAX_ANKI_CARDS_FREE;
let runtimePremiumCards = MAX_ANKI_CARDS_PREMIUM;
let runtimeFreeMedia = MAX_ANKI_MEDIA_FREE;
let runtimePremiumMedia = MAX_ANKI_MEDIA_PREMIUM;

export function applyDynamicAnkiLimits(limits) {
  const freeBytes = Number(limits?.free?.max_apkg_bytes);
  const premBytes = Number(limits?.premium?.max_apkg_bytes);
  const freeCards = Number(limits?.free?.max_cards_per_deck);
  const premCards = Number(limits?.premium?.max_cards_per_deck);
  const freeMedia = Number(limits?.free?.max_media_files);
  const premMedia = Number(limits?.premium?.max_media_files);
  if (Number.isFinite(freeBytes) && freeBytes > 0) runtimeFreeApkgBytes = Math.floor(freeBytes);
  if (Number.isFinite(premBytes) && premBytes > 0) runtimePremiumApkgBytes = Math.floor(premBytes);
  if (Number.isFinite(freeCards) && freeCards > 0) runtimeFreeCards = Math.floor(freeCards);
  if (Number.isFinite(premCards) && premCards > 0) runtimePremiumCards = Math.floor(premCards);
  if (Number.isFinite(freeMedia) && freeMedia > 0) runtimeFreeMedia = Math.floor(freeMedia);
  if (Number.isFinite(premMedia) && premMedia > 0) runtimePremiumMedia = Math.floor(premMedia);
}

// Tabler Icons (MIT), outline set. https://tabler.io/icons
const ICONS = {
  sparkles: ['M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z'],
  pdf: [
    'M14 3v4a1 1 0 0 0 1 1h4',
    'M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4',
    'M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6',
    'M17 18h2',
    'M20 15h-3v6',
    'M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1z',
  ],
  ppt: [
    'M14 3v4a1 1 0 0 0 1 1h4',
    'M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6',
    'M11 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6',
    'M16.5 15h3',
    'M18 15v6',
    'M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4',
  ],
  word: [
    'M14 3v4a1 1 0 0 0 1 1h4',
    'M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4',
    'M5 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1z',
    'M20 16.5a1.5 1.5 0 0 0 -3 0v3a1.5 1.5 0 0 0 3 0',
    'M12.5 15a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1 -3 0v-3a1.5 1.5 0 0 1 1.5 -1.5z',
  ],
  headphones: [
    'M4 13m0 2a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2z',
    'M15 13m0 2a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2z',
    'M4 15v-3a8 8 0 0 1 16 0v3',
  ],
  camera: [
    'M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2',
    'M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
  ],
  box: [
    'M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5',
    'M12 12l8 -4.5',
    'M12 12l0 9',
    'M12 12l-8 -4.5',
    'M16 5.25l-8 4.5',
  ],
  quizlet: [
    'M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z',
    'M12 8a3 3 0 0 1 3 3v2a3 3 0 0 1 -6 0v-2a3 3 0 0 1 3 -3z',
    'M13 14l2.5 2.5',
  ],
  paste: [
    'M5 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z',
    'M9 7l6 0',
    'M9 11l6 0',
    'M9 15l4 0',
  ],
  table: [
    'M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14z',
    'M3 10h18',
    'M10 3v18',
  ],
  youtube: [
    'M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8z',
    'M10 9l5 3l-5 3z',
  ],
};

const FILE_DROP_SOURCES = new Set(['pdf', 'powerpoint', 'word', 'photo', 'audioFile', 'anki']);

const FILE_EXTENSIONS = {
  pdf: ['pdf'],
  powerpoint: ['pptx'],
  word: ['docx'],
  photo: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  audioFile: ['mp3', 'm4a', 'wav', 'webm', 'mp4', 'aac', 'ogg'],
  anki: ['apkg', 'colpkg'],
};

const ACCEPT = {
  pdf: '.pdf,application/pdf',
  powerpoint: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation',
  word: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  photo: 'image/jpeg,image/png,image/gif,image/webp',
  audioFile: 'audio/*,.mp3,.m4a,.wav,.webm,.mp4,.aac,.ogg',
  anki: '.apkg,.colpkg,application/zip',
};

export const MAGIC_SOURCES = [
  { id: 'aiPrompt', titleKey: 'decks.magicAiPrompt', edge: 'create_deck_from_prompt', icon: ICONS.sparkles },
  { id: 'pdf', titleKey: 'decks.magicPdf', edge: 'create_deck_from_file', icon: ICONS.pdf },
  { id: 'powerpoint', titleKey: 'decks.magicPowerpoint', edge: 'create_deck_from_file', icon: ICONS.ppt },
  { id: 'word', titleKey: 'decks.magicWord', edge: 'create_deck_from_file', icon: ICONS.word },
  { id: 'audioFile', titleKey: 'decks.magicAudioFile', edge: 'create_deck_from_audio', icon: ICONS.headphones },
  { id: 'photo', titleKey: 'decks.magicPhoto', edge: 'create_deck_from_file', icon: ICONS.camera },
  { id: 'anki', titleKey: 'decks.magicAnki', edge: 'import_anki_package', icon: ICONS.box },
  { id: 'quizlet', titleKey: 'decks.magicQuizlet', edge: '', icon: ICONS.quizlet },
  { id: 'paste', titleKey: 'decks.magicPaste', edge: 'create_deck_from_text', icon: ICONS.paste },
  { id: 'sheets', titleKey: 'decks.magicSheets', edge: '', icon: ICONS.table },
  { id: 'youtube', titleKey: 'decks.magicYoutube', edge: 'create_deck_from_text', icon: ICONS.youtube },
];

export function isFileDropSource(sourceId) {
  return FILE_DROP_SOURCES.has(sourceId);
}

export function sourcesForExistingDeck() {
  return MAGIC_SOURCES.filter((source) => source.id !== 'anki');
}

export function magicImportRoute(sourceId, { existingDeck = false } = {}) {
  const source = MAGIC_SOURCES.find((item) => item.id === sourceId);
  if (!source) return 'rejected';
  if (source.id === 'anki') return existingDeck ? 'rejected' : 'job';
  if (source.id === 'quizlet') return 'quizlet';
  if (source.id === 'sheets') return 'spreadsheet';
  return 'job';
}

export function edgeForSource(sourceId) {
  return MAGIC_SOURCES.find((source) => source.id === sourceId)?.edge || '';
}

export function acceptForSource(sourceId) {
  return ACCEPT[sourceId] || '';
}

export function fileMatchesSource(sourceId, fileName) {
  const ext = String(fileName || '').split('.').pop().toLowerCase();
  return (FILE_EXTENSIONS[sourceId] || []).includes(ext);
}

export function bucketForSource(sourceId) {
  return sourceId === 'anki' ? ANKI_IMPORT_BUCKET : MAGIC_IMPORT_BUCKET;
}

export function ankiMaxBytes(isPremium = false) {
  return isPremium ? runtimePremiumApkgBytes : runtimeFreeApkgBytes;
}

export function ankiMaxCards(isPremium = false) {
  return isPremium ? runtimePremiumCards : runtimeFreeCards;
}

export function ankiMaxMedia(isPremium = false) {
  return isPremium ? runtimePremiumMedia : runtimeFreeMedia;
}

export function formatAnkiBytesCap(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return '';
  const gb = 1024 * 1024 * 1024;
  const mb = 1024 * 1024;
  if (value >= gb) {
    const v = value / gb;
    return Number.isInteger(v) ? `${v} GB` : `${v.toFixed(1)} GB`;
  }
  const v = value / mb;
  return Number.isInteger(v) ? `${v} MB` : `${Math.max(1, Math.round(v))} MB`;
}

export function formatAnkiLimit(isPremium = false) {
  return formatAnkiBytesCap(ankiMaxBytes(isPremium));
}

function parseHumanBytes(text) {
  const match = String(text || '').match(/(\d+(?:\.\d+)?)\s*(GB|MB)/i);
  if (!match) return 0;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const unit = match[2].toUpperCase() === 'GB' ? 1024 * 1024 * 1024 : 1024 * 1024;
  return Math.round(amount * unit);
}

function parseIntegerTokens(text) {
  const matches = String(text || '').match(/\b\d{1,3}(?:,\d{3})+\b|\b\d{3,}\b/g) || [];
  return matches
    .map((token) => Number(token.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);
}

function clampFreeBarPercent(freeLimit, plusLimit) {
  if (!Number.isFinite(freeLimit) || !Number.isFinite(plusLimit) || plusLimit <= 0) return 14;
  const raw = Math.round((freeLimit / plusLimit) * 100);
  return Math.max(12, Math.min(82, raw));
}

/**
 * Classifies a Free-tier Anki import limit error into structured display data for the
 * Mopiq Plus upgrade screen. Returns null for non-Free-limit errors (so fatal errors keep
 * the normal error UI).
 */
export function resolveAnkiPlusLimit({ code = '', message = '', fileSizeBytes = 0, maxBytes = 0 } = {}) {
  const normalizedCode = String(code || '').trim();
  const text = String(message || '').trim();

  if (normalizedCode === 'anki_file_too_large_free') {
    const parsedMax = Number(maxBytes);
    const upToMatch = text.match(/up to\s+(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
    const plusMatch = text.match(/(?:plus|pro)[^.]*?(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
    const freeLimit = (Number.isFinite(parsedMax) && parsedMax > 0 ? Math.floor(parsedMax) : 0)
      || (upToMatch ? parseHumanBytes(upToMatch[1]) : 0)
      || runtimeFreeApkgBytes;
    const plusLimit = (plusMatch ? parseHumanBytes(plusMatch[1]) : 0) || runtimePremiumApkgBytes;
    const actual = Number(fileSizeBytes);
    return {
      kind: 'file_size',
      actualValue: Number.isFinite(actual) && actual > 0 ? Math.floor(actual) : null,
      freeLimit,
      plusLimit: Math.max(plusLimit, freeLimit),
      freeBarPercent: clampFreeBarPercent(freeLimit, Math.max(plusLimit, freeLimit)),
    };
  }

  if (normalizedCode === 'anki_too_many_free') {
    const hasMatch = text.match(/has\s+([\d,]+)\s+cards/i);
    const upToMatches = [...text.matchAll(/up to\s+([\d,]+)\s+cards/gi)];
    const nums = parseIntegerTokens(text);
    const actualValue = hasMatch
      ? Number(hasMatch[1].replace(/,/g, ''))
      : (nums.find((n) => n > runtimeFreeCards) || null);
    const freeLimit = upToMatches[0]
      ? Number(upToMatches[0][1].replace(/,/g, ''))
      : runtimeFreeCards;
    const plusLimit = upToMatches[1]
      ? Number(upToMatches[1][1].replace(/,/g, ''))
      : runtimePremiumCards;
    return {
      kind: 'cards',
      actualValue: Number.isFinite(actualValue) && actualValue > 0 ? actualValue : null,
      freeLimit: freeLimit > 0 ? freeLimit : runtimeFreeCards,
      plusLimit: Math.max(plusLimit > 0 ? plusLimit : runtimePremiumCards, freeLimit),
      freeBarPercent: clampFreeBarPercent(freeLimit, Math.max(plusLimit, freeLimit)),
    };
  }

  if (normalizedCode === 'anki_too_many_media_free' || normalizedCode === 'anki_media_too_many_free') {
    const hasMatch = text.match(/has\s+([\d,]+)\s+(?:media|files)/i);
    const upToMatches = [...text.matchAll(/up to\s+([\d,]+)\s+(?:media|files)/gi)];
    const actualValue = hasMatch ? Number(hasMatch[1].replace(/,/g, '')) : null;
    const freeLimit = upToMatches[0]
      ? Number(upToMatches[0][1].replace(/,/g, ''))
      : runtimeFreeMedia;
    const plusLimit = upToMatches[1]
      ? Number(upToMatches[1][1].replace(/,/g, ''))
      : runtimePremiumMedia;
    return {
      kind: 'media',
      actualValue: Number.isFinite(actualValue) && actualValue > 0 ? actualValue : null,
      freeLimit: freeLimit > 0 ? freeLimit : runtimeFreeMedia,
      plusLimit: Math.max(plusLimit > 0 ? plusLimit : runtimePremiumMedia, freeLimit),
      freeBarPercent: clampFreeBarPercent(freeLimit, Math.max(plusLimit, freeLimit)),
    };
  }

  return null;
}

export const APKG_HARD_LIMIT_MAX_MARKER_PERCENT = 66;
export const APKG_CONTENT_FINGERPRINT_ALGORITHM = 'sha256_sample_v1';
export const APKG_FINGERPRINT_CHUNK_BYTES = 65_536;

/**
 * Computes an overflow bar fill percentage where the maximum supported cap sits
 * at `66%` and values above the cap extend smoothly into the red overflow band.
 * Mirrors iOS `ApkgHardLimitGaugeLayout.fractions`.
 */
export function apkgHardLimitOverflowPercent(actual, limit) {
  const safeLimit = Math.max(1, Number(limit) || 1);
  const safeActual = Math.max(0, Number(actual) || 0);
  const marker = APKG_HARD_LIMIT_MAX_MARKER_PERCENT;
  if (safeActual <= safeLimit) {
    const ratio = safeActual / safeLimit;
    return Math.max(6, Math.round(ratio * marker));
  }
  const excessMultiple = Math.min(1, (safeActual - safeLimit) / safeLimit);
  const curved = Math.sqrt(excessMultiple);
  const minOverflow = marker + 10;
  return Math.min(100, Math.round(minOverflow + curved * (100 - minOverflow)));
}

/**
 * Classifies a hard-limit `.apkg` rejection (over 3 GB file size or over 25,000 cards)
 * into structured display data for the dedicated over-limit error view.
 */
export function resolveAnkiHardLimit({
  code = '',
  message = '',
  fileSizeBytes = 0,
  maxBytes = 0,
  cardCount = 0,
  maxCards = 0,
} = {}) {
  const normalizedCode = String(code || '').trim();
  const text = String(message || '').trim();

  if (normalizedCode === 'file_too_large' || normalizedCode === 'anki_too_large') {
    const parsedMax = Number(maxBytes);
    const capMatch = text.match(/(?:max|up to)\s+(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
    const maxLimit = (Number.isFinite(parsedMax) && parsedMax > 0 ? Math.floor(parsedMax) : 0)
      || (capMatch ? parseHumanBytes(capMatch[1]) : 0)
      || runtimePremiumApkgBytes;
    const actual = Number(fileSizeBytes);
    const actualValue = Number.isFinite(actual) && actual > 0 ? Math.floor(actual) : null;
    const overValue = actualValue && actualValue > maxLimit ? actualValue - maxLimit : null;
    return {
      kind: 'file_size',
      actualValue,
      maxLimit,
      overValue,
      overflowPercent: apkgHardLimitOverflowPercent(actualValue || maxLimit * 1.25, maxLimit),
    };
  }

  if (normalizedCode === 'anki_too_many') {
    const hasMatch = text.match(/has\s+([\d,]+)\s+cards/i);
    const limitMatch = text.match(/(?:up to|limit of|max(?:imum)?)\s+([\d,]+)\s+cards/i);
    const nums = parseIntegerTokens(text);
    const explicitCards = Number(cardCount);
    const actualValue = (Number.isFinite(explicitCards) && explicitCards > 0 ? Math.floor(explicitCards) : null)
      || (hasMatch ? Number(hasMatch[1].replace(/,/g, '')) : null)
      || (nums.find((n) => n > runtimePremiumCards) || null);
    const explicitMax = Number(maxCards);
    const maxLimit = (Number.isFinite(explicitMax) && explicitMax > 0 ? Math.floor(explicitMax) : 0)
      || (limitMatch ? Number(limitMatch[1].replace(/,/g, '')) : 0)
      || runtimePremiumCards;
    const overValue = actualValue && actualValue > maxLimit ? actualValue - maxLimit : null;
    return {
      kind: 'cards',
      actualValue,
      maxLimit,
      overValue,
      overflowPercent: apkgHardLimitOverflowPercent(actualValue || maxLimit * 1.25, maxLimit),
    };
  }

  return null;
}

/**
 * Fast, deterministic cross-platform content fingerprint shared across iOS, Android, and Web.
 * Hashes `"mopiq-apkg-fp-v1:<byteCount>:"` followed by the full file when
 * `byteCount <= 3 * 64 KiB`, or `[head 64 KiB | middle 64 KiB | tail 64 KiB]`.
 */
export async function computeApkgContentFingerprint(file) {
  if (!file || typeof file.slice !== 'function') return null;
  const totalBytes = Math.floor(Number(file.size));
  if (!Number.isFinite(totalBytes) || totalBytes <= 0) return null;
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof subtle.digest !== 'function') return null;
  try {
    const prefix = new TextEncoder().encode(`mopiq-apkg-fp-v1:${totalBytes}:`);
    const chunk = APKG_FINGERPRINT_CHUNK_BYTES;
    const parts = [prefix];
    if (totalBytes <= chunk * 3) {
      const buf = await file.slice(0, totalBytes).arrayBuffer();
      if (buf.byteLength !== totalBytes) return null;
      parts.push(new Uint8Array(buf));
    } else {
      const midOffset = Math.floor((totalBytes - chunk) / 2);
      const tailOffset = totalBytes - chunk;
      for (const offset of [0, midOffset, tailOffset]) {
        const buf = await file.slice(offset, offset + chunk).arrayBuffer();
        if (buf.byteLength !== chunk) return null;
        parts.push(new Uint8Array(buf));
      }
    }
    const totalLen = parts.reduce((sum, part) => sum + part.byteLength, 0);
    const combined = new Uint8Array(totalLen);
    let cursor = 0;
    for (const part of parts) {
      combined.set(part, cursor);
      cursor += part.byteLength;
    }
    const digest = await subtle.digest('SHA-256', combined);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

export function ankiSizeErrorCode(size, isPremium = false) {
  const bytes = Number(size);
  if (bytes > runtimePremiumApkgBytes) return 'file_too_large';
  if (!isPremium && bytes > runtimeFreeApkgBytes) return 'anki_file_too_large_free';
  return '';
}

export function fileTooLarge(sourceId, size, { isPremium = false } = {}) {
  const limit = sourceId === 'anki' ? ankiMaxBytes(isPremium) : MAX_IMPORT_BYTES;
  return Number(size) > limit;
}

export function validatePrompt(text) {
  const value = String(text || '').trim();
  if (value.length < MIN_PROMPT_CHARS) return 'prompt_too_short';
  if (value.length > MAX_PROMPT_CHARS) return 'prompt_too_long';
  return '';
}

export function validateNotes(text) {
  const value = String(text || '').trim();
  if (value.length < MIN_NOTES_CHARS) return 'notes_too_short';
  if (value.length > MAX_NOTES_CHARS) return 'notes_too_long';
  return '';
}

export function validateYouTubeUrl(url) {
  const value = String(url || '').trim();
  if (!/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?|shorts\/|live\/|embed\/)|youtu\.be\/)/i.test(value)) {
    return 'youtube_invalid';
  }
  return '';
}

const MAX_OBJECT_NAME = 80;
const MAX_OBJECT_EXT = 12;

export function magicImportObjectPath(userId, jobId, fileName) {
  const cleaned = String(fileName || 'source')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^\.+/, '');
  const dot = cleaned.lastIndexOf('.');
  const hasExt = dot > 0 && dot < cleaned.length - 1;
  const ext = hasExt ? cleaned.slice(dot + 1).slice(0, MAX_OBJECT_EXT).toLowerCase() : '';
  const base = (hasExt ? cleaned.slice(0, dot) : cleaned).replace(/\.+$/, '');
  const suffix = ext ? `.${ext}` : '';
  const safe = `${base.slice(0, Math.max(1, MAX_OBJECT_NAME - suffix.length))}${suffix}` || 'source';
  return `users/${String(userId || '').toLowerCase()}/imports/${String(jobId || '').toLowerCase()}/${safe}`;
}

export function mapImportJob(row) {
  if (!row?.job_id && !row?.jobId && !row?.id) return null;
  return {
    jobId: row.job_id || row.jobId || row.id,
    pipeline: row.recipe_version ? "shared" : "legacy",
    revision: Number(row.revision) || 0,
    deckVersionId: row.deck_version_id || row.deckVersionId,
    sourceKind: row.source_kind || row.sourceKind,
    status: row.status,
    progress: Number(row.progress) || 0,
    targetCards: row.target_cards ?? row.targetCards ?? null,
    generatedCards: row.generated_cards ?? row.generatedCards ?? null,
    insertedCards: Number(row.inserted_cards ?? row.insertedCards) || 0,
    warningMessages: row.warning_messages || row.warningMessages || [],
    errorCode: row.error_code || row.errorCode || '',
    errorMessage: row.error_message || row.errorMessage || '',
  };
}

export function usesPdfPagePicker(source) {
  return source === 'pdf';
}

export function usesAnkiImportReview(source) {
  return source === 'anki';
}

export function formatAnkiFileSize(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value < 0) return '';
  if (value >= 1024 * 1024 * 1024) return `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  if (value >= 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${Math.round(value)} B`;
}

export function formatUploadSizePair(loadedBytes, totalBytes) {
  const total = Number(totalBytes);
  if (!Number.isFinite(total) || total <= 0) return '';
  const loaded = Math.max(0, Math.min(total, Number(loadedBytes) || 0));
  if (total >= 1024 * 1024 * 1024) {
    const unit = 1024 * 1024 * 1024;
    return `${(loaded / unit).toFixed(1)} / ${(total / unit).toFixed(1)} GB`;
  }
  if (total >= 1024 * 1024) {
    const unit = 1024 * 1024;
    return `${(loaded / unit).toFixed(1)} / ${(total / unit).toFixed(1)} MB`;
  }
  if (total >= 1024) {
    const unit = 1024;
    return `${Math.round(loaded / unit)} / ${Math.max(1, Math.round(total / unit))} KB`;
  }
  return `${Math.round(loaded)} / ${Math.round(total)} B`;
}

export function formatUploadSpeed(bytesPerSecond) {
  const bps = Number(bytesPerSecond);
  if (!Number.isFinite(bps) || bps <= 0) return '';
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  if (bps >= 1024) return `${Math.max(1, Math.round(bps / 1024))} KB/s`;
  return `${Math.max(1, Math.round(bps))} B/s`;
}

export function formatEtaShort(seconds) {
  const sec = Number(seconds);
  if (!Number.isFinite(sec) || sec <= 0) return '';
  const rounded = Math.max(1, Math.round(sec));
  if (rounded < 60) return `~${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const remSec = rounded % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMin = mins % 60;
    return remMin > 0 ? `~${hrs}h ${remMin}m` : `~${hrs}h`;
  }
  return remSec >= 10 ? `~${mins}m ${remSec}s` : `~${mins}m`;
}

export function createUploadSpeedTracker({ windowMs = 4000, minElapsedMs = 350 } = {}) {
  let samples = [];
  let smoothedBps = 0;

  return {
    reset() {
      samples = [];
      smoothedBps = 0;
    },
    update(loadedBytes, totalBytes, nowMs = Date.now()) {
      const loaded = Math.max(0, Number(loadedBytes) || 0);
      const total = Math.max(0, Number(totalBytes) || 0);
      const last = samples[samples.length - 1];
      // Reset window on retry/rewind so speed stays honest.
      if (last && loaded < last.loaded) {
        samples = [];
        smoothedBps = 0;
      }
      if (!last || loaded > last.loaded || nowMs - last.timeMs >= 250) {
        samples.push({ timeMs: nowMs, loaded });
      }
      const cutoff = nowMs - windowMs;
      while (samples.length > 2 && samples[1].timeMs <= cutoff) {
        samples.shift();
      }
      const oldest = samples[0];
      const elapsedMs = oldest ? nowMs - oldest.timeMs : 0;
      const deltaBytes = oldest ? loaded - oldest.loaded : 0;
      if (elapsedMs >= minElapsedMs && deltaBytes > 0) {
        const instantBps = (deltaBytes * 1000) / elapsedMs;
        smoothedBps = smoothedBps > 0 ? (smoothedBps * 0.65 + instantBps * 0.35) : instantBps;
      }
      const remainingBytes = Math.max(0, total - loaded);
      const etaSeconds = smoothedBps > 0 && remainingBytes > 0 ? remainingBytes / smoothedBps : 0;
      return {
        bytesPerSecond: smoothedBps,
        etaSeconds,
      };
    },
  };
}

export function backgroundsPromptDeck({ source, deckId, jobId, status } = {}) {
  if (source !== 'aiPrompt' || deckId || !jobId) return false;
  return importJobView({ status: status || 'queued' }).phase === 'active';
}

export function importJobView(job) {
  const status = job?.status || '';
  const failed = ['failed', 'paused', 'cancelled'].includes(status);
  const finished = status === 'done' || status === 'done_with_warnings';
  const active = status === 'queued' || status === 'generating';
  let phase = 'missing';
  if (failed) phase = 'failed';
  else if (finished) phase = 'done';
  else if (active) phase = 'active';
  return {
    phase,
    progress: Number(job?.progress) || 0,
    finished,
    failed,
    warnings: status === 'done_with_warnings',
  };
}
