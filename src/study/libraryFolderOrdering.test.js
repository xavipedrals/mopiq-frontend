import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canMoveLibraryFolder,
  computeFolderLastUpdatedMap,
  defaultLibraryFolderOrderingPreferences,
  isDefaultLibraryFolderOrderingPreferences,
  loadLibraryFolderOrderingPreferences,
  moveLibraryFolder,
  moveLibraryFolderByOffset,
  normalizeLibraryFolderOrderingPreferences,
  removeLibraryFolderOrdering,
  saveLibraryFolderOrderingPreferences,
  setLibraryFolderSortMode,
  sortLibraryFolders,
  toggleLibraryFolderPin,
  touchLibraryFolder,
} from './libraryFolderOrdering.js';
import { folderForDeck, parseLibrarySnapshot } from './libraryOrganization.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
  };
}

test('folder ordering modes, pinning, drag cross-boundary, and custom persistence (mirrors iOS LibraryOrganizationTests)', () => {
  const folders = [
    { id: 'bio', name: 'Biology', createdAt: 10 },
    { id: 'spa', name: 'Spanish', createdAt: 20 },
    { id: 'chem', name: 'Chemistry', createdAt: 30 },
    { id: 'ch10', name: 'Chapter 10', createdAt: 40 },
    { id: 'ch2', name: 'Chapter 2', createdAt: 50 },
  ];

  // Default custom mode preserves createdAt ascending order.
  let prefs = defaultLibraryFolderOrderingPreferences();
  assert.equal(isDefaultLibraryFolderOrderingPreferences(prefs), true);
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['bio', 'spa', 'chem', 'ch10', 'ch2'],
  );

  // Pinning moves pinned folder to the top while preserving custom order.
  ({ preferences: prefs } = toggleLibraryFolderPin('chem', folders, prefs));
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['chem', 'bio', 'spa', 'ch10', 'ch2'],
  );

  // Dragging unpinned onto unpinned reorders inside unpinned section.
  let res = moveLibraryFolder('ch2', 'bio', true, folders, prefs);
  assert.equal(res.changed, true);
  prefs = res.preferences;
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['chem', 'bio', 'ch2', 'spa', 'ch10'],
  );

  // Dragging unpinned onto a pinned folder adopts pin state and places it there.
  res = moveLibraryFolder('bio', 'chem', false, folders, prefs);
  assert.equal(res.changed, true);
  prefs = res.preferences;
  assert.equal(prefs.pinnedIds.includes('bio'), true);
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['bio', 'chem', 'ch2', 'spa', 'ch10'],
  );

  // Dragging pinned onto an unpinned folder unpins it and places it there.
  res = moveLibraryFolder('bio', 'spa', true, folders, prefs);
  assert.equal(res.changed, true);
  prefs = res.preferences;
  assert.equal(prefs.pinnedIds.includes('bio'), false);
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['chem', 'ch2', 'spa', 'bio', 'ch10'],
  );

  // Move up/down stays within the folder's pinned/unpinned section.
  const currentVisible = sortLibraryFolders(folders, prefs);
  assert.equal(canMoveLibraryFolder('chem', 1, currentVisible, prefs.pinnedIds), false);
  assert.equal(canMoveLibraryFolder('chem', -1, currentVisible, prefs.pinnedIds), false);
  assert.equal(canMoveLibraryFolder('ch2', -1, currentVisible, prefs.pinnedIds), false);
  assert.equal(canMoveLibraryFolder('bio', -1, currentVisible, prefs.pinnedIds), true);

  res = moveLibraryFolderByOffset('bio', -1, folders, prefs);
  assert.equal(res.changed, true);
  prefs = res.preferences;
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['chem', 'ch2', 'bio', 'spa', 'ch10'],
  );

  // Switching to Name (A–Z) uses natural numeric sorting without erasing custom order.
  ({ preferences: prefs } = setLibraryFolderSortMode('name', prefs));
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['bio', 'ch2', 'ch10', 'chem', 'spa'],
  );

  // Switching to Last updated blends member deck activity, folder touches, and createdAt fallback.
  ({ preferences: prefs } = setLibraryFolderSortMode('lastUpdated', prefs));
  ({ preferences: prefs } = touchLibraryFolder('spa', prefs, 500));
  const lastUpdated = sortLibraryFolders(folders, prefs, { bio: 900, chem: 200 });
  assert.deepEqual(lastUpdated.map((f) => f.id), ['bio', 'spa', 'chem', 'ch2', 'ch10']);

  // Switching to Date created restores strict creation order.
  ({ preferences: prefs } = setLibraryFolderSortMode('created', prefs));
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['bio', 'spa', 'chem', 'ch10', 'ch2'],
  );

  // Returning to Custom restores exact custom order and pins.
  ({ preferences: prefs } = setLibraryFolderSortMode('custom', prefs));
  assert.deepEqual(
    sortLibraryFolders(folders, prefs).map((f) => f.id),
    ['chem', 'ch2', 'bio', 'spa', 'ch10'],
  );

  // Removing a deleted folder cleans up order, pins, and updatedAt.
  ({ preferences: prefs } = removeLibraryFolderOrdering('chem', prefs));
  assert.equal(prefs.pinnedIds.includes('chem'), false);
  assert.equal(prefs.customOrder.includes('chem'), false);
});

test('per-account persistence isolates accounts and handles corrupt storage', () => {
  const storage = createMemoryStorage();
  const folders = [
    { id: 'f1', name: 'One', createdAt: 10 },
    { id: 'f2', name: 'Two', createdAt: 20 },
  ];

  let prefsA = defaultLibraryFolderOrderingPreferences();
  ({ preferences: prefsA } = toggleLibraryFolderPin('f2', folders, prefsA));
  ({ preferences: prefsA } = setLibraryFolderSortMode('name', prefsA));
  saveLibraryFolderOrderingPreferences('user-a', prefsA, storage);

  const loadedA = loadLibraryFolderOrderingPreferences('user-a', storage);
  assert.equal(loadedA.sortMode, 'name');
  assert.deepEqual(loadedA.pinnedIds, ['f2']);

  const loadedB = loadLibraryFolderOrderingPreferences('user-b', storage);
  assert.equal(loadedB.sortMode, 'custom');
  assert.deepEqual(loadedB.pinnedIds, []);

  storage.setItem('library_folder_ordering_v1.corrupt', '{not-json');
  const recovered = loadLibraryFolderOrderingPreferences('corrupt', storage);
  assert.equal(isDefaultLibraryFolderOrderingPreferences(recovered), true);

  const normalized = normalizeLibraryFolderOrderingPreferences({
    sortMode: 'invalid',
    customOrder: ['a', 'a', 123, 'b'],
    pinnedIds: ['b', 'b', null],
    folderUpdatedAt: { a: 100, bad: -5, nan: 'nope' },
  });
  assert.deepEqual(normalized, {
    sortMode: 'custom',
    customOrder: ['a', 'b'],
    pinnedIds: ['b'],
    folderUpdatedAt: { a: 100 },
  });
});

test('computeFolderLastUpdatedMap picks latest member deck activity per folder', () => {
  const snapshot = parseLibrarySnapshot({
    folders: [
      { id: 'f1', name: 'Biology', createdAt: 100, deleted: false, version: 1, lastMutationId: 'm1' },
      { id: 'f2', name: 'Spanish', createdAt: 200, deleted: false, version: 1, lastMutationId: 'm2' },
    ],
    assignments: [
      { deckId: 'd1', folderId: 'f1', version: 1, lastMutationId: 'a1' },
      { deckId: 'd2', folderId: 'f1', version: 1, lastMutationId: 'a2' },
      { deckId: 'd3', folderId: 'f2', version: 1, lastMutationId: 'a3' },
    ],
  });
  const decks = [
    { id: 'd1', createdAt: '2026-01-01T00:00:00Z', lastUsedAt: '2026-05-01T00:00:00Z' },
    { id: 'd2', createdAt: '2026-06-01T00:00:00Z', lastUsedAt: null },
    { id: 'd3', createdAt: '2026-02-01T00:00:00Z', lastUsedAt: null },
  ];
  const map = computeFolderLastUpdatedMap(decks, snapshot, folderForDeck);
  assert.equal(map.f1, Date.parse('2026-06-01T00:00:00Z') / 1000);
  assert.equal(map.f2, Date.parse('2026-02-01T00:00:00Z') / 1000);
});
