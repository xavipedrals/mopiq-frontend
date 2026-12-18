export function folderTitle(fullPath, fallback = '') {
  const parts = String(fullPath || '').split('::').map((part) => part.trim()).filter(Boolean);
  return parts[parts.length - 1] || fallback || '';
}

function asDeckEntry(value, key) {
  if (!value || typeof value !== 'object') return null;
  const id = Number(value.id ?? key);
  const fullPath = String(value.name || value.fullPath || '').trim();
  if (!Number.isFinite(id) || !fullPath) return null;
  return {
    id,
    fullPath,
    title: folderTitle(fullPath),
    depth: Math.max(0, fullPath.split('::').length - 1),
  };
}

export function parseDeckFolders(decksJson, fallbackName = '') {
  let raw = decksJson;
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch { raw = {}; }
  }
  raw = raw && typeof raw === 'object' ? raw : {};
  const entries = Array.isArray(raw)
    ? raw.map((value, index) => asDeckEntry(value, index))
    : Object.entries(raw).map(([key, value]) => asDeckEntry(value, key));
  const folders = entries
    .filter(Boolean)
    .sort((a, b) => a.fullPath.localeCompare(b.fullPath, undefined, { sensitivity: 'base' }));
  if (!folders.length && fallbackName) {
    return [{ id: 1, fullPath: fallbackName, title: fallbackName, depth: 0 }];
  }
  return folders;
}

export function isAnkiDefaultFolder(folder) {
  if (!folder) return false;
  return Number(folder.id) === 1 || folder.fullPath === 'Default';
}

export function visibleRootFolders(folders = [], counts = null) {
  const topLevel = folders.filter((folder) => folder.depth === 0);
  if (topLevel.length <= 1) return topLevel;
  const nonDefault = topLevel.filter((folder) => !isAnkiDefaultFolder(folder));
  if (!nonDefault.length) return topLevel;
  return topLevel.filter((folder) => {
    if (!isAnkiDefaultFolder(folder)) return true;
    if (directChildren(folders, folder).length > 0) return true;
    return counts != null && Number(counts[folder.id] || 0) > 0;
  });
}

export function isMultiRootFolders(folders = [], counts = null) {
  return visibleRootFolders(folders, counts).length > 1;
}

export function visibleFolders(folders = [], counts = null, includeIds = []) {
  const visibleRootIds = new Set(visibleRootFolders(folders, counts).map((folder) => folder.id));
  const forced = new Set(
    (includeIds || [])
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id)),
  );
  return folders.filter((folder) => (
    folder.depth > 0 || visibleRootIds.has(folder.id) || forced.has(folder.id)
  ));
}

export function folderHasChildren(folders = [], counts = null) {
  const visible = visibleFolders(folders, counts);
  return visible.length > 1 || visible.some((folder) => folder.fullPath.includes('::'));
}

export function rootFolder(folders = [], counts = null) {
  const roots = visibleRootFolders(folders, counts);
  return roots[0] || folders.find((folder) => folder.depth === 0) || folders[0] || null;
}

export function rootFolderId(folders = [], counts = null) {
  const root = rootFolder(folders, counts);
  return root ? root.id : 1;
}

export function folderById(folders = [], id) {
  const numeric = Number(id);
  return folders.find((folder) => folder.id === numeric) || folders[0] || null;
}

export function findFolder(folders = [], id) {
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return null;
  return folders.find((folder) => folder.id === numeric) || null;
}

export class FolderEditError extends Error {
  constructor(code) {
    super(code);
    this.name = 'FolderEditError';
    this.code = code;
  }
}

export function decksRecord(decksJson) {
  let raw = decksJson;
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch { raw = {}; }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const record = {};
  for (const [key, value] of Object.entries(raw)) {
    const entry = asDeckEntry(value, key);
    if (!entry) continue;
    record[String(entry.id)] = {
      ...(value && typeof value === 'object' ? value : {}),
      id: entry.id,
      name: entry.fullPath,
      conf: value?.conf ?? 1,
      desc: value?.desc ?? '',
    };
  }
  return record;
}

function withRoot(decksJson, deckName = '') {
  const record = decksRecord(decksJson);
  const folders = parseDeckFolders(record, deckName);
  const root = folders.find((folder) => folder.depth === 0);
  if (root && !record[String(root.id)]) {
    record[String(root.id)] = { id: root.id, name: root.fullPath, conf: 1, desc: '' };
  }
  return record;
}

export function directChildren(folders = [], parent) {
  if (!parent) return [];
  const prefix = `${parent.fullPath}::`;
  return folders
    .filter((folder) => folder.depth === parent.depth + 1 && folder.fullPath.startsWith(prefix))
    .sort((a, b) => a.fullPath.localeCompare(b.fullPath, undefined, { sensitivity: 'base' }));
}

export function parentOf(folders = [], folder) {
  if (!folder || folder.depth === 0) return null;
  const parentPath = folder.fullPath.split('::').slice(0, -1).join('::');
  return folders.find((item) => item.fullPath === parentPath) || null;
}

export function folderScopeIds(folders = [], folder, counts = null) {
  if (!folder) return [];
  const prefix = `${folder.fullPath}::`;
  const ids = folders
    .filter((item) => item.id === folder.id || item.fullPath.startsWith(prefix))
    .map((item) => item.id)
    .filter((id) => typeof id === 'number' && Number.isFinite(id));
  if (folder.depth === 0 && !isMultiRootFolders(folders, counts)) ids.push(0);
  return ids;
}

export function folderCardCount(folders = [], folder, counts = {}) {
  if (!folder || !counts) return 0;
  return folderScopeIds(folders, folder, counts)
    .reduce((sum, id) => sum + (Number(counts[id]) || 0), 0);
}

/** Complete imported paths for display without adding rows to the saved deck metadata. */
export function completedFolders(folders) {
  const paths = new Map(folders.map((folder) => [folder.fullPath, folder]));
  for (const folder of folders) {
    const parts = folder.fullPath.split('::');
    for (let depth = 0; depth < parts.length - 1; depth++) {
      const fullPath = parts.slice(0, depth + 1).join('::');
      if (!paths.has(fullPath)) {
        paths.set(fullPath, { id: `missing:${fullPath}`, fullPath, title: folderTitle(fullPath), depth });
      }
    }
  }
  return [...paths.values()].sort((a, b) => a.fullPath.localeCompare(b.fullPath, undefined, { sensitivity: 'base' }));
}

export function flattenFolderRows(folders = [], parent, expandedIds = {}, counts = null) {
  const rows = [];
  function walk(node, depth) {
    const children = node ? directChildren(folders, node) : visibleRootFolders(folders, counts);
    for (const child of children) {
      const hasChildren = directChildren(folders, child).length > 0;
      const expanded = Boolean(expandedIds[child.id]);
      rows.push({ folder: child, depth, hasChildren, expanded });
      if (hasChildren && expanded) walk(child, depth + 1);
    }
  }
  walk(parent, 0);
  return rows;
}

export function buildFilterFolderChoices(folders = [], deckName = '', counts = null, selectedId = '') {
  const forced = selectedId !== '' && selectedId != null ? [selectedId] : [];
  const display = visibleFolders(folders, counts, forced);
  if (isMultiRootFolders(folders, counts)) {
    return [
      { id: '', title: deckName, fullPath: '', depth: 0, isCollectionRoot: true },
      ...display.map((folder) => ({ ...folder, depth: folder.depth + 1, isCollectionRoot: false })),
    ];
  }
  const root = rootFolder(display, counts);
  return [
    { id: '', title: deckName, fullPath: root?.fullPath || deckName, depth: 0, isCollectionRoot: true },
    ...display.filter((folder) => folder.depth > 0).map((folder) => ({ ...folder, isCollectionRoot: false })),
  ];
}

export function normalizeFilterFolderId(folders = [], value = '', counts = null) {
  if (value === '' || value == null) return '';
  const found = folders.find((folder) => String(folder.id) === String(value));
  if (!found) return '';
  if (found.depth === 0 && !isMultiRootFolders(folders, counts)) return '';
  return found.id;
}

export function folderCanAddChild(folder) {
  if (!folder) return false;
  return folder.fullPath.split('::').length <= 2;
}

function cleanFolderName(rawName) {
  const name = String(rawName || '').trim();
  if (!name) throw new FolderEditError('empty');
  if (name.includes('::')) throw new FolderEditError('invalid');
  return name;
}

function nextFolderId(folders) {
  const maxId = folders.reduce((max, folder) => Math.max(max, folder.id), 0);
  let id = Math.max(Date.now(), maxId + 1);
  const used = new Set(folders.map((folder) => folder.id));
  while (used.has(id) || id <= 0) id += 1;
  return id;
}

export function addFolder(decksJson, parentFullPath, rawName, deckName = '') {
  const name = cleanFolderName(rawName);
  const record = withRoot(decksJson, deckName);
  const folders = parseDeckFolders(record, deckName);
  let fullPath;
  if (parentFullPath == null || parentFullPath === '') {
    fullPath = name;
  } else {
    const parent = folders.find((folder) => folder.fullPath === parentFullPath);
    if (!parent) throw new FolderEditError('path');
    if (!folderCanAddChild(parent)) throw new FolderEditError('depth');
    fullPath = `${parent.fullPath}::${name}`;
  }
  if (folders.some((folder) => folder.fullPath === fullPath)) throw new FolderEditError('exists');
  const id = nextFolderId(folders);
  return {
    ...record,
    [String(id)]: { id, name: fullPath, conf: 1, desc: '' },
  };
}

export function renameFolder(decksJson, folderId, rawName, deckName = '', counts = null) {
  const name = cleanFolderName(rawName);
  const record = withRoot(decksJson, deckName);
  const folders = parseDeckFolders(record, deckName);
  const current = findFolder(folders, folderId);
  if (!current || (current.depth === 0 && !isMultiRootFolders(folders, counts))) {
    throw new FolderEditError('path');
  }
  const parentPath = current.fullPath.split('::').slice(0, -1).join('::');
  const nextPath = parentPath ? `${parentPath}::${name}` : name;
  if (folders.some((folder) => folder.fullPath === nextPath && folder.id !== current.id)) {
    throw new FolderEditError('exists');
  }
  const oldPrefix = current.fullPath;
  const updated = {};
  for (const [key, value] of Object.entries(record)) {
    const path = String(value.name || '');
    let renamed = path;
    if (path === oldPrefix) renamed = nextPath;
    else if (path.startsWith(`${oldPrefix}::`)) renamed = nextPath + path.slice(oldPrefix.length);
    updated[key] = { ...value, name: renamed };
  }
  return updated;
}

export function deleteFolder(decksJson, folderId, counts = {}, deckName = '') {
  const record = withRoot(decksJson, deckName);
  const folders = parseDeckFolders(record, deckName);
  const current = findFolder(folders, folderId);
  if (!current || (current.depth === 0 && !isMultiRootFolders(folders, counts))) {
    throw new FolderEditError('path');
  }
  const hasChildren = folders.some((folder) => folder.fullPath.startsWith(`${current.fullPath}::`));
  if (hasChildren || Number(counts[current.id] || 0) > 0) throw new FolderEditError('content');
  const next = { ...record };
  delete next[String(current.id)];
  return next;
}

export function sharedDeckIdFromExtra(extra = {}) {
  const value = extra.sharedDeckId || extra.shared_deck_id || '';
  return String(value || '').trim();
}
