const STORAGE_PROBE_KEY = '__mopiq_auth_storage_probe__';
export const DEFAULT_SUPABASE_AUTH_STORAGE_KEY = 'mopiq-supabase-auth';

export function firebaseLocalAuthKey(apiKey, appName = '[DEFAULT]') {
  return `firebase:authUser:${apiKey}:${appName}`;
}

function defaultLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function hasDefaultIndexedDB() {
  try {
    return typeof globalThis.indexedDB !== 'undefined' && globalThis.indexedDB !== null;
  } catch {
    return false;
  }
}

export function isLocalStorageWritable(storage = defaultLocalStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_PROBE_KEY, '1');
    storage.removeItem(STORAGE_PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Decides whether to append Firebase's `indexedDBLocalPersistence` as a
 * trailing one-time migration source behind `browserLocalPersistence`.
 *
 * Fixes MOPIQ-WEB-4 / MOPIQ-WEB-5 / MOPIQ-WEB-6 / MOPIQ-WEB-7 / MOPIQ-WEB-F:
 * Firebase's default `getAuth()` selects `indexedDBLocalPersistence` first,
 * starting an unguarded 800ms IndexedDB poller on every page (including
 * anonymous `/` and `/shared/*` visits) that throws unhandled `DOMException`s
 * when Safari/WebKit suspends, evicts, or aborts IndexedDB—or throws
 * `ReferenceError: indexedDB is not defined` in restricted environments.
 *
 * Putting `browserLocalPersistence` first and appending
 * `indexedDBLocalPersistence` only when `localStorage` is writable, `indexedDB`
 * exists, no Firebase user is in `localStorage` yet, and a Mopiq Supabase
 * session exists in `localStorage` lets Firebase's `PersistenceUserManager`
 * migrate existing signed-in users seamlessly to `localStorage` without ever
 * selecting `IndexedDBLocalPersistence` or starting its poller.
 */
export function shouldIncludeIndexedDBMigration({
  apiKey,
  appName = '[DEFAULT]',
  supabaseStorageKey = DEFAULT_SUPABASE_AUTH_STORAGE_KEY,
  storage = defaultLocalStorage(),
  hasIndexedDB = hasDefaultIndexedDB(),
} = {}) {
  if (!hasIndexedDB || !apiKey) return false;
  if (!isLocalStorageWritable(storage)) return false;
  try {
    if (storage.getItem(firebaseLocalAuthKey(apiKey, appName))) {
      return false;
    }
    const existingSupabaseSession = storage.getItem(supabaseStorageKey);
    return Boolean(existingSupabaseSession && existingSupabaseSession.trim());
  } catch {
    return false;
  }
}

export function selectFirebaseAuthPersistence({
  localPersistence,
  sessionPersistence,
  indexedDBPersistence,
  apiKey,
  appName = '[DEFAULT]',
  supabaseStorageKey = DEFAULT_SUPABASE_AUTH_STORAGE_KEY,
  storage = defaultLocalStorage(),
  hasIndexedDB = hasDefaultIndexedDB(),
}) {
  const persistences = [localPersistence, sessionPersistence];
  if (
    indexedDBPersistence
    && shouldIncludeIndexedDBMigration({
      apiKey,
      appName,
      supabaseStorageKey,
      storage,
      hasIndexedDB,
    })
  ) {
    persistences.push(indexedDBPersistence);
  }
  return persistences;
}
