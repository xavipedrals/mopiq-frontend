import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SUPABASE_AUTH_STORAGE_KEY,
  firebaseLocalAuthKey,
  isLocalStorageWritable,
  selectFirebaseAuthPersistence,
  shouldIncludeIndexedDBMigration,
} from './authPersistence.js';

function createMemoryStorage(initial = {}, { throwOnWrite = false, throwOnRead = false } = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      if (throwOnRead) throw new Error('storage read blocked');
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (throwOnWrite) throw new Error('storage write blocked');
      map.set(key, String(value));
    },
    removeItem(key) {
      if (throwOnWrite) throw new Error('storage write blocked');
      map.delete(key);
    },
  };
}

const LOCAL = { id: 'browserLocalPersistence' };
const SESSION = { id: 'browserSessionPersistence' };
const IDB = { id: 'indexedDBLocalPersistence' };
const API_KEY = 'synthetic-api-key';

test('MOPIQ-WEB-4/6/7/F: anonymous visitors omit indexedDBLocalPersistence so IDB polling never starts', () => {
  const storage = createMemoryStorage();
  const persistences = selectFirebaseAuthPersistence({
    localPersistence: LOCAL,
    sessionPersistence: SESSION,
    indexedDBPersistence: IDB,
    apiKey: API_KEY,
    storage,
    hasIndexedDB: true,
  });
  assert.deepEqual(persistences, [LOCAL, SESSION]);
});

test('MOPIQ-WEB-5: environments without indexedDB omit indexedDBLocalPersistence even when Supabase session exists', () => {
  const storage = createMemoryStorage({
    [DEFAULT_SUPABASE_AUTH_STORAGE_KEY]: '{"access_token":"synthetic"}',
  });
  const persistences = selectFirebaseAuthPersistence({
    localPersistence: LOCAL,
    sessionPersistence: SESSION,
    indexedDBPersistence: IDB,
    apiKey: API_KEY,
    storage,
    hasIndexedDB: false,
  });
  assert.deepEqual(persistences, [LOCAL, SESSION]);
});

test('existing signed-in user with Supabase session and no localStorage Firebase user appends indexedDBLocalPersistence as trailing migration source', () => {
  const storage = createMemoryStorage({
    [DEFAULT_SUPABASE_AUTH_STORAGE_KEY]: '{"access_token":"synthetic"}',
  });
  const persistences = selectFirebaseAuthPersistence({
    localPersistence: LOCAL,
    sessionPersistence: SESSION,
    indexedDBPersistence: IDB,
    apiKey: API_KEY,
    storage,
    hasIndexedDB: true,
  });
  assert.deepEqual(persistences, [LOCAL, SESSION, IDB]);
});

test('already-migrated user with localStorage Firebase auth key never includes indexedDBLocalPersistence again', () => {
  const storage = createMemoryStorage({
    [DEFAULT_SUPABASE_AUTH_STORAGE_KEY]: '{"access_token":"synthetic"}',
    [firebaseLocalAuthKey(API_KEY)]: '{"uid":"synthetic-user"}',
  });
  const persistences = selectFirebaseAuthPersistence({
    localPersistence: LOCAL,
    sessionPersistence: SESSION,
    indexedDBPersistence: IDB,
    apiKey: API_KEY,
    storage,
    hasIndexedDB: true,
  });
  assert.deepEqual(persistences, [LOCAL, SESSION]);
});

test('non-writable localStorage never includes indexedDBLocalPersistence (prevents falling back to buggy IDB poller)', () => {
  const storage = createMemoryStorage(
    { [DEFAULT_SUPABASE_AUTH_STORAGE_KEY]: '{"access_token":"synthetic"}' },
    { throwOnWrite: true },
  );
  assert.equal(isLocalStorageWritable(storage), false);
  assert.equal(
    shouldIncludeIndexedDBMigration({
      apiKey: API_KEY,
      storage,
      hasIndexedDB: true,
    }),
    false,
  );
  const persistences = selectFirebaseAuthPersistence({
    localPersistence: LOCAL,
    sessionPersistence: SESSION,
    indexedDBPersistence: IDB,
    apiKey: API_KEY,
    storage,
    hasIndexedDB: true,
  });
  assert.deepEqual(persistences, [LOCAL, SESSION]);
});

test('respects custom staging supabaseStorageKey and custom Firebase appName', () => {
  const storage = createMemoryStorage({
    'mopiq-staging-supabase-auth': '{"access_token":"synthetic"}',
  });
  assert.equal(
    shouldIncludeIndexedDBMigration({
      apiKey: API_KEY,
      appName: 'custom-app',
      supabaseStorageKey: 'mopiq-staging-supabase-auth',
      storage,
      hasIndexedDB: true,
    }),
    true,
  );
  storage.setItem(firebaseLocalAuthKey(API_KEY, 'custom-app'), '{"uid":"synthetic-user"}');
  assert.equal(
    shouldIncludeIndexedDBMigration({
      apiKey: API_KEY,
      appName: 'custom-app',
      supabaseStorageKey: 'mopiq-staging-supabase-auth',
      storage,
      hasIndexedDB: true,
    }),
    false,
  );
});
