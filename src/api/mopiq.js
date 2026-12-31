import { startSharedGeneration, sharedGenerationEnabled } from './aiGeneration';
import { assertReviewSyncResults } from '../study/reviewSync';
import { refreshStudyStreak } from './studyStreak';
import { supabase, supabaseAnonKey, supabaseUrl } from '../supabaseInit';
import { getDownloadURL, ref as storageRef } from 'firebase/storage';
import { doc, getDoc } from 'firebase/firestore';
import { db, storage } from '../firebaseData';
import {
  deleteFirebaseUser,
  getAccessToken,
  getAuthenticatedSupabaseUserId,
  getCurrentUser,
  hasRecentFirebaseLogin,
  logout,
  runAccountDeletion,
} from '../auth/session';
import { MAX_REVIEW_DURATION_MS, PAGE_SIZE } from '../constants';
import { CARD_BROWSE_FIRST_PAGE, defaultCardBrowseQuery, toBrowseDeckCardsParams } from '../study/cardBrowse';
import { ankiDayEndExclusive, ankiDayStart, ankiDayString, studyDayWireFields, toIso } from '../study/ankiDay';
import { parseDeckConfig } from '../study/deckConfig';
import { mapDisplayProfileRow, mapProfileStatisticsRow, mergeHighestStats } from '../profile/mapProfile';
import { buildDailyBonusProfileSyncPayload, isSameAnkiDay } from '../profile/dailyGoal';
import { getAvatarImageName, getDeckTopicByPostgresId, getDisplayDeckTopic, isPersonalDeckTopic } from '../utils';
import { hydratePersonalDeckTopics, savePersonalDeckTopic, supportsPersonalDeckTopics } from './personalDeckTopics';
import { legacyTopicKey, isLegacyTopicKey } from '../study/personalDeckTopics';
import { edgeFunctionUrl } from './functionsUrl';
import { cacheDeck, cacheDeckList, clearDeckCache, orderByLastUsed, prependCachedDeck, removeCachedDeck } from './deckCache';
import { clearCardTtsCache } from '../study/cardTtsPlayer';
import { emptyDeckCreatePayload } from './emptyDeck';
import {
  adoptFromProfileIfNeeded,
  getLanguagePreference,
  getLocale,
  localeForProfileSync,
} from '../i18n';
import { TTS_MAX_CHARS } from '../study/ttsLanguages';
import { applyDeckSettings } from '../study/deckSettings';
import {
  cardSyncFields,
  copiedCardFields,
  extractMediaFilenames,
  fieldsHaveAudio,
  replaceFrontBackFields,
  reversedCardFields,
} from '../study/cardFields';
import {
  CardHtmlTooLargeError,
  editorHtmlToStored,
  fieldsHaveImage,
  noteModelIdForWebFields,
  sanitizeCardHtml,
} from '../study/sanitizeCardHtml';
import { parseDeckFolders, rootFolderId } from '../study/deckFolders';
import {
  assertSpreadsheetLimits,
  spreadsheetCardFields,
} from '../study/spreadsheetImport';
import { buildOcclusionCards } from '../study/imageOcclusion';
import {
  ANKI_IMPORT_BUCKET,
  ankiMaxBytes,
  applyDynamicAnkiLimits,
  ankiSizeErrorCode,
  bucketForSource,
  edgeForSource,
  fileMatchesSource,
  fileTooLarge,
  formatAnkiLimit,
  MAGIC_IMPORT_BUCKET,
  magicImportObjectPath,
  mapImportJob,
  validateNotes,
  validatePrompt,
  validateYouTubeUrl,
} from '../study/magicImport';
import { sortedPdfPages, validatePdfPages } from '../study/pdfPages';
import {
  MEDIA_URL_PAGE_SIZE,
  STUDY_BUNDLE_PAGE_SIZE,
  effectiveContentMode,
  emptyHistogram,
  isPostgresDeck,
  mapBrowseCard,
  mapDeckListRow,
  mapHistogramRow,
  mapProgressCountsRow,
  mapStudyBundleRow,
  mapSubdeckCountRows,
  mapUserDeckRow,
  nextStudyBundleCursor,
} from './webReads.js';

function throwIfError(error, fallback) {
  if (error) {
    throw new Error(error.message || fallback);
  }
}

function bulkOp(id, entity, operation, recordId, payload) {
  return {
    id,
    entity,
    operation,
    record_id: String(recordId),
    payload: JSON.stringify(payload),
  };
}

async function invokeBulkSync(operations, fallback) {
  const token = await getAccessToken();
  const { data, error } = await supabase.functions.invoke('bulk_sync', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: { operations },
  });
  if (error) {
    let detail = error.message || fallback;
    try {
      const body = typeof error.context?.json === 'function'
        ? await error.context.json()
        : null;
      detail = body?.error || body?.results?.[0]?.error || detail;
    } catch {
      // keep detail
    }
    throw new Error(detail);
  }
  if (!data || !Array.isArray(data.results)) {
    throw new Error(data?.error || fallback);
  }
  const failed = data.results.find((row) => row.status !== 'ok');
  if (failed) {
    throw new Error(failed.error || fallback);
  }
  return data.results;
}

export { effectiveContentMode, isPostgresDeck };

export async function fetchDeckList() {
  const dayStart = toIso(ankiDayStart());
  const dayEnd = toIso(ankiDayEndExclusive());
  const supabaseUid = getCurrentUser()?.supabaseUid;
  const rows = [];
  let offset = 0;
  let page;
  do {
    const { data, error } = await supabase.rpc('get_user_deck_list_with_meta', {
      p_limit: PAGE_SIZE,
      p_study_day_start: dayStart,
      p_study_day_end_exclusive: dayEnd,
      p_offset: offset,
    });
    throwIfError(error, 'Could not load your decks');
    page = data || [];
    rows.push(...page);
    offset += page.length;
  } while (page.length >= PAGE_SIZE);

  if (getCurrentUser()?.supabaseUid !== supabaseUid) throw new Error('Account changed');
  const decks = orderByLastUsed(rows).map(row => mapDeckListRow(row, supabaseUid));
  return cacheDeckList(await hydratePersonalDeckTopics(decks));
}

export async function fetchDeck(deckId) {
  const owner = getCurrentUser()?.supabaseUid;
  const { data, error } = await supabase.rpc('get_user_deck', {
    p_deck_id: deckId,
  });
  throwIfError(error, 'Could not load this deck');
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('Deck not found');
  if (getCurrentUser()?.supabaseUid !== owner) throw new Error('Account changed');
  const [deck] = await hydratePersonalDeckTopics([mapUserDeckRow(row, owner)]);
  return cacheDeck(deck);
}

export async function fetchDeckNoteModelCss(deckId) {
  if (!deckId) return {};
  try {
    const { data, error } = await supabase.rpc('get_deck_note_model_css', {
      p_deck_id: deckId,
    });
    if (error || !Array.isArray(data)) return {};
    const out = {};
    for (const row of data) {
      const id = String(row?.note_model_id || '').trim();
      const css = typeof row?.css === 'string' ? row.css : '';
      if (id && css) out[id] = css;
    }
    return out;
  } catch {
    return {};
  }
}

export async function fetchStudyTimeSummary(deckId) {
  const { data, error } = await supabase.rpc('get_user_deck_study_time_summary', {
    p_deck_id: deckId,
  });
  throwIfError(error, 'Could not load study time');
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { todayMilliseconds: 0, totalMilliseconds: 0, activeDays: 0, firstStudiedAt: null };
  }
  return {
    todayMilliseconds: Number(row.today_milliseconds) || 0,
    totalMilliseconds: Number(row.total_milliseconds) || 0,
    activeDays: Number(row.active_days) || 0,
    firstStudiedAt: row.first_studied_at || null,
  };
}

export async function fetchAnswerHistogram(deckId) {
  if (!deckId) return emptyHistogram();
  const { data, error } = await supabase.rpc('get_deck_answer_histogram', {
    p_deck_id: deckId,
  });
  throwIfError(error, 'Could not load answer stats');
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('Grade unavailable');
  return mapHistogramRow(row);
}

function mapTodayStatsRow(deckId, row) {
  return {
    id: deckId,
    statsAvailable: Boolean(row),
    newRemainingToday: Number(row?.new_remaining_today) || 0,
    reviewDueToday: Number(row?.review_due_today) || 0,
    cardsForToday: Number(row?.cards_for_today) || 0,
  };
}

export async function fetchDeckTodayStats(deck) {
  const deckId = deck?.id;
  if (!deckId) {
    return {
      id: deckId,
      statsAvailable: false,
      newRemainingToday: 0,
      reviewDueToday: 0,
      cardsForToday: 0,
    };
  }
  const { data, error } = await supabase.rpc('get_user_deck_today_stats', {
    p_deck_id: deckId,
    p_study_day_start: toIso(ankiDayStart()),
    p_study_day_end_exclusive: toIso(ankiDayEndExclusive()),
  });
  throwIfError(error, 'Could not load today’s stats');
  const row = Array.isArray(data) ? data[0] : data;
  return mapTodayStatsRow(deckId, row);
}

export async function fetchDeckProgressCounts(deckId) {
  const { data, error } = await supabase.rpc('get_deck_progress_counts', {
    p_deck_id: deckId,
    p_study_day_start: toIso(ankiDayStart()),
    p_study_day_end_exclusive: toIso(ankiDayEndExclusive()),
  });
  throwIfError(error, 'Could not load study progress');
  const row = Array.isArray(data) ? data[0] : data;
  return mapProgressCountsRow(row);
}

export async function fetchStudiedTodayCount(deckId) {
  return (await fetchDeckProgressCounts(deckId)).studiedToday;
}

export async function fetchSeenCount(deckId) {
  return (await fetchDeckProgressCounts(deckId)).seen;
}

export async function fetchCardsPage(
  deckId,
  offset = 0,
  limit = CARD_BROWSE_FIRST_PAGE,
  browse = defaultCardBrowseQuery(),
) {
  const { data, error } = await supabase.rpc(
    'browse_deck_cards_v2',
    toBrowseDeckCardsParams(deckId, browse, offset, limit),
  );
  throwIfError(error, 'Could not load cards');
  const rows = data || [];
  return {
    cards: rows.map(mapBrowseCard),
    total: rows.length ? Number(rows[0].total_count) || rows.length : 0,
  };
}

function isMissingRpcError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return code === 'PGRST202' || code === '42883' || msg.includes('Could not find the function');
}

export async function fetchAllStudyCards(deckId) {
  const all = [];
  let cursor = null;
  let rpcName = 'get_deck_study_bundle_v2';
  for (;;) {
    const params = {
      p_deck_id: deckId,
      p_limit: STUDY_BUNDLE_PAGE_SIZE,
    };
    if (cursor) {
      params.p_cursor_position = cursor.position;
      params.p_cursor_id = cursor.id;
    }
    let { data, error } = await supabase.rpc(rpcName, params);
    if (error && rpcName === 'get_deck_study_bundle_v2' && isMissingRpcError(error)) {
      rpcName = 'get_deck_study_bundle';
      ({ data, error } = await supabase.rpc(rpcName, params));
    }
    throwIfError(error, 'Could not load cards');
    const page = data || [];
    all.push(...page.map(mapStudyBundleRow));
    if (page.length < STUDY_BUNDLE_PAGE_SIZE) break;
    cursor = nextStudyBundleCursor(page);
    if (!cursor) break;
  }
  return all;
}

const MEDIA_MAP_TTL_MS = 40 * 60 * 1000;
const mediaMapCache = new Map();
const mediaMapInFlight = new Map();
const mediaMissingCache = new Map();

function mediaMapKey(deckId) {
  const uid = getCurrentUser()?.supabaseUid || '';
  return `${uid}:${deckId}`;
}

function getFreshCachedMediaMap(key) {
  const cached = mediaMapCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached;
  if (cached) mediaMapCache.delete(key);
  return null;
}

function mergeCachedMediaMap(key, files, { complete = false } = {}) {
  const existing = getFreshCachedMediaMap(key);
  const merged = existing ? { ...existing.map } : {};
  for (const [name, url] of Object.entries(files || {})) {
    if (name && url) merged[name] = url;
  }
  const entry = {
    map: merged,
    expiresAt: Date.now() + MEDIA_MAP_TTL_MS,
    complete: Boolean(complete || existing?.complete),
  };
  mediaMapCache.set(key, entry);
  return entry.map;
}

export function invalidateMediaMapCache(deckId) {
  if (!deckId) {
    mediaMapCache.clear();
    mediaMissingCache.clear();
    return;
  }
  const suffix = `:${deckId}`;
  for (const key of [...mediaMapCache.keys()]) {
    if (key.endsWith(suffix)) mediaMapCache.delete(key);
  }
  for (const key of [...mediaMissingCache.keys()]) {
    if (key.endsWith(suffix)) mediaMissingCache.delete(key);
  }
}

export async function fetchMediaUrlsForFiles(deckId, fileNames = [], { onUpdate, force = false } = {}) {
  if (!deckId) return {};
  const key = mediaMapKey(deckId);
  const requested = [...new Set(
    (Array.isArray(fileNames) ? fileNames : [])
      .map((name) => String(name || '').trim())
      .filter(Boolean),
  )];
  const cached = force ? null : getFreshCachedMediaMap(key);
  const missingSet = force ? new Set() : (mediaMissingCache.get(key) || new Set());
  if (!requested.length) {
    const snapshot = cached ? { ...cached.map } : {};
    if (Object.keys(snapshot).length) onUpdate?.(snapshot);
    return snapshot;
  }

  const needed = requested.filter((name) => !cached?.map?.[name] && !missingSet.has(name));
  if (!needed.length) {
    const snapshot = cached ? { ...cached.map } : {};
    onUpdate?.(snapshot);
    return snapshot;
  }

  let currentMap = cached ? { ...cached.map } : {};
  if (Object.keys(currentMap).length) onUpdate?.({ ...currentMap });

  let fallbackCursor = null;
  let serverTargeted = true;

  for (let offset = 0; offset < needed.length; offset += MEDIA_URL_PAGE_SIZE) {
    const chunk = needed.slice(offset, offset + MEDIA_URL_PAGE_SIZE);
    const parsed = await invokeEdgeFunction(
      'get_deck_media_urls',
      { deckVersionId: deckId, fileNames: chunk },
      'Could not load media',
    );
    const received = {};
    for (const file of parsed?.files || []) {
      if (file?.fileName && file?.url) received[file.fileName] = file.url;
    }
    currentMap = mergeCachedMediaMap(key, received, {
      complete: parsed?.targeted !== true && !parsed?.nextCursor,
    });
    onUpdate?.({ ...currentMap });

    if (parsed?.targeted === true) {
      for (const name of chunk) {
        if (!currentMap[name]) missingSet.add(name);
      }
      mediaMissingCache.set(key, missingSet);
    } else {
      // Pre-deploy fallback: older get_deck_media_urls ignored fileNames and returned page 1.
      serverTargeted = false;
      fallbackCursor = parsed?.nextCursor || null;
      break;
    }
  }

  if (!serverTargeted) {
    let cursor = fallbackCursor;
    while (cursor && needed.some((name) => !currentMap[name])) {
      const parsed = await invokeEdgeFunction(
        'get_deck_media_urls',
        { deckVersionId: deckId, cursor, limit: MEDIA_URL_PAGE_SIZE },
        'Could not load media',
      );
      const received = {};
      for (const file of parsed?.files || []) {
        if (file?.fileName && file?.url) received[file.fileName] = file.url;
      }
      currentMap = mergeCachedMediaMap(key, received, { complete: !parsed?.nextCursor });
      onUpdate?.({ ...currentMap });
      cursor = parsed?.nextCursor || null;
    }
    if (!cursor) {
      for (const name of needed) {
        if (!currentMap[name]) missingSet.add(name);
      }
      mediaMissingCache.set(key, missingSet);
    }
  }

  return { ...currentMap };
}

export function prefetchMediaUrlsForFiles(deckId, fileNames = []) {
  if (!deckId || !Array.isArray(fileNames) || !fileNames.length) return;
  void fetchMediaUrlsForFiles(deckId, fileNames).catch(() => {});
}

export async function fetchMediaMap(deckId, { onUpdate, force = false } = {}) {
  if (!deckId) return {};
  const key = mediaMapKey(deckId);
  if (!force) {
    const cached = getFreshCachedMediaMap(key);
    if (cached?.complete) {
      const snapshot = { ...cached.map };
      onUpdate?.(snapshot);
      return snapshot;
    }
    const pending = mediaMapInFlight.get(key);
    if (pending) {
      if (typeof onUpdate === 'function') {
        pending.listeners.add(onUpdate);
        if (Object.keys(pending.map).length) onUpdate({ ...pending.map });
      }
      return pending.promise;
    }
  } else {
    mediaMapCache.delete(key);
    mediaMissingCache.delete(key);
  }

  const map = {};
  const listeners = new Set();
  if (typeof onUpdate === 'function') listeners.add(onUpdate);

  const promise = (async () => {
    let cursor = null;
    for (;;) {
      const body = { deckVersionId: deckId, limit: MEDIA_URL_PAGE_SIZE };
      if (cursor) body.cursor = cursor;
      const parsed = await invokeEdgeFunction('get_deck_media_urls', body, 'Could not load media');
      const files = parsed?.files || [];
      let added = false;
      for (const file of files) {
        if (file?.fileName && file?.url) {
          map[file.fileName] = file.url;
          added = true;
        }
      }
      if (added && listeners.size) {
        const snapshot = { ...map };
        for (const listener of listeners) {
          try { listener(snapshot); } catch { /* ignore listener errors */ }
        }
      }
      if (!parsed?.nextCursor) break;
      cursor = parsed.nextCursor;
    }
    const merged = mergeCachedMediaMap(key, map, { complete: true });
    return { ...merged };
  })().finally(() => {
    if (mediaMapInFlight.get(key)?.promise === promise) {
      mediaMapInFlight.delete(key);
    }
  });

  mediaMapInFlight.set(key, { promise, listeners, map });
  return promise;
}

export function prefetchMediaMap(deckId) {
  if (!deckId) return;
  void fetchMediaMap(deckId).catch(() => {});
}

export async function submitReview({ deckId, card, previous, answer, durationMs, reviewedAt, onStreakCelebration }) {
  const expectedOwner = getCurrentUser()?.supabaseUid;
  const now = reviewedAt ? new Date(reviewedAt) : new Date();
  const studyDay = studyDayWireFields(now);
  const reviewedAtIso = toIso(now);
  const isFirstReview = !previous.firstReviewedAt && (previous.reviewCount || 0) === 0;
  const ops = [
    {
      id: 1,
      entity: 'cardStatus',
      operation: 'update',
      record_id: card.id,
      payload: JSON.stringify({
        cardId: card.id,
        deckId,
        ankiDay: ankiDayString(now),
        studyDayStart: studyDay.start,
        studyDayEndExclusive: studyDay.end,
        timezone: studyDay.timezone,
        dueDate: card.dueDate ? toIso(card.dueDate) : reviewedAtIso,
        lastReviewedAt: reviewedAtIso,
        updatedAt: reviewedAtIso,
        firstReviewedAt: isFirstReview ? reviewedAtIso : undefined,
        lastAnswerGiven: answer,
        easeFactor: card.easeFactor || 2500,
        intervalSecs: card.intervalSecs || 0,
        state: card.state,
        lapseCount: card.lapseCount || 0,
        ...(Number.isFinite(card.fsrsStability) && Number.isFinite(card.fsrsDifficulty)
          ? {
              fsrsStability: card.fsrsStability,
              fsrsDifficulty: card.fsrsDifficulty,
              fsrsStep: Number.isInteger(card.fsrsStep) ? card.fsrsStep : null,
            }
          : {}),
      }),
    },
    {
      id: 2,
      entity: 'reviewLog',
      operation: 'create',
      record_id: `${card.id}-${now.getTime()}`,
      payload: JSON.stringify({
        deckId,
        subdeckId: card.subdeckId || 0,
        cardId: card.id,
        durationMilliseconds: Math.max(0, Math.min(durationMs || 0, MAX_REVIEW_DURATION_MS)),
        reviewedAt: reviewedAtIso,
        studyDayStart: studyDay.start,
        studyDayEndExclusive: studyDay.end,
        timezone: studyDay.timezone,
        ease: answer,
      }),
    },
  ];

  const { data, error } = await supabase.functions.invoke('bulk_sync', {
    body: { operations: ops },
  });
  throwIfError(error, 'Could not save this review');
  const results = data?.results || [];
  assertReviewSyncResults(results);
  void refreshStudyStreak({ reviewedAt: reviewedAtIso, expectedOwner, onCelebration: onStreakCelebration });
  return results;
}

function deckRecordId(deck) {
  return deck.firebaseId || deck.id;
}

export async function saveDeckFolders(deck, decks) {
  const recordId = deckRecordId(deck);
  await invokeBulkSync(
    [bulkOp(1, 'deck', 'update', recordId, {
      id: recordId,
      firebaseId: recordId,
      decks,
    })],
    'Could not save folders',
  );
  return cacheDeck({ ...deck, decks });
}

export async function fetchSubdeckCardCounts(deckId) {
  const { data, error } = await supabase.rpc('get_deck_subdeck_card_counts', {
    p_deck_id: deckId,
  });
  throwIfError(error, 'Could not load folders');
  return mapSubdeckCountRows(data);
}

export async function saveDeckSettings(deck, settings) {
  const topicChanged = typeof settings.topic === 'string';
  const canWritePersonal = topicChanged && await supportsPersonalDeckTopics().catch(() => false);
  if (topicChanged && !isLegacyTopicKey(settings.topic) && !canWritePersonal) throw new Error('Personal topics unavailable');
  const extra = applyDeckSettings(deck.extraConfig, {
    ...settings,
    expandPreset: settings.expandPreset !== false,
    updateNewCardsPerDay: settings.updateNewCardsPerDay !== false,
  });
  const recordId = deckRecordId(deck);
  const payload = {
    firebaseId: recordId,
    extra_config: extra,
  };
  if (topicChanged) payload.topic = legacyTopicKey(settings.topic);
  if (typeof settings.name === 'string' && settings.name.trim()) {
    payload.name = settings.name.trim();
  }
  await invokeBulkSync([bulkOp(1, 'deck', 'update', recordId, payload)], 'Could not save settings');
  if (topicChanged && canWritePersonal) {
    const legacy = getDeckTopicByPostgresId(payload.topic);
    try {
      const updated = await savePersonalDeckTopic({ ...deck, legacyTopic: legacy, topic: legacy }, settings.topic);
      cacheDeck({ ...updated, extraConfig: extra });
    } catch (cause) {
      // The bulk update succeeded. Keep the queued topic mutation and tell the
      // caller about that partial success instead of reporting a generic failure.
      throw Object.assign(new Error('Settings were saved, but the topic change could not sync. Reopen this deck to retry.'), {
        code: 'topic_sync_pending', cause,
      });
    }
  }
  return extra;
}

export async function createDeck({ name, topic }) {
  const payload = emptyDeckCreatePayload({ name, topic: legacyTopicKey(topic) });
  if (isPersonalDeckTopic(topic)) {
    // iOS also records choices before a deck is registered. A failed create
    // leaves harmless account metadata rather than losing the selected topic.
    await savePersonalDeckTopic({ firebaseId: payload.id }, topic);
  }
  const results = await invokeBulkSync(
    [bulkOp(1, 'deck', 'create', payload.id, payload)],
    'Could not create this deck',
  );
  const deckId = results[0]?.data?.deckId;
  if (!deckId) throw new Error('Could not create this deck');
  let deck;
  try {
    deck = await fetchDeck(String(deckId));
  } catch {
    deck = cacheDeck({
      id: String(deckId),
      firebaseId: payload.id,
      name: payload.name,
      topic: getDeckTopicByPostgresId(payload.topic),
      cardCount: 0,
      extraConfig: {},
      decks: payload.decks,
      sharedDeckId: '',
      createdAt: payload.createdAt,
      lastUsedAt: payload.createdAt,
      creatorId: getCurrentUser()?.supabaseUid || '',
      contentMode: 'postgres',
      canStudy: true,
      canEdit: true,
      canManage: true,
      config: parseDeckConfig({}),
    });
  }
  if (isPersonalDeckTopic(topic)) deck = { ...deck, legacyTopic: getDeckTopicByPostgresId(payload.topic), personalTopicKey: topic, topic: getDisplayDeckTopic(topic) };
  return prependCachedDeck({
    ...deck,
    cardCount: deck.cardCount || 0,
    statsAvailable: true,
    newRemainingToday: 0,
    reviewDueToday: 0,
    cardsForToday: 0,
  });
}

const IMPORT_CARDS_BATCH_SIZE = 250;
const SPREADSHEET_CARD_BATCH = 80;

async function invokeImportCardsBatch(deckId, batchCards, fallback) {
  const token = await getAccessToken();
  const { data, error } = await supabase.functions.invoke('import_cards_batch_v1', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: { deckId, cards: batchCards },
  });
  if (error) {
    const status = error.context?.status;
    let body = null;
    try {
      body = typeof error.context?.json === 'function'
        ? await error.context.json()
        : null;
    } catch {
      body = null;
    }
    if (status === 404 && body?.code !== 'deck_not_found') {
      return { unavailable: true };
    }
    throw new Error(body?.error || error.message || fallback);
  }
  if (!data || !Array.isArray(data.results) || data.results.length !== batchCards.length) {
    throw new Error(data?.error || fallback);
  }
  const failed = data.results.find((row) => row.status !== 'ok');
  if (failed) {
    throw new Error(failed.error || fallback);
  }
  return { unavailable: false, results: data.results };
}

export async function importSpreadsheetCards(deck, cards, {
  subdeckId,
  startPosition = 0,
} = {}) {
  const folderId = subdeckId ?? rootFolderId(parseDeckFolders(deck.decks, deck.name)) ?? 0;
  const updatedAt = new Date().toISOString();
  const prepared = cards.map((card, index) => {
    const cardId = crypto.randomUUID();
    const noteId = crypto.randomUUID();
    const { fields, noteModelId } = spreadsheetCardFields(card);
    const position = startPosition + index;
    const tags = card.tags || ['from-spreadsheet'];
    return {
      created: {
        id: cardId,
        question: fields[0],
        answer: fields[1],
        noteFields: fields,
        position,
        hasImage: false,
        hasAudio: false,
        templateIndex: 0,
        subdeckId: folderId,
        noteId,
        noteGuid: noteId,
        noteModelId,
        tags,
        updatedAt,
        dueDate: null,
        reviewCount: 0,
        state: 'NEW',
      },
      payload: {
        deckId: deck.id,
        cardId,
        noteId,
        noteGuid: noteId,
        fields,
        question: fields[0],
        answer: fields[1],
        subdeckId: folderId,
        tags,
        noteModelId,
        templateIndex: 0,
        position,
        hasImage: false,
        hasAudio: false,
        updatedAt,
      },
    };
  });

  let useLegacyBulkSync = false;
  for (let offset = 0; offset < prepared.length; offset += IMPORT_CARDS_BATCH_SIZE) {
    const batch = prepared.slice(offset, offset + IMPORT_CARDS_BATCH_SIZE);
    if (!useLegacyBulkSync) {
      const res = await invokeImportCardsBatch(
        deck.id,
        batch.map((item) => item.payload),
        'Could not import these cards',
      );
      if (!res.unavailable) continue;
      useLegacyBulkSync = true;
    }
    for (let sub = 0; sub < batch.length; sub += SPREADSHEET_CARD_BATCH) {
      const chunk = batch.slice(sub, sub + SPREADSHEET_CARD_BATCH);
      const operations = chunk.map((item, idx) => bulkOp(idx + 1, 'card', 'create', item.payload.cardId, item.payload));
      await invokeBulkSync(operations, 'Could not import these cards');
    }
  }
  return prepared.map((item) => item.created);
}

const OCCLUSION_CARD_BATCH = 80;

export async function createImageOcclusionCards(deck, {
  rectangles,
  file,
  mode = 'hideAll',
  position = 0,
  subdeckId = 0,
} = {}) {
  const specs = buildOcclusionCards({
    rectangles,
    fileName: file?.fileName,
    mode,
  });
  const folderId = Number(subdeckId) || 0;
  const updatedAt = new Date().toISOString();
  const created = specs.map((spec, index) => ({
    id: spec.cardId,
    question: spec.fields[0],
    answer: spec.fields[1],
    noteFields: spec.fields,
    position: (Number(position) || 0) + index,
    hasImage: true,
    hasAudio: false,
    templateIndex: spec.templateIndex,
    subdeckId: folderId,
    noteId: spec.noteId,
    noteGuid: spec.noteGuid,
    noteModelId: spec.noteModelId,
    tags: [],
    updatedAt,
    dueDate: null,
    reviewCount: 0,
    state: 'NEW',
  }));
  for (let offset = 0; offset < created.length; offset += OCCLUSION_CARD_BATCH) {
    const batch = created.slice(offset, offset + OCCLUSION_CARD_BATCH);
    const operations = batch.map((card, index) => bulkOp(index + 1, 'card', 'create', card.id, {
      deckId: deck.id,
      cardId: card.id,
      noteId: card.noteId,
      noteGuid: card.noteGuid,
      fields: card.noteFields,
      question: card.question,
      answer: card.answer,
      subdeckId: card.subdeckId,
      tags: [],
      noteModelId: card.noteModelId,
      templateIndex: card.templateIndex,
      position: card.position,
      hasImage: true,
      hasAudio: false,
      updatedAt: card.updatedAt,
    }));
    await invokeBulkSync(operations, 'Could not save these cards');
  }
  if (file?.blob) {
    await uploadDeckMediaFile(deck, created[0].id, file);
  }
  return created;
}

export class MagicImportError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'MagicImportError';
    this.code = details.code || '';
    this.deckId = details.deckId || '';
    this.jobId = details.jobId || '';
    this.maxBytes = Number(details.maxBytes) || 0;
  }
}

async function postMagicImport(name, body) {
  const token = await getAccessToken();
  if (!token) throw new MagicImportError('Sign in to import cards');
  const response = await fetch(edgeFunctionUrl(name), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    throw new MagicImportError(parsed?.error || text || 'Could not start this import', {
      code: parsed?.code,
      deckId: parsed?.deckId,
      jobId: parsed?.jobId,
      maxBytes: parsed?.maxBytes,
    });
  }
  return parsed || {};
}

const TUS_CHUNK_BYTES = 6 * 1024 * 1024;

function encodeTusMeta(value) {
  const bytes = new TextEncoder().encode(String(value));
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function patchTusChunk(uploadUrl, headers, chunk, onChunkProgress) {
  if (typeof XMLHttpRequest !== 'function') {
    return fetch(uploadUrl, { method: 'PATCH', headers, body: chunk }).then(async (res) => ({
      ok: res.ok,
      status: res.status,
      uploadOffset: res.headers.get('upload-offset'),
      text: res.ok ? '' : await res.text().catch(() => `HTTP ${res.status}`),
    }));
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PATCH', uploadUrl, true);
    for (const [key, value] of Object.entries(headers)) {
      xhr.setRequestHeader(key, value);
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.loaded >= 0) {
        onChunkProgress?.(Math.min(chunk.size, event.loaded));
      }
    };
    xhr.onload = () => {
      const ok = xhr.status >= 200 && xhr.status < 300;
      resolve({
        ok,
        status: xhr.status,
        uploadOffset: xhr.getResponseHeader('upload-offset'),
        text: ok ? '' : (xhr.responseText || `HTTP ${xhr.status}`),
      });
    };
    xhr.onerror = () => reject(new Error('Upload interrupted'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));
    xhr.send(chunk);
  });
}

async function uploadResumableToStorage(bucket, storagePath, file, onProgress) {
  const token = await getAccessToken();
  if (!token) throw new MagicImportError('Sign in to import cards');
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/upload/resumable`;
  const contentType = file.type || 'application/octet-stream';
  const metadata = [
    `bucketName ${encodeTusMeta(bucket)}`,
    `objectName ${encodeTusMeta(storagePath)}`,
    `contentType ${encodeTusMeta(contentType)}`,
    `cacheControl ${encodeTusMeta('3600')}`,
  ].join(',');

  onProgress?.({ loaded: 0, total: file.size });

  const createRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
      'Tus-Resumable': '1.0.0',
      'Upload-Length': String(file.size),
      'Upload-Metadata': metadata,
      'x-upsert': 'false',
    },
  });
  if (!createRes.ok) {
    const detail = await createRes.text().catch(() => '');
    throw new MagicImportError(detail || 'Could not start file upload', { code: 'upload_failed' });
  }
  const location = createRes.headers.get('location');
  if (!location) throw new MagicImportError('Could not start file upload', { code: 'upload_failed' });
  const uploadUrl = new URL(location, endpoint).toString();

  let offset = 0;
  while (offset < file.size) {
    const end = Math.min(offset + TUS_CHUNK_BYTES, file.size);
    const chunk = file.slice(offset, end);
    let uploaded = false;
    let lastError = '';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const authToken = (await getAccessToken()) || token;
        const patchHeaders = {
          Authorization: `Bearer ${authToken}`,
          apikey: supabaseAnonKey,
          'Tus-Resumable': '1.0.0',
          'Upload-Offset': String(offset),
          'Content-Type': 'application/offset+octet-stream',
        };
        const patchRes = await patchTusChunk(uploadUrl, patchHeaders, chunk, (chunkLoaded) => {
          onProgress?.({ loaded: Math.min(offset + chunkLoaded, file.size), total: file.size });
        });
        if (patchRes.ok) {
          const nextOffset = Number(patchRes.uploadOffset);
          offset = Number.isFinite(nextOffset) && nextOffset > offset ? nextOffset : end;
          onProgress?.({
            loaded: Math.min(offset, file.size),
            total: file.size,
            done: offset >= file.size,
          });
          uploaded = true;
          break;
        }
        lastError = patchRes.text || `HTTP ${patchRes.status}`;
        if (patchRes.status >= 400 && patchRes.status < 500 && patchRes.status !== 409 && patchRes.status !== 429) {
          break;
        }
        // Sync server offset before retrying after transient failure or 409 conflict.
        const headRes = await fetch(uploadUrl, {
          method: 'HEAD',
          headers: {
            Authorization: `Bearer ${authToken}`,
            apikey: supabaseAnonKey,
            'Tus-Resumable': '1.0.0',
          },
        }).catch(() => null);
        const synced = Number(headRes?.headers.get('upload-offset'));
        if (headRes?.ok && Number.isFinite(synced) && synced >= 0 && synced <= file.size) {
          offset = synced;
          onProgress?.({ loaded: Math.min(offset, file.size), total: file.size });
          if (offset >= end) {
            uploaded = true;
            break;
          }
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'Upload interrupted';
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
    if (!uploaded) {
      throw new MagicImportError(lastError || 'Could not upload this file', { code: 'upload_failed' });
    }
  }
}

const GCS_DEFAULT_CHUNK_BYTES = 8 * 1024 * 1024;

function parseGcsRangeNextOffset(rangeHeader) {
  const match = /bytes=0-(\d+)/i.exec(String(rangeHeader || ''));
  if (!match) return null;
  const lastByte = Number(match[1]);
  return Number.isFinite(lastByte) && lastByte >= 0 ? lastByte + 1 : null;
}

function putGcsChunk(uploadUrl, headers, chunk, onChunkProgress) {
  if (typeof XMLHttpRequest === 'undefined') {
    return fetch(uploadUrl, { method: 'PUT', headers, body: chunk }).then(async (res) => ({
      status: res.status,
      range: res.headers.get('range'),
      text: (res.ok || res.status === 308) ? '' : await res.text().catch(() => `HTTP ${res.status}`),
    }));
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl, true);
    for (const [key, value] of Object.entries(headers)) {
      xhr.setRequestHeader(key, value);
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.loaded >= 0) {
        onChunkProgress?.(Math.min(chunk.size, event.loaded));
      }
    };
    xhr.onload = () => {
      const ok = (xhr.status >= 200 && xhr.status < 300) || xhr.status === 308;
      // Read Range from exposed response headers only so CORS buckets without Access-Control-Expose-Headers: Range don't log console errors.
      const exposedHeaders = xhr.status === 308 ? (xhr.getAllResponseHeaders() || '') : '';
      const rangeMatch = exposedHeaders.match(/^range:\s*(.+)$/im);
      resolve({
        status: xhr.status,
        range: rangeMatch ? rangeMatch[1].trim() : null,
        text: ok ? '' : (xhr.responseText || `HTTP ${xhr.status}`),
      });
    };
    xhr.onerror = () => reject(new Error('Upload interrupted'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));
    xhr.send(chunk);
  });
}

async function queryGcsUploadOffset(uploadUrl, totalBytes) {
  try {
    const res = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Range': `bytes */${totalBytes}`,
      },
    });
    if (res.status >= 200 && res.status < 300) return totalBytes;
    if (res.status === 308) {
      return parseGcsRangeNextOffset(res.headers.get('range')) ?? 0;
    }
  } catch {
    // Ignore probe errors; caller will retry from current offset.
  }
  return null;
}

async function uploadResumableToGcs(uploadUrl, file, contentType, chunkSizeBytes, onProgress) {
  const quantum = 256 * 1024;
  const rawChunk = Number(chunkSizeBytes) || GCS_DEFAULT_CHUNK_BYTES;
  const chunkSize = Math.max(quantum, Math.floor(rawChunk / quantum) * quantum);
  onProgress?.({ loaded: 0, total: file.size });

  let offset = 0;
  while (offset < file.size) {
    const end = Math.min(offset + chunkSize, file.size);
    const chunk = file.slice(offset, end);
    let uploaded = false;
    let lastError = '';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const res = await putGcsChunk(
          uploadUrl,
          {
            'Content-Type': contentType,
            'Content-Range': `bytes ${offset}-${end - 1}/${file.size}`,
          },
          chunk,
          (chunkLoaded) => {
            onProgress?.({ loaded: Math.min(offset + chunkLoaded, file.size), total: file.size });
          },
        );
        if (res.status >= 200 && res.status < 300) {
          offset = file.size;
          onProgress?.({ loaded: file.size, total: file.size, done: true });
          uploaded = true;
          break;
        }
        if (res.status === 308) {
          const next = parseGcsRangeNextOffset(res.range);
          offset = next !== null && next > offset ? next : end;
          onProgress?.({ loaded: Math.min(offset, file.size), total: file.size, done: offset >= file.size });
          uploaded = true;
          break;
        }
        lastError = res.text || `HTTP ${res.status}`;
        if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
          break;
        }
        const synced = await queryGcsUploadOffset(uploadUrl, file.size);
        if (synced !== null && synced >= 0 && synced <= file.size) {
          offset = synced;
          onProgress?.({ loaded: Math.min(offset, file.size), total: file.size, done: offset >= file.size });
          if (offset >= end) {
            uploaded = true;
            break;
          }
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'Upload interrupted';
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
    if (!uploaded) {
      throw new MagicImportError(lastError || 'Could not upload this file', { code: 'upload_failed' });
    }
  }
}

async function requestAnkiUploadSession(jobId, file, contentType) {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/create_import_upload_session_v1`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        kind: 'apkg',
        jobId,
        fileName: file.name,
        fileSizeBytes: file.size,
        contentType,
      }),
    });
    if (!res.ok) {
      if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        if (data?.code === 'anki_file_too_large_free' || data?.code === 'file_too_large' || data?.code === 'file_type') {
          throw new MagicImportError(data?.error || 'Could not upload this file', {
            code: data.code,
            maxBytes: data.maxBytes,
          });
        }
      }
      return null;
    }
    return await res.json().catch(() => null);
  } catch (err) {
    if (err instanceof MagicImportError) throw err;
    return null;
  }
}

async function uploadMagicSource(userId, file, bucket = MAGIC_IMPORT_BUCKET, onProgress = null) {
  const jobId = crypto.randomUUID();
  const storagePath = magicImportObjectPath(userId, jobId, file.name);
  if (bucket === ANKI_IMPORT_BUCKET) {
    const contentType = file.type || 'application/octet-stream';
    const session = await requestAnkiUploadSession(jobId, file, contentType);
    if (session?.provider === 'gcs' && session.uploadUrl && session.storagePath) {
      await uploadResumableToGcs(session.uploadUrl, file, contentType, session.chunkSizeBytes, onProgress);
      return { jobId, storagePath: session.storagePath };
    }
    if (file.size > TUS_CHUNK_BYTES) {
      await uploadResumableToStorage(bucket, storagePath, file, onProgress);
      return { jobId, storagePath };
    }
  }
  onProgress?.({ loaded: 0, total: file.size });
  const { error } = await supabase.storage.from(bucket).upload(storagePath, file, {
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw new MagicImportError(error.message || 'Could not upload this file', { code: 'upload_failed' });
  onProgress?.({ loaded: file.size, total: file.size, done: true });
  return { jobId, storagePath };
}

async function deckFromImport(started, { name, topic, existingDeckId }) {
  if (existingDeckId) return null;
  let deck;
  try {
    deck = await fetchDeck(started.deckId);
  } catch {
    deck = {
      id: started.deckId,
      firebaseId: started.firebaseId || '',
      name: name || 'New deck',
      topic: getDeckTopicByPostgresId(legacyTopicKey(topic)),
      cardCount: Number(started.insertedCards) || 0,
      statsAvailable: true,
      newRemainingToday: 0,
      reviewDueToday: 0,
      cardsForToday: 0,
      contentMode: 'postgres',
      canStudy: true,
      canEdit: true,
      canManage: true,
    };
  }
  if (isPersonalDeckTopic(topic)) {
    // Keep new keys out of generation/public classification requests.
    // Resolving firebaseId is required to match the iOS local deck identity.
    if (!deck.firebaseId) {
      throw new MagicImportError('Could not resolve this deck topic. Open the deck to choose its topic.', { deckId: started.deckId, jobId: started.jobId });
    }
    try { deck = await savePersonalDeckTopic(deck, topic); }
    catch (error) { throw new MagicImportError(error.message || 'Could not save deck topic', { deckId: started.deckId, jobId: started.jobId }); }
  }
  return prependCachedDeck(deck);
}

let ankiLimitsLoadedAt = 0;
const ANKI_LIMITS_TTL_MS = 5 * 60 * 1000;

export async function refreshAnkiImportLimits({ force = false } = {}) {
  if (!force && ankiLimitsLoadedAt > 0 && Date.now() - ankiLimitsLoadedAt < ANKI_LIMITS_TTL_MS) {
    return;
  }
  try {
    const { data, error } = await supabase.rpc('get_anki_import_limits_v1');
    if (!error && data && typeof data === 'object') {
      applyDynamicAnkiLimits(data);
      ankiLimitsLoadedAt = Date.now();
    }
  } catch {
    // Keep built-in defaults if offline or RPC not deployed yet.
  }
}

export async function logApkgImportLimitEvent({
  fileName = '',
  fileSizeBytes = 0,
  contentHash = null,
  limitKind = 'file_size',
  cardCount = null,
  maxBytes = null,
  maxCards = null,
} = {}) {
  const bytes = Math.floor(Number(fileSizeBytes));
  if (!Number.isFinite(bytes) || bytes <= 0) return false;
  try {
    const { error } = await supabase.rpc('log_apkg_import_limit_event_v1', {
      p_platform: 'web',
      p_file_name: String(fileName || 'unknown.apkg').slice(0, 300),
      p_file_size_bytes: bytes,
      p_content_hash: contentHash || null,
      p_hash_algorithm: contentHash ? 'sha256_sample_v1' : null,
      p_limit_kind: limitKind || 'file_size',
      p_card_count: cardCount != null && Number.isFinite(Number(cardCount)) && Number(cardCount) >= 0 ? Math.floor(Number(cardCount)) : null,
      p_max_bytes: maxBytes != null && Number.isFinite(Number(maxBytes)) && Number(maxBytes) > 0 ? Math.floor(Number(maxBytes)) : null,
      p_max_cards: maxCards != null && Number.isFinite(Number(maxCards)) && Number(maxCards) > 0 ? Math.floor(Number(maxCards)) : null,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchMagicImportJob(jobId) {
  const shared = await supabase.rpc('get_ai_generation_job_v1', { p_job_id: jobId });
  if (!shared.error && shared.data) return mapImportJob(shared.data);
  const { data, error } = await supabase.rpc('get_magic_import_job', { p_job_id: jobId });
  throwIfError(error, 'Could not check this import');
  const row = Array.isArray(data) ? data[0] : data;
  return mapImportJob(row);
}

export async function startMagicImport({
  source,
  deckId = '',
  name = '',
  topic = 'other',
  text = '',
  file = null,
  pages = null,
  generationInstructions = '',
  targetSubdeckId = null,
  isPremium = false,
  keepStudyProgress = true,
  onUploadProgress = null,
} = {}) {
  if (!deckId && isPersonalDeckTopic(topic) && !await supportsPersonalDeckTopics()) throw new Error('Personal topics unavailable');
  if (sharedGenerationEnabled && source !== 'anki') {
    const started = await startSharedGeneration({ source, deckId, name, topic: topic ? legacyTopicKey(topic) : '', text, file, pages, generationInstructions, targetSubdeckId });
    const deck = await deckFromImport(started, { name, topic, existingDeckId: deckId });
    return { ...started, deck };
  }
  const edge = edgeForSource(source);
  if (!edge) throw new MagicImportError('This import is not available', { code: 'source_kind' });
  const preferredLanguage = getLocale() || 'en';
  const body = {
    name: String(name || '').trim(),
    topic: topic ? legacyTopicKey(topic) : '',
    preferredLanguage,
  };
  if (deckId) body.deckVersionId = deckId;

  if (source === 'aiPrompt') {
    const code = validatePrompt(text);
    if (code) throw new MagicImportError('Could not start this import', { code });
    body.prompt = String(text).trim();
  } else if (source === 'paste') {
    const code = validateNotes(text);
    if (code) throw new MagicImportError('Could not start this import', { code });
    body.sourceKind = 'paste';
    body.text = String(text).trim();
  } else if (source === 'youtube') {
    const code = validateYouTubeUrl(text);
    if (code) throw new MagicImportError('Could not start this import', { code });
    body.sourceKind = 'youtube';
    body.url = String(text).trim();
  } else {
    if (source === 'pdf') {
      const selected = sortedPdfPages(Array.isArray(pages) ? pages : []);
      const code = validatePdfPages(selected);
      if (code) throw new MagicImportError('Choose the PDF pages to use', { code });
      body.pages = selected;
    }
    if (!file) throw new MagicImportError('Choose a file first', { code: 'file_required' });
    if (!fileMatchesSource(source, file.name)) {
      throw new MagicImportError('That file type is not supported for this import', { code: 'file_type' });
    }
    if (source === 'anki') {
      await refreshAnkiImportLimits();
      const sizeCode = ankiSizeErrorCode(file.size, isPremium);
      if (sizeCode === 'anki_file_too_large_free') {
        throw new MagicImportError(
          `Free accounts can import .apkg files up to ${formatAnkiLimit(false)}. Upgrade to Mopiq Pro to import files up to ${formatAnkiLimit(true)}.`,
          { code: sizeCode },
        );
      }
      if (sizeCode) {
        const capLabel = formatAnkiLimit(true);
        throw new MagicImportError(
          capLabel ? `That file is too large (max ${capLabel})` : 'That file is too large',
          { code: sizeCode, maxBytes: ankiMaxBytes(true) },
        );
      }
    } else if (fileTooLarge(source, file.size, { isPremium })) {
      throw new MagicImportError('That file is too large', { code: 'file_too_large' });
    }
    const userId = getCurrentUser()?.supabaseUid;
    if (!userId) throw new MagicImportError('Sign in to import cards');
    const uploaded = await uploadMagicSource(userId, file, bucketForSource(source), onUploadProgress);
    body.jobId = uploaded.jobId;
    body.storagePath = uploaded.storagePath;
    if (source === 'anki') {
      body.keepStudyProgress = keepStudyProgress !== false;
    } else {
      body.sourceKind = source;
    }
  }

  let started;
  try {
    started = await postMagicImport(edge, body);
  } catch (error) {
    if (error instanceof MagicImportError && error.deckId && !deckId) {
      await deckFromImport({ deckId: error.deckId }, { name, topic, existingDeckId: '' });
    }
    throw error;
  }
  const deck = await deckFromImport(started, { name, topic, existingDeckId: deckId });
  return {
    deckId: started.deckId,
    jobId: started.jobId || '',
    firebaseId: started.firebaseId || '',
    status: started.status || 'queued',
    insertedCards: Number(started.insertedCards) || 0,
    warnings: started.warnings || [],
    deck,
  };
}

export async function createDeckFromSpreadsheet({ name, topic, text, cards }) {
  assertSpreadsheetLimits(text, cards);
  const deck = await createDeck({ name, topic });
  try {
    await importSpreadsheetCards(deck, cards);
  } catch (error) {
    error.deckId = deck.id;
    throw error;
  }
  let saved;
  try {
    saved = await fetchDeck(deck.id);
  } catch {
    saved = { ...deck, cardCount: cards.length };
  }
  return prependCachedDeck({
    ...saved,
    cardCount: saved.cardCount || cards.length,
    statsAvailable: true,
    newRemainingToday: saved.cardCount || cards.length,
    reviewDueToday: 0,
    cardsForToday: saved.cardCount || cards.length,
  });
}

export async function createDeckCard(deck, {
  front,
  back,
  frontHtml,
  backHtml,
  position = null,
  subdeckId = 0,
  files = [],
} = {}) {
  const cardId = crypto.randomUUID();
  const noteId = crypto.randomUUID();
  const fields = sanitizeEditorFields(frontHtml ?? front, backHtml ?? back);
  const saved = await saveOwnedCard(deck, {
    cardId,
    noteId,
    noteGuid: noteId,
    fields,
    subdeckId,
    position,
  });
  await uploadPendingCardFiles(deck, cardId, files);
  return {
    id: cardId,
    question: saved.fields[0],
    answer: saved.fields[1],
    noteFields: saved.fields,
    position: position || 0,
    hasImage: saved.hasImage,
    hasAudio: fieldsHaveAudio(saved.fields),
    templateIndex: 0,
    subdeckId: subdeckId || 0,
    noteId,
    noteGuid: noteId,
    noteModelId: saved.noteModelId,
    tags: [],
    updatedAt: new Date().toISOString(),
    dueDate: null,
    reviewCount: 0,
    state: 'NEW',
  };
}

export async function updateDeckCard(deck, card, { front, back, frontHtml, backHtml, subdeckId, files = [] } = {}) {
  const [nextFront, nextBack] = sanitizeEditorFields(frontHtml ?? front, backHtml ?? back);
  const fields = replaceFrontBackFields(card, nextFront, nextBack);
  const saved = await saveOwnedCard(deck, {
    cardId: card.id,
    noteId: card.noteId || card.id,
    noteGuid: card.noteGuid || card.noteId || card.id,
    fields,
    subdeckId: subdeckId ?? card.subdeckId ?? 0,
    position: card.position || 0,
    hasAudio: fieldsHaveAudio(fields),
    tags: card.tags || [],
    templateIndex: card.templateIndex || 0,
  });
  await uploadPendingCardFiles(deck, card.id, files);
  return {
    ...card,
    question: saved.fields[0],
    answer: saved.fields[1],
    noteFields: saved.fields,
    hasImage: saved.hasImage,
    hasAudio: fieldsHaveAudio(saved.fields),
    noteModelId: saved.noteModelId,
    subdeckId: subdeckId ?? card.subdeckId ?? 0,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeEditorFields(front, back) {
  try {
    return [
      sanitizeCardHtml(editorHtmlToStored(front)),
      sanitizeCardHtml(editorHtmlToStored(back)),
    ];
  } catch (error) {
    if (error instanceof CardHtmlTooLargeError) throw error;
    throw error;
  }
}

async function saveOwnedCard(deck, payload) {
  const fields = payload.fields;
  const saved = await invokeEdgeFunction('save_owned_card', {
    deckVersionId: deck.id,
    cardId: payload.cardId,
    noteId: payload.noteId,
    noteGuid: payload.noteGuid,
    fields,
    subdeckId: payload.subdeckId || 0,
    position: payload.position,
    hasAudio: Boolean(payload.hasAudio) || fieldsHaveAudio(fields),
    tags: payload.tags || [],
    templateIndex: payload.templateIndex || 0,
    updatedAt: new Date().toISOString(),
  }, 'Could not save this card');
  return {
    fields: Array.isArray(saved?.fields) ? saved.fields : fields,
    hasImage: Boolean(saved?.hasImage ?? fieldsHaveImage(fields)),
    noteModelId: saved?.noteModelId || noteModelIdForWebFields(fields),
  };
}

async function uploadPendingCardFiles(deck, cardId, files) {
  for (const file of files || []) {
    if (!file?.blob) continue;
    await uploadDeckMediaFile(deck, cardId, file);
  }
}

async function blobToBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function uploadDeckMediaFile(deck, cardId, { blob, contentType, fileName }) {
  const data = await blobToBase64(blob);
  const result = await invokeEdgeFunction('upload_deck_media', {
    deckVersionId: deck.id,
    cardId,
    data,
    contentType,
    fileName,
  }, 'Could not upload this file');
  invalidateMediaMapCache(deck.id);
  return result;
}

async function invokeEdgeFunction(name, body, fallback) {
  const token = await getAccessToken();
  if (!token) throw new Error(fallback);
  const response = await fetch(edgeFunctionUrl(name), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    throw new Error(parsed?.error || text || fallback);
  }
  return parsed;
}

export async function fetchFreeStudyQuota(studyDay = ankiDayString()) {
  return invokeEdgeFunction('free_study_quota', { studyDay, delta: 0 }, 'Could not load today’s study limit');
}

export function incrementFreeStudyQuota(studyDay = ankiDayString(), delta = 1) {
  void invokeEdgeFunction('free_study_quota', { studyDay, delta }, 'Could not update today’s study limit')
    .catch(() => {});
}

async function invokeQuizFunction(name, body, fallback) {
  return invokeEdgeFunction(name, body, fallback);
}

export async function generateQuizQuestions({
  flashcards,
  difficulty,
  multi,
  trueFalse,
  count,
}) {
  return invokeQuizFunction('generate_quiz_questions', {
    flashcards,
    difficulty,
    is_multi_option_answer: Boolean(multi),
    is_true_false_answer: Boolean(trueFalse),
    requested_questions_count: count,
  }, 'Could not create the quiz');
}

export async function generateExtraQuizQuestions({ quizId, flashcards }) {
  return invokeQuizFunction('generate_extra_quiz_questions', {
    quiz_id: quizId,
    flashcards,
  }, 'Could not load more questions');
}

export function formatDuration(ms) {
  const totalMinutes = Math.round((ms || 0) / 60000);
  if (totalMinutes < 1) return '0 min';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 24) return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value || '');
}

function isSupabaseAvatarPath(path) {
  const parts = String(path || '').split('/');
  return parts.length >= 3 && parts[0] === 'users' && isUuid(parts[1]);
}

function publicAssetUrl(path) {
  return `${supabaseUrl}/storage/v1/object/public/public-assets/${String(path)
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}

async function resolveAvatarUrl({ imageStoragePath, firebaseId, avatarNumber }) {
  const fallback = getAvatarImageName(avatarNumber || 0);
  if (!imageStoragePath) return fallback;
  if (isSupabaseAvatarPath(imageStoragePath)) {
    return publicAssetUrl(imageStoragePath);
  }
  try {
    return await getDownloadURL(storageRef(storage, imageStoragePath));
  } catch {
    if (firebaseId) {
      try {
        return await getDownloadURL(storageRef(storage, `users/${firebaseId}/avatar.png`));
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function emptyProfile(sessionUser) {
  return {
    ...mapDisplayProfileRow({}, { sessionUser }),
    avatarUrl: getAvatarImageName(0),
  };
}

async function withAvatar(profile) {
  return {
    ...profile,
    avatarUrl: await resolveAvatarUrl(profile),
  };
}

function getUserProfileUrl() {
  return `${edgeFunctionUrl('get_user_profile')}?allow_missing_profile=1`;
}

export async function claimDailyGoalBonus(objectiveOverride = '') {
  const token = await getAccessToken();
  if (!token) return null;
  const profileRes = await fetch(getUserProfileUrl(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
  });
  if (!profileRes.ok) return null;
  const payload = await profileRes.json();
  const row = payload?.profile || {};
  const existingClaim = row.last_daily_bonus_claimed || row.lastDailyBonusClaimed || null;
  if (isSameAnkiDay(existingClaim)) {
    return {
      alreadyClaimed: true,
      experience: Number(row.experience) || 0,
      lastDailyBonusClaimed: existingClaim,
    };
  }
  const sessionUser = getCurrentUser() || {};
  const { payload: syncBody, bonusExp, updatedExp, updatedLevel, claimedAt } = buildDailyBonusProfileSyncPayload(row, {
    fallbackName: sessionUser.name || '',
    objectiveOverride,
  });
  const syncRes = await fetch(edgeFunctionUrl('profile-sync'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(syncBody),
  });
  if (!syncRes.ok && syncRes.status !== 409) {
    throw new Error(`profile-sync failed (${syncRes.status})`);
  }
  return {
    alreadyClaimed: false,
    bonusExp,
    experience: updatedExp,
    level: updatedLevel,
    lastDailyBonusClaimed: claimedAt,
  };
}

async function fetchSupabaseDisplayProfile(sessionUser, token) {
  const response = await fetch(getUserProfileUrl(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
  });
  if (!response.ok) return null;
  const payload = await response.json();
  return mapDisplayProfileRow(payload.profile || {}, {
    sessionUser,
    email: payload.email,
    firebaseId: payload.firebaseId,
    supabaseUserId: payload.userId,
    hasPaidAccess: Object.prototype.hasOwnProperty.call(payload, 'has_paid_access')
      ? payload.has_paid_access === true
      : undefined,
    canManageSubscription: payload.can_manage_subscription === true,
  });
}

async function fetchFirebaseDisplayProfile(sessionUser, firebaseId) {
  if (!firebaseId) return null;
  const snap = await getDoc(doc(db, 'users', firebaseId));
  if (!snap.exists()) return null;
  return mapDisplayProfileRow(snap.data() || {}, {
    sessionUser,
    firebaseId,
  });
}

function cardMutationPayload(deck, card, extras = {}) {
  const fields = cardSyncFields(card);
  return {
    deckId: deck.id,
    cardId: card.id,
    fields,
    noteId: card.noteId || card.id,
    noteGuid: card.noteGuid || card.noteId || card.id,
    question: card.question || fields[0] || '',
    answer: card.answer || fields[1] || '',
    subdeckId: Number(extras.subdeckId ?? card.subdeckId) || 0,
    tags: card.tags || [],
    noteModelId: String(card.noteModelId || '0'),
    templateIndex: card.templateIndex || 0,
    position: card.position || 0,
    hasImage: Boolean(card.hasImage),
    hasAudio: Boolean(card.hasAudio),
    updatedAt: new Date().toISOString(),
    ...extras.payload,
  };
}

export async function deleteOwnedDeck(deck) {
  const id = String(deck?.id || '');
  if (!id) throw new Error('Could not delete this deck');
  await invokeBulkSync([
    bulkOp(1, 'deck', 'delete', id, {}),
  ], 'Could not delete this deck');
  removeCachedDeck(id);
}

export async function resetDeckProgress(deck) {
  const id = String(deck?.id || '');
  if (!id) throw new Error('Could not reset progress');
  await invokeBulkSync([
    bulkOp(1, 'progressReset', 'create', id, {
      deckId: id,
      resetAt: new Date().toISOString(),
    }),
  ], 'Could not reset progress');
}

export async function deleteCurrentAccount() {
  if (!hasRecentFirebaseLogin()) {
    const retry = new Error('Sign in again, then delete your account.');
    retry.code = 'requires-recent-login';
    throw retry;
  }
  const token = await getAccessToken();
  if (!token) throw new Error('Could not delete this account');
  await runAccountDeletion(async () => {
    const response = await fetch(edgeFunctionUrl('delete_current_user'), {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    });
    const text = await response.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }
    if (!response.ok) {
      throw new Error(parsed?.error || text || 'Could not delete this account');
    }
    try {
      await deleteFirebaseUser();
    } catch (error) {
      if (error?.code === 'auth/requires-recent-login') {
        const retry = new Error('Sign in again, then delete your account.');
        retry.code = 'requires-recent-login';
        throw retry;
      }
      throw error;
    }
    try {
      await logout();
    } catch {
      // Firebase/Supabase sessions may already be gone.
    }
    clearDeckCache();
    await clearCardTtsCache();
  });
}

export async function requestTextToSpeech(text, language) {
  const trimmed = String(text || '').trim();
  if (!trimmed) throw new Error('Enter text for AI to read.');
  if (trimmed.length > TTS_MAX_CHARS) throw new Error('Text must be under 300 characters.');
  const token = await getAccessToken();
  if (!token) throw new Error('Could not generate audio');
  const response = await fetch(edgeFunctionUrl('text_to_speech'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
    body: JSON.stringify({ text: trimmed, language }),
  });
  if (!response.ok) {
    const body = await response.text();
    let parsed = null;
    try {
      parsed = body ? JSON.parse(body) : null;
    } catch {
      parsed = null;
    }
    throw new Error(parsed?.error || body || 'Could not generate audio');
  }
  return response.blob();
}

export async function requestCardTts(text, language = 'auto', { signal } = {}) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    const err = new Error('Audio unavailable');
    err.code = 'invalid';
    throw err;
  }
  if (trimmed.length > TTS_MAX_CHARS) {
    const err = new Error('Audio unavailable');
    err.code = 'too_long';
    throw err;
  }
  const token = await getAccessToken();
  if (!token) {
    const err = new Error('Audio unavailable');
    err.code = 'unavailable';
    throw err;
  }
  let response;
  try {
    response = await fetch(edgeFunctionUrl('card_tts_v1'), {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ text: trimmed, language: language || 'auto' }),
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    const err = new Error('Audio unavailable');
    err.code = 'unavailable';
    throw err;
  }
  if (!response.ok) {
    if (response.status === 429) {
      const retryAfter = Number.parseInt(response.headers.get('Retry-After') || '', 10);
      const err = new Error('Audio limit reached');
      err.code = 'rate_limited';
      err.retryAfterSeconds = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
      throw err;
    }
    const err = new Error('Audio unavailable');
    err.code = response.status === 400 ? 'unsupported' : 'unavailable';
    throw err;
  }
  const contentType = (response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'audio/mpeg') {
    const err = new Error('Audio unavailable');
    err.code = 'unavailable';
    throw err;
  }
  const blob = await response.blob();
  const cacheHeader = response.headers.get('X-TTS-Cache') || 'unknown';
  const providerHeader = response.headers.get('X-TTS-Provider') || 'unknown';
  const source = cacheHeader === 'HIT'
    ? 'server-cache (HIT)'
    : (cacheHeader === 'MISS' ? 'api (MISS)' : cacheHeader);
  if (typeof console !== 'undefined' && typeof console.debug === 'function') {
    console.debug(`[CardTTS] source=${source} provider=${providerHeader} lang=${language || 'auto'} bytes=${blob.size}`);
  }
  return blob;
}

function listedDuplicate(card, ids, saved) {
  return {
    id: ids.cardId,
    question: saved.fields[0] || '',
    answer: saved.fields[1] || '',
    noteFields: saved.fields,
    position: card.position || 0,
    hasImage: saved.hasImage,
    hasAudio: fieldsHaveAudio(saved.fields),
    templateIndex: card.templateIndex || 0,
    subdeckId: card.subdeckId || 0,
    noteId: ids.noteId,
    noteGuid: ids.noteId,
    noteModelId: saved.noteModelId,
    tags: card.tags || [],
    updatedAt: new Date().toISOString(),
    dueDate: null,
    reviewCount: 0,
    state: 'NEW',
  };
}

async function duplicateDeckCard(deck, card, fields) {
  const cardId = crypto.randomUUID();
  const noteId = crypto.randomUUID();
  const saved = await saveOwnedCard(deck, {
    cardId,
    noteId,
    noteGuid: noteId,
    fields,
    subdeckId: card.subdeckId || 0,
    position: null,
    hasAudio: fieldsHaveAudio(fields),
    tags: card.tags || [],
    templateIndex: card.templateIndex || 0,
  });
  try {
    await copyCardMedia(deck, deck, card, cardId);
  } catch {
    // The copy already exists; media can be recopied from the app.
  }
  return listedDuplicate(card, { cardId, noteId }, saved);
}

export async function copyDeckCard(deck, card) {
  return duplicateDeckCard(deck, card, copiedCardFields(card));
}

export async function reverseDeckCard(deck, card) {
  const fields = reversedCardFields(card);
  if (!fields) throw new Error('Could not reverse this card');
  return duplicateDeckCard(deck, card, fields);
}

async function invokeBulkSyncChunked(operations, fallback) {
  const size = 40;
  for (let offset = 0; offset < operations.length; offset += size) {
    const chunk = operations.slice(offset, offset + size).map((operation, index) => ({
      ...operation,
      id: index + 1,
    }));
    await invokeBulkSync(chunk, fallback);
  }
}

export async function deleteDeckCard(deck, card) {
  await deleteDeckCards(deck, [card]);
}

function isMissingBatchDeleteRpc(error) {
  if (!error) return false;
  if (error.code === 'PGRST202' || error.code === '42883') return true;
  const msg = String(error.message || '').toLowerCase();
  return msg.includes('delete_cards_batch_for_caller_v1')
    && (msg.includes('does not exist') || msg.includes('could not find the function'));
}

export async function deleteDeckCards(deck, cards) {
  const uniqueIds = Array.from(
    new Set(cards.map((card) => String(card?.id || '').trim()).filter(Boolean)),
  );
  if (uniqueIds.length === 0) return;

  const updatedAt = new Date().toISOString();
  const chunkSize = 500;
  for (let offset = 0; offset < uniqueIds.length; offset += chunkSize) {
    const chunk = uniqueIds.slice(offset, offset + chunkSize);
    const { data, error } = await supabase.rpc('delete_cards_batch_for_caller_v1', {
      p_deck_version_id: deck.id,
      p_card_ids: chunk,
      p_updated_at: updatedAt,
    });
    if (error) {
      if (isMissingBatchDeleteRpc(error)) {
        await invokeBulkSyncChunked(
          uniqueIds.map((cardId, index) => bulkOp(index + 1, 'card', 'delete', cardId, {
            deckId: deck.id,
            cardId,
            updatedAt,
          })),
          'Could not delete these cards',
        );
        return;
      }
      throwIfError(error, 'Could not delete these cards');
    }
    const conflicted = Array.isArray(data?.conflictedCardIds) ? data.conflictedCardIds : [];
    const deleted = Array.isArray(data?.deletedCardIds) ? data.deletedCardIds : [];
    if (conflicted.length > 0 && deleted.length === 0) {
      throw new Error('Could not delete these cards');
    }
  }
}

export async function moveCardToSubdeck(deck, card, subdeckId) {
  await moveCardsToSubdeck(deck, [card], subdeckId);
}

export async function moveCardsToSubdeck(deck, cards, subdeckId) {
  await invokeBulkSyncChunked(cards.map((card, index) => bulkOp(index + 1, 'card', 'update', card.id, {
    ...cardMutationPayload(deck, card, { subdeckId, payload: { mutationScope: 'card' } }),
  })), 'Could not move these cards');
}

async function copyCardMedia(sourceDeck, targetDeck, sourceCard, targetCardId) {
  const filenames = extractMediaFilenames(sourceCard);
  if (!filenames.length) return;
  const { error } = await supabase.rpc('copy_owned_card_media', {
    p_source_deck_id: sourceDeck.id,
    p_target_deck_id: targetDeck.id,
    p_source_card_id: sourceCard.id,
    p_target_card_id: targetCardId,
    p_file_names: filenames,
  });
  throwIfError(error, 'Could not copy card media');
}

export async function moveCardToAnotherDeck(sourceDeck, card, targetDeck, targetSubdeckId) {
  const newCardId = crypto.randomUUID();
  const newNoteId = crypto.randomUUID();
  const payload = cardMutationPayload(sourceDeck, card, { subdeckId: targetSubdeckId });
  await invokeBulkSync([
    bulkOp(1, 'card', 'create', newCardId, {
      ...payload,
      deckId: targetDeck.id,
      cardId: newCardId,
      noteId: newNoteId,
      noteGuid: newNoteId,
      position: null,
    }),
    bulkOp(2, 'card', 'delete', card.id, {
      deckId: sourceDeck.id,
      cardId: card.id,
      updatedAt: payload.updatedAt,
    }),
  ], 'Could not move this card');
  try {
    await copyCardMedia(sourceDeck, targetDeck, card, newCardId);
  } catch {
    // The card itself already moved; media can be recopied from the app.
  }
}

export async function updateUserProfileName(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) throw new Error('Enter a name');
  const userId = await getAuthenticatedSupabaseUserId();
  if (!userId) throw new Error('Not signed in');
  await invokeBulkSync([
    bulkOp(1, 'userProfile', 'update', userId, { name: trimmed }),
  ], 'Could not save your name');
}

export async function updateUserProfileAnswerFeedback(position) {
  const userId = await getAuthenticatedSupabaseUserId();
  if (!userId) return;
  await invokeBulkSync([
    bulkOp(1, 'userProfile', 'update', userId, { answerFeedbackPosition: position }),
  ], 'Could not save answer toast');
}

export async function updateUserProfileLocale(locale) {
  const code = String(locale || '').trim();
  if (!code) return;
  const userId = await getAuthenticatedSupabaseUserId();
  if (!userId) return;
  await invokeBulkSync([
    bulkOp(1, 'userProfile', 'update', userId, { locale: code }),
  ], 'Could not save language');
}

let languageHydratedForUser = null;

export async function hydrateLanguageFromProfile() {
  const userId = await getAuthenticatedSupabaseUserId();
  if (!userId || languageHydratedForUser === userId) return;
  languageHydratedForUser = userId;
  if (getLanguagePreference()) {
    try {
      await updateUserProfileLocale(localeForProfileSync());
    } catch {
      // local preference still applies
    }
    return;
  }
  try {
    const profile = await fetchUserProfile();
    adoptFromProfileIfNeeded(profile.locale);
  } catch {
    // keep browser language
  }
}

export async function fetchUserProfile() {
  const sessionUser = getCurrentUser();
  const token = await getAccessToken();
  let supabaseProfile = null;
  if (token) {
    try {
      supabaseProfile = await fetchSupabaseDisplayProfile(sessionUser, token);
    } catch (error) {
      console.warn('Could not load profile from Supabase', error);
    }
  }

  let firebaseProfile = null;
  const firebaseId = supabaseProfile?.firebaseId || sessionUser?.firebaseUid;
  try {
    firebaseProfile = await fetchFirebaseDisplayProfile(sessionUser, firebaseId);
  } catch (error) {
    if (error?.code !== 'permission-denied') {
      console.warn('Could not load profile from Firebase', error);
    }
  }

  const merged = mergeHighestStats(supabaseProfile, firebaseProfile);
  if (!merged) return emptyProfile(sessionUser);
  return withAvatar(merged);
}

// Same server snapshot and device timezone as iOS fetchProfileStatistics().
export async function fetchUserProfileStatistics() {
  await getAccessToken();
  const { data, error } = await supabase.rpc('get_user_profile_stats', {
    p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  }).single();
  throwIfError(error, 'Could not load profile statistics');
  return mapProfileStatisticsRow(data);
}
