// Pure Library Folder sorting, pinning, custom ordering, and per-account persistence.
// Mirrors iOS LibraryFolderOrdering.swift (releases/2.3.5 @ 61ee5d3d).

export const LIBRARY_FOLDER_SORT_MODES = ['custom', 'name', 'lastUpdated', 'created'];
export const FOLDER_ORDERING_STORAGE_PREFIX = 'library_folder_ordering_v1.';

const naturalNameCollator = typeof Intl !== 'undefined' && typeof Intl.Collator === 'function'
  ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
  : null;

function compareNaturalName(a, b) {
  const left = String(a || '');
  const right = String(b || '');
  if (naturalNameCollator) {
    return naturalNameCollator.compare(left, right);
  }
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
}

function fallbackCreatedOrder(lhs, rhs) {
  const leftCreated = Number(lhs?.createdAt) || 0;
  const rightCreated = Number(rhs?.createdAt) || 0;
  if (leftCreated !== rightCreated) {
    return leftCreated - rightCreated;
  }
  return String(lhs?.id || '').localeCompare(String(rhs?.id || ''));
}

export function defaultLibraryFolderOrderingPreferences() {
  return {
    sortMode: 'custom',
    customOrder: [],
    pinnedIds: [],
    folderUpdatedAt: {},
  };
}

export function normalizeLibraryFolderOrderingPreferences(raw) {
  if (!raw || typeof raw !== 'object') {
    return defaultLibraryFolderOrderingPreferences();
  }
  const sortMode = LIBRARY_FOLDER_SORT_MODES.includes(raw.sortMode) ? raw.sortMode : 'custom';

  const customOrder = [];
  const seenOrder = new Set();
  if (Array.isArray(raw.customOrder)) {
    for (const item of raw.customOrder) {
      if (typeof item === 'string' && item && !seenOrder.has(item)) {
        seenOrder.add(item);
        customOrder.push(item);
      }
    }
  }

  const pinnedIds = [];
  const seenPinned = new Set();
  if (Array.isArray(raw.pinnedIds)) {
    for (const item of raw.pinnedIds) {
      if (typeof item === 'string' && item && !seenPinned.has(item)) {
        seenPinned.add(item);
        pinnedIds.push(item);
      }
    }
  }

  const folderUpdatedAt = {};
  if (raw.folderUpdatedAt && typeof raw.folderUpdatedAt === 'object' && !Array.isArray(raw.folderUpdatedAt)) {
    for (const [id, value] of Object.entries(raw.folderUpdatedAt)) {
      const num = Number(value);
      if (id && Number.isFinite(num) && num > 0) {
        folderUpdatedAt[id] = num;
      }
    }
  }

  return { sortMode, customOrder, pinnedIds, folderUpdatedAt };
}

export function isDefaultLibraryFolderOrderingPreferences(preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  return (
    prefs.sortMode === 'custom'
    && prefs.customOrder.length === 0
    && prefs.pinnedIds.length === 0
    && Object.keys(prefs.folderUpdatedAt).length === 0
  );
}

export function effectiveFolderLastUpdated(folder, preferences, folderLastUpdated = {}) {
  const id = String(folder?.id || '');
  const deckTs = Number(folderLastUpdated?.[id]) || 0;
  const touchedTs = Number(preferences?.folderUpdatedAt?.[id]) || 0;
  const createdTs = Number(folder?.createdAt) || 0;
  return Math.max(deckTs, touchedTs, createdTs);
}

function sortCustom(folders, preferences) {
  const pinnedSet = new Set(preferences.pinnedIds);
  const rank = new Map();
  preferences.customOrder.forEach((id, index) => rank.set(id, index));

  return folders.slice().sort((lhs, rhs) => {
    const lhsPinned = pinnedSet.has(lhs.id);
    const rhsPinned = pinnedSet.has(rhs.id);
    if (lhsPinned !== rhsPinned) return lhsPinned ? -1 : 1;

    const leftRank = rank.has(lhs.id) ? rank.get(lhs.id) : null;
    const rightRank = rank.has(rhs.id) ? rank.get(rhs.id) : null;
    if (leftRank !== null && rightRank !== null && leftRank !== rightRank) {
      return leftRank - rightRank;
    }
    if (leftRank !== null && rightRank === null) return -1;
    if (leftRank === null && rightRank !== null) return 1;
    return fallbackCreatedOrder(lhs, rhs);
  });
}

function sortByName(folders) {
  return folders.slice().sort((lhs, rhs) => {
    const cmp = compareNaturalName(lhs.name, rhs.name);
    return cmp === 0 ? fallbackCreatedOrder(lhs, rhs) : cmp;
  });
}

function sortByLastUpdated(folders, preferences, folderLastUpdated) {
  return folders.slice().sort((lhs, rhs) => {
    const lhsDate = effectiveFolderLastUpdated(lhs, preferences, folderLastUpdated);
    const rhsDate = effectiveFolderLastUpdated(rhs, preferences, folderLastUpdated);
    if (lhsDate !== rhsDate) return rhsDate - lhsDate;
    const cmp = compareNaturalName(lhs.name, rhs.name);
    return cmp === 0 ? String(lhs.id).localeCompare(String(rhs.id)) : cmp;
  });
}

export function sortLibraryFolders(folders, preferences, folderLastUpdated = {}) {
  const list = Array.isArray(folders) ? folders : [];
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  switch (prefs.sortMode) {
    case 'name':
      return sortByName(list);
    case 'lastUpdated':
      return sortByLastUpdated(list, prefs, folderLastUpdated);
    case 'created':
      return list.slice().sort(fallbackCreatedOrder);
    case 'custom':
    default:
      return sortCustom(list, prefs);
  }
}

function ensureCustomOrderInitialized(activeFolders, prefs) {
  const visibleIds = sortCustom(activeFolders, prefs).map((f) => f.id);
  const activeSet = new Set(visibleIds);
  const merged = prefs.customOrder.filter((id) => activeSet.has(id));
  const mergedSet = new Set(merged);
  for (const id of visibleIds) {
    if (!mergedSet.has(id)) {
      merged.push(id);
      mergedSet.add(id);
    }
  }
  return {
    ...prefs,
    customOrder: merged,
  };
}

function preferencesEqual(a, b) {
  if (a.sortMode !== b.sortMode) return false;
  if (a.customOrder.length !== b.customOrder.length) return false;
  for (let i = 0; i < a.customOrder.length; i += 1) {
    if (a.customOrder[i] !== b.customOrder[i]) return false;
  }
  if (a.pinnedIds.length !== b.pinnedIds.length) return false;
  const setA = new Set(a.pinnedIds);
  for (const id of b.pinnedIds) {
    if (!setA.has(id)) return false;
  }
  const keysA = Object.keys(a.folderUpdatedAt);
  const keysB = Object.keys(b.folderUpdatedAt);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (a.folderUpdatedAt[key] !== b.folderUpdatedAt[key]) return false;
  }
  return true;
}

export function setLibraryFolderSortMode(sortMode, preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (!LIBRARY_FOLDER_SORT_MODES.includes(sortMode) || prefs.sortMode === sortMode) {
    return { preferences: prefs, changed: false };
  }
  return {
    preferences: { ...prefs, sortMode },
    changed: true,
  };
}

export function toggleLibraryFolderPin(folderId, activeFolders, preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (!Array.isArray(activeFolders) || !activeFolders.some((f) => f.id === folderId)) {
    return { preferences: prefs, changed: false };
  }
  const next = ensureCustomOrderInitialized(activeFolders, prefs);
  const pinned = new Set(next.pinnedIds);
  if (pinned.has(folderId)) {
    pinned.delete(folderId);
  } else {
    pinned.add(folderId);
  }
  const updated = {
    ...next,
    pinnedIds: Array.from(pinned),
  };
  return { preferences: updated, changed: !preferencesEqual(prefs, updated) };
}

export function moveLibraryFolder(sourceId, targetId, insertAfter, activeFolders, preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (
    !sourceId
    || !targetId
    || sourceId === targetId
    || !Array.isArray(activeFolders)
    || !activeFolders.some((f) => f.id === sourceId)
    || !activeFolders.some((f) => f.id === targetId)
  ) {
    return { preferences: prefs, changed: false };
  }

  const initialized = ensureCustomOrderInitialized(activeFolders, prefs);
  const pinned = new Set(initialized.pinnedIds);
  if (pinned.has(targetId)) {
    pinned.add(sourceId);
  } else {
    pinned.delete(sourceId);
  }

  const order = initialized.customOrder.filter((id) => id !== sourceId);
  const targetIndex = order.indexOf(targetId);
  if (targetIndex < 0) {
    return { preferences: prefs, changed: false };
  }
  const insertionIndex = insertAfter ? targetIndex + 1 : targetIndex;
  order.splice(Math.min(insertionIndex, order.length), 0, sourceId);

  const updated = {
    ...initialized,
    customOrder: order,
    pinnedIds: Array.from(pinned),
  };
  return { preferences: updated, changed: !preferencesEqual(prefs, updated) };
}

export function canMoveLibraryFolder(folderId, offset, visibleFolders, pinnedIds) {
  if (!offset || !Array.isArray(visibleFolders)) return false;
  const pinned = pinnedIds instanceof Set ? pinnedIds : new Set(pinnedIds || []);
  const isPinned = pinned.has(folderId);
  const section = visibleFolders.filter((f) => pinned.has(f.id) === isPinned);
  const idx = section.findIndex((f) => f.id === folderId);
  if (idx < 0) return false;
  const destination = idx + offset;
  return destination >= 0 && destination < section.length;
}

export function moveLibraryFolderByOffset(folderId, offset, activeFolders, preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (!offset || !Array.isArray(activeFolders)) {
    return { preferences: prefs, changed: false };
  }
  const ordered = sortCustom(activeFolders, prefs);
  const pinned = new Set(prefs.pinnedIds);
  const isPinned = pinned.has(folderId);
  const section = ordered.filter((f) => pinned.has(f.id) === isPinned);
  const idx = section.findIndex((f) => f.id === folderId);
  if (idx < 0) return { preferences: prefs, changed: false };
  const destination = idx + offset;
  if (destination < 0 || destination >= section.length) {
    return { preferences: prefs, changed: false };
  }
  const targetId = section[destination].id;
  return moveLibraryFolder(folderId, targetId, offset > 0, activeFolders, prefs);
}

export function touchLibraryFolder(folderId, preferences, timestampSeconds = Date.now() / 1000) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (!folderId || !Number.isFinite(timestampSeconds) || timestampSeconds <= 0) {
    return { preferences: prefs, changed: false };
  }
  const prev = Number(prefs.folderUpdatedAt[folderId]) || 0;
  const nextTs = Math.max(prev, timestampSeconds);
  if (nextTs === prev) {
    return { preferences: prefs, changed: false };
  }
  return {
    preferences: {
      ...prefs,
      folderUpdatedAt: {
        ...prefs.folderUpdatedAt,
        [folderId]: nextTs,
      },
    },
    changed: true,
  };
}

export function removeLibraryFolderOrdering(folderId, preferences) {
  const prefs = normalizeLibraryFolderOrderingPreferences(preferences);
  if (!folderId) return { preferences: prefs, changed: false };
  const nextOrder = prefs.customOrder.filter((id) => id !== folderId);
  const nextPinned = prefs.pinnedIds.filter((id) => id !== folderId);
  const nextUpdatedAt = { ...prefs.folderUpdatedAt };
  delete nextUpdatedAt[folderId];
  const updated = {
    ...prefs,
    customOrder: nextOrder,
    pinnedIds: nextPinned,
    folderUpdatedAt: nextUpdatedAt,
  };
  return { preferences: updated, changed: !preferencesEqual(prefs, updated) };
}

function parseDeckEpochSeconds(value) {
  if (value == null) return 0;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return value > 1e12 ? value / 1000 : value;
  }
  if (typeof value === 'string' && value.trim()) {
    const ms = Date.parse(value);
    return Number.isFinite(ms) && ms > 0 ? ms / 1000 : 0;
  }
  return 0;
}

export function computeFolderLastUpdatedMap(decks, snapshot, folderForDeckFn) {
  const latest = {};
  if (!Array.isArray(decks) || !snapshot || typeof folderForDeckFn !== 'function') {
    return latest;
  }
  for (const deck of decks) {
    const folder = folderForDeckFn(snapshot, deck);
    if (!folder?.id) continue;
    const epoch = Math.max(
      parseDeckEpochSeconds(deck.lastUsedAt),
      parseDeckEpochSeconds(deck.createdAt),
    );
    if (epoch > 0) {
      latest[folder.id] = Math.max(latest[folder.id] || 0, epoch);
    }
  }
  return latest;
}

export function folderOrderingStorageKey(account) {
  return `${FOLDER_ORDERING_STORAGE_PREFIX}${account || 'guest'}`;
}

export function loadLibraryFolderOrderingPreferences(account, storage = globalThis.localStorage) {
  try {
    if (!storage || typeof storage.getItem !== 'function') {
      return defaultLibraryFolderOrderingPreferences();
    }
    const raw = storage.getItem(folderOrderingStorageKey(account));
    if (!raw) return defaultLibraryFolderOrderingPreferences();
    return normalizeLibraryFolderOrderingPreferences(JSON.parse(raw));
  } catch {
    return defaultLibraryFolderOrderingPreferences();
  }
}

export function saveLibraryFolderOrderingPreferences(account, preferences, storage = globalThis.localStorage) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return false;
    const normalized = normalizeLibraryFolderOrderingPreferences(preferences);
    storage.setItem(folderOrderingStorageKey(account), JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}
