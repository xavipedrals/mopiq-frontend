const MAX_CACHED_CLIPS = 64;
const MAX_PERSISTENT_CLIPS = 512;
const PERSISTENT_CACHE_NAME = 'mopiq-card-tts-v1';
const MAX_TTS_CHARS = 299;

const SUPPORTED_LANGUAGES = new Set([
  // xAI TTS primary languages
  'auto',
  'en',
  'ar-eg',
  'ar-sa',
  'ar-ae',
  'bn',
  'zh',
  'fr',
  'de',
  'hi',
  'id',
  'it',
  'ja',
  'ko',
  'pt-br',
  'pt-pt',
  'ru',
  'es-mx',
  'es-es',
  'tr',
  'vi',
  // Google Cloud TTS fallback languages
  'sv-se',
  'da-dk',
  'nb-no',
  'fi-fi',
  'nl-nl',
  'nl-be',
  'pl-pl',
  'he-il',
  'iw-il',
  'cs-cz',
  'sk-sk',
  'el-gr',
  'uk-ua',
  'hu-hu',
  'ro-ro',
  'th-th',
  'fil-ph',
  'tl-ph',
  'ms-my',
  'ca-es',
  'eu-es',
  'gl-es',
  'bg-bg',
  'is-is',
  'lv-lv',
  'lt-lt',
  'sr-rs',
  'af-za',
  'ta-in',
  'te-in',
  'ml-in',
  'kn-in',
  'gu-in',
  'mr-in',
  'pa-in',
  'ur-in',
  'yue-hk',
]);

const BASE_LANGUAGES = new Set([
  'en', 'bn', 'zh', 'fr', 'de', 'hi', 'id', 'it', 'ja', 'ko', 'ru', 'tr', 'vi', 'es', 'pt', 'ar',
  'sv', 'da', 'nb', 'no', 'fi', 'nl', 'pl', 'he', 'iw', 'cs', 'sk', 'el', 'uk', 'hu', 'ro',
  'th', 'fil', 'tl', 'ms', 'ca', 'eu', 'gl', 'bg', 'is', 'lv', 'lt', 'sr', 'af',
  'ta', 'te', 'ml', 'kn', 'gu', 'mr', 'pa', 'ur', 'yue',
]);

export function isSupportedCardTtsLanguage(language) {
  const norm = String(language || 'auto').trim().replace(/_/g, '-').toLowerCase();
  if (!norm) return true;
  if (SUPPORTED_LANGUAGES.has(norm) || BASE_LANGUAGES.has(norm)) return true;
  if (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})+$/.test(norm)) {
    return BASE_LANGUAGES.has(norm.split('-')[0]);
  }
  return false;
}

export function canRequestCardTts(clip) {
  const text = String(clip?.text || '').trim();
  if (!text || text.length > MAX_TTS_CHARS) return false;
  return isSupportedCardTtsLanguage(clip?.language || 'auto');
}

export function cardTtsCacheKey(clip, accountScope = '') {
  const scope = String(accountScope || '').trim();
  const lang = String(clip?.language || 'auto').trim().replace(/_/g, '-').toLowerCase() || 'auto';
  const text = String(clip?.text || '').trim().normalize('NFC');
  return scope ? `${scope}\0${lang}\0${text}` : `${lang}\0${text}`;
}

async function persistentCacheUrl(key) {
  if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') {
    return null;
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `https://mopiq.invalid/card-tts-v1/${hex}.mp3`;
}

async function openPersistentCache(storage) {
  const target = storage === undefined
    ? (typeof caches !== 'undefined' ? caches : null)
    : storage;
  if (!target || typeof target.open !== 'function') return null;
  try {
    return await target.open(PERSISTENT_CACHE_NAME);
  } catch {
    return null;
  }
}

function createAbortError() {
  if (typeof DOMException !== 'undefined') {
    return new DOMException('The operation was aborted.', 'AbortError');
  }
  const err = new Error('The operation was aborted.');
  err.name = 'AbortError';
  return err;
}

const activeCaches = new Set();

export async function clearCardTtsCache({ persistentStorage } = {}) {
  for (const cache of activeCaches) {
    try {
      cache.clear();
    } catch {
      // Ignore individual cache teardown failures.
    }
  }
  const target = persistentStorage === undefined
    ? (typeof caches !== 'undefined' ? caches : null)
    : persistentStorage;
  if (!target || typeof target.delete !== 'function') return;
  try {
    await target.delete(PERSISTENT_CACHE_NAME);
  } catch {
    // Cache Storage may be unavailable in private mode.
  }
}

export function createCardTtsCache(fetcher, { persistentStorage, getAccountScope } = {}) {
  const urls = new Map();
  const inFlight = new Map();

  function awaitEntry(key, entry, signal) {
    if (signal?.aborted) {
      return Promise.reject(createAbortError());
    }
    entry.waiters += 1;
    return new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        if (signal && typeof signal.removeEventListener === 'function') {
          signal.removeEventListener('abort', onAbort);
        }
      };
      const onAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        entry.waiters = Math.max(0, entry.waiters - 1);
        if (entry.waiters === 0) {
          if (inFlight.get(key) === entry) {
            inFlight.delete(key);
          }
          entry.controller?.abort();
        }
        reject(createAbortError());
      };
      if (signal && typeof signal.addEventListener === 'function') {
        signal.addEventListener('abort', onAbort, { once: true });
      }
      entry.promise.then(
        (value) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(value);
        },
        (error) => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(error);
        },
      );
    });
  }

  function evictIfNeeded() {
    while (urls.size > MAX_CACHED_CLIPS) {
      const oldestKey = urls.keys().next().value;
      const oldestUrl = urls.get(oldestKey);
      urls.delete(oldestKey);
      if (oldestUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(oldestUrl);
        } catch {
          // Ignore revoke failures.
        }
      }
    }
  }

  async function readPersistentBlob(key) {
    try {
      const [cache, url] = await Promise.all([
        openPersistentCache(persistentStorage),
        persistentCacheUrl(key),
      ]);
      if (!cache || !url) return null;
      const matched = await cache.match(url);
      if (!matched) return null;
      const blob = await matched.blob();
      if (!blob || blob.size === 0) {
        await cache.delete(url);
        return null;
      }
      return blob;
    } catch {
      return null;
    }
  }

  async function writePersistentBlob(key, blob) {
    if (!blob || blob.size === 0) return;
    try {
      const [cache, url] = await Promise.all([
        openPersistentCache(persistentStorage),
        persistentCacheUrl(key),
      ]);
      if (!cache || !url || typeof Response === 'undefined') return;
      await cache.put(
        url,
        new Response(blob, {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg' },
        }),
      );
      if (typeof cache.keys === 'function') {
        const keys = await cache.keys();
        if (keys.length > MAX_PERSISTENT_CLIPS) {
          const excess = keys.slice(0, keys.length - MAX_PERSISTENT_CLIPS);
          await Promise.all(excess.map((req) => cache.delete(req)));
        }
      }
    } catch {
      // Cache Storage is best-effort (private mode / quota exceeded).
    }
  }

  async function resolveAudioUrl(clip, { signal, accountScope } = {}) {
    if (!canRequestCardTts(clip)) {
      const err = new Error('Audio unavailable');
      err.code = 'unsupported';
      throw err;
    }
    if (signal?.aborted) {
      throw createAbortError();
    }
    const resolvedScope = accountScope !== undefined
      ? accountScope
      : (typeof getAccountScope === 'function' ? getAccountScope() : '');
    const key = cardTtsCacheKey(clip, resolvedScope);
    if (urls.has(key)) {
      const hit = urls.get(key);
      // Touch LRU order.
      urls.delete(key);
      urls.set(key, hit);
      if (typeof console !== 'undefined' && typeof console.debug === 'function') {
        console.debug(`[CardTTS] source=local-ram lang=${clip.language || 'auto'}`);
      }
      return hit;
    }
    let entry = inFlight.get(key);
    if (!entry || entry.controller?.signal?.aborted) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const nextEntry = {
        controller,
        waiters: 0,
        promise: null,
      };
      nextEntry.promise = Promise.resolve()
        .then(async () => {
          const persisted = await readPersistentBlob(key);
          if (persisted) {
            if (typeof console !== 'undefined' && typeof console.debug === 'function') {
              console.debug(`[CardTTS] source=local-disk lang=${clip.language || 'auto'} bytes=${persisted.size}`);
            }
            return persisted;
          }
          if (controller?.signal?.aborted) throw createAbortError();
          const fetched = await fetcher(clip.text, clip.language || 'auto', { signal: controller?.signal });
          await writePersistentBlob(key, fetched);
          return fetched;
        })
        .then((blob) => {
          if (controller?.signal?.aborted) throw createAbortError();
          const objectUrl = URL.createObjectURL(blob);
          urls.set(key, objectUrl);
          evictIfNeeded();
          return objectUrl;
        })
        .finally(() => {
          if (inFlight.get(key) === nextEntry) {
            inFlight.delete(key);
          }
        });
      nextEntry.promise.catch(() => {});
      inFlight.set(key, nextEntry);
      entry = nextEntry;
    }
    return awaitEntry(key, entry, signal);
  }

  function clear() {
    for (const entry of inFlight.values()) {
      try {
        entry.controller?.abort();
      } catch {
        // Ignore abort failures.
      }
    }
    inFlight.clear();
    for (const objectUrl of urls.values()) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // Ignore revoke failures.
        }
      }
    }
    urls.clear();
  }

  const handle = {
    resolveAudioUrl,
    clear,
    dispose: () => {
      clear();
      activeCaches.delete(handle);
    },
    size: () => urls.size,
  };
  activeCaches.add(handle);
  return handle;
}
