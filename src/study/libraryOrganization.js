// Pure top-level Library Folders domain logic, snapshot normalization, search,
// and mutation client — mirrors Android LibraryOrganization.kt / LibraryController.kt
// and iOS LibraryOrganizationSnapshot.swift against the existing Supabase RPCs.

export const LIBRARY_FOLDER_COLORS = [
  { id: 'sky', hex: '#E0F2FE' },
  { id: 'amber', hex: '#FEF3C7' },
  { id: 'peach', hex: '#FBE8D7' },
  { id: 'indigo', hex: '#E0E7FF' },
  { id: 'teal', hex: '#CCFBF1' },
  { id: 'gold', hex: '#FEE3B8' },
  { id: 'purple', hex: '#E7CBF5' },
  { id: 'lime', hex: '#ECFCCB' },
  { id: 'green', hex: '#DCFCE7' },
  { id: 'red', hex: '#FEE2E2' },
  { id: 'orange', hex: '#FFEDD5' },
  { id: 'pink', hex: '#FCE7F3' },
  { id: 'olive', hex: '#F2F7D9' },
];

export const LIBRARY_COLOR_MAP = new Map(LIBRARY_FOLDER_COLORS.map(c => [c.id, c.hex]));

export const LIBRARY_EMOJI_SUGGESTIONS = [
  '📚', '📝', '🧠', '🩺', '🧬', '🧪',
  '⚖️', '🧮', '💻', '🌍', '🗣️', '🏛️',
  '🎵', '🎨', '💼', '📖', '🎓',
];

export const DEFAULT_FOLDER_EMOJI = '📚';
export const DEFAULT_FOLDER_COLOR = 'sky';
export const MAX_FOLDER_NAME_LENGTH = 80;

export function libraryColorHex(colorId) {
  return LIBRARY_COLOR_MAP.get(colorId) || '#F2F7D9';
}

export function isValidFolderColor(value) {
  return typeof value === 'string' && LIBRARY_COLOR_MAP.has(value);
}

export function isValidFolderEmoji(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  if (new TextEncoder().encode(value).length > 64) return false;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segments = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)];
    if (segments.length !== 1) return false;
  }
  const hasEmoji = Array.from(value).some(scalar => (
    /\p{Emoji_Presentation}/u.test(scalar)
    || (/\p{Emoji}/u.test(scalar) && scalar.codePointAt(0) > 0x7f)
    || scalar === '\u20E3'
  ));
  const allAllowedScalars = Array.from(value).every(scalar => {
    const cp = scalar.codePointAt(0);
    return /\p{Emoji}/u.test(scalar)
      || scalar === '\u200D'
      || scalar === '\uFE0F'
      || scalar === '\u20E3'
      || (cp >= 0xE0020 && cp <= 0xE007F);
  });
  return hasEmoji && allAllowedScalars;
}

export function normalizeFolderName(raw) {
  return String(raw || '').trim();
}

export function isValidFolderName(raw) {
  const name = normalizeFolderName(raw);
  const count = Array.from(name).length;
  return count >= 1 && count <= MAX_FOLDER_NAME_LENGTH;
}

export function librarySearchKey(value) {
  return String(value || '')
    .trim()
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase();
}

export function deckLibraryKeys(deck) {
  const keys = [];
  if (deck?.firebaseId && String(deck.firebaseId).trim()) {
    keys.push(String(deck.firebaseId).trim());
  }
  if (deck?.id != null && String(deck.id).trim()) {
    const id = String(deck.id).trim();
    if (!keys.includes(id)) keys.push(id);
  }
  return keys;
}

export function folderNeedsAppearance(folder) {
  return Boolean(folder && (folder.emojiPending || folder.backgroundColorPending));
}

export function folderManualAppearance(folder) {
  if (!folder || folder.emojiPending || folder.backgroundColorPending) return null;
  if (typeof folder.emoji === 'string' && isValidFolderColor(folder.backgroundColor)) {
    return { emoji: folder.emoji, color: folder.backgroundColor };
  }
  return null;
}

export function parseLibrarySnapshot(raw) {
  const folders = Array.isArray(raw?.folders)
    ? raw.folders.map(f => ({
      id: String(f.id),
      name: String(f.name || ''),
      createdAt: Number(f.createdAt) || 0,
      deleted: Boolean(f.deleted),
      version: Number(f.version) || 1,
      lastMutationId: String(f.lastMutationId || ''),
      emoji: typeof f.emoji === 'string' ? f.emoji : null,
      emojiPending: Boolean(f.emojiPending),
      backgroundColor: typeof f.backgroundColor === 'string' ? f.backgroundColor : null,
      backgroundColorPending: Boolean(f.backgroundColorPending),
    }))
    : [];

  const assignments = Array.isArray(raw?.assignments)
    ? raw.assignments.map(a => ({
      deckId: String(a.deckId),
      folderId: a.folderId ? String(a.folderId) : null,
      version: Number(a.version) || 1,
      lastMutationId: String(a.lastMutationId || ''),
    }))
    : [];

  const activeFolders = folders
    .filter(f => !f.deleted)
    .sort((a, b) => (a.createdAt - b.createdAt) || a.id.localeCompare(b.id));

  const foldersById = new Map(folders.map(f => [f.id, f]));
  const assignmentsByDeck = new Map(assignments.map(a => [a.deckId, a]));

  return {
    folders,
    activeFolders,
    assignments,
    foldersById,
    assignmentsByDeck,
    appearanceSchemaVersion: Number(raw?.appearanceSchemaVersion) || 1,
    topicSchemaVersion: raw?.topicSchemaVersion == null ? null : Number(raw.topicSchemaVersion),
    topics: Array.isArray(raw?.topics) ? raw.topics : [],
  };
}

export function emptyLibrarySnapshot() {
  return parseLibrarySnapshot({ folders: [], assignments: [], topics: [] });
}

export function assignmentForDeck(snapshot, deck) {
  if (!snapshot || !deck) return null;
  for (const key of deckLibraryKeys(deck)) {
    const found = snapshot.assignmentsByDeck.get(key);
    if (found) return found;
  }
  return null;
}

export function folderForDeck(snapshot, deck) {
  const assignment = assignmentForDeck(snapshot, deck);
  if (!assignment?.folderId) return null;
  const folder = snapshot.foldersById.get(assignment.folderId);
  return folder && !folder.deleted ? folder : null;
}

export function hasDuplicateFolderName(snapshot, name, excludeFolderId = null) {
  const key = librarySearchKey(name);
  if (!key || !snapshot) return false;
  return snapshot.activeFolders.some(
    f => f.id !== excludeFolderId && librarySearchKey(f.name) === key,
  );
}

export function foldersMatchingLibraryFilter(snapshot, scopeFolderId, query) {
  if (!snapshot) return [];
  const search = librarySearchKey(query);
  if (scopeFolderId && !search) return [];
  return snapshot.activeFolders.filter(
    f => !search || librarySearchKey(f.name).includes(search),
  );
}

export function deckMatchesLibraryFilter(snapshot, deck, scopeFolderId, query) {
  const search = librarySearchKey(query);
  const folder = folderForDeck(snapshot, deck);
  if (search) {
    return librarySearchKey(deck?.name).includes(search)
      || (folder ? librarySearchKey(folder.name).includes(search) : false);
  }
  return (folder?.id || null) === (scopeFolderId || null);
}

export function buildCreateFolderMutation({
  folderId,
  name,
  appearance = null,
  automatic = true,
  id,
  createdAt,
}) {
  const trimmed = normalizeFolderName(name);
  if (!isValidFolderName(trimmed)) throw new Error('Invalid folder name');
  const base = {
    id,
    kind: 'createFolder',
    folderId,
    name: trimmed,
    createdAt,
    assignments: [],
  };
  if (automatic) {
    return {
      ...base,
      emoji: null,
      emojiPending: true,
      backgroundColor: null,
      backgroundColorPending: true,
    };
  }
  const choice = appearance || { emoji: DEFAULT_FOLDER_EMOJI, color: DEFAULT_FOLDER_COLOR };
  if (!isValidFolderEmoji(choice.emoji) || !isValidFolderColor(choice.color)) {
    throw new Error('Invalid folder appearance');
  }
  return {
    ...base,
    emoji: choice.emoji,
    emojiPending: false,
    backgroundColor: choice.color,
    backgroundColorPending: false,
  };
}

export function buildRenameFolderMutation({
  folderId,
  name,
  appearance = null,
  automatic = false,
  id,
  createdAt,
}) {
  const trimmed = normalizeFolderName(name);
  if (!isValidFolderName(trimmed)) throw new Error('Invalid folder name');
  const base = {
    id,
    kind: 'renameFolder',
    folderId,
    name: trimmed,
    createdAt,
    assignments: [],
  };
  if (automatic) {
    return {
      ...base,
      emoji: null,
      emojiPending: true,
      backgroundColor: null,
      backgroundColorPending: true,
    };
  }
  if (appearance) {
    if (!isValidFolderEmoji(appearance.emoji) || !isValidFolderColor(appearance.color)) {
      throw new Error('Invalid folder appearance');
    }
    return {
      ...base,
      emoji: appearance.emoji,
      emojiPending: false,
      backgroundColor: appearance.color,
      backgroundColorPending: false,
    };
  }
  return base;
}

export function buildDeleteFolderMutation({ folderId, id, createdAt }) {
  return {
    id,
    kind: 'deleteFolder',
    folderId,
    createdAt,
    assignments: [],
  };
}

export function buildAssignDecksMutation({
  snapshot,
  decks,
  destinationFolderId,
  id,
  createdAt,
}) {
  if (!Array.isArray(decks) || decks.length === 0) {
    throw new Error('No decks selected');
  }
  const existing = snapshot?.assignmentsByDeck || new Map();
  const keySet = new Set();
  const sortedDecks = [...decks].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  for (const deck of sortedDecks) {
    const keys = deckLibraryKeys(deck);
    if (keys.length === 0) continue;
    keySet.add(keys[0]);
    for (const k of keys) {
      if (existing.has(k)) keySet.add(k);
    }
  }
  const assignments = [...keySet].sort().map((deckId) => {
    const prev = existing.get(deckId);
    const entry = {
      deckId,
      folderId: destinationFolderId || null,
    };
    if (prev?.lastMutationId) entry.expectedMutationId = prev.lastMutationId;
    return entry;
  });
  return {
    id,
    kind: 'assignDecks',
    createdAt,
    assignments,
  };
}

export function buildSetFolderAppearanceMutation({
  folder,
  emoji,
  backgroundColor,
  id,
  createdAt,
}) {
  if (!folder?.id || !folder?.lastMutationId) throw new Error('Missing folder');
  const payload = {
    id,
    kind: 'setFolderAppearance',
    folderId: folder.id,
    name: folder.name,
    expectedMutationId: folder.lastMutationId,
    createdAt,
    assignments: [],
  };
  if (emoji != null) {
    if (!isValidFolderEmoji(emoji)) throw new Error('Invalid folder emoji');
    payload.emoji = emoji;
    payload.emojiPending = false;
  }
  if (backgroundColor != null) {
    if (!isValidFolderColor(backgroundColor)) throw new Error('Invalid folder color');
    payload.backgroundColor = backgroundColor;
    payload.backgroundColorPending = false;
  }
  if (payload.emoji == null && payload.backgroundColor == null) {
    throw new Error('Missing folder appearance');
  }
  return payload;
}

export class LibraryMutationError extends Error {
  constructor(message, { code = 'unknown', snapshot = null } = {}) {
    super(message);
    this.name = 'LibraryMutationError';
    this.code = code;
    this.snapshot = snapshot;
  }
}

export function createLibraryOrganizationClient({
  rpc,
  pickAppearance = null,
  getUserId,
  randomUUID = () => crypto.randomUUID(),
  now = () => Date.now(),
}) {
  let owner = null;
  let snapshot = null;
  let inflightLoad = null;
  let appearanceJob = null;
  const appearanceRetryAfter = new Map();

  function syncOwner() {
    const userId = getUserId();
    if (owner !== userId) {
      owner = userId;
      snapshot = null;
      inflightLoad = null;
      appearanceJob = null;
      appearanceRetryAfter.clear();
    }
    return userId;
  }

  function assertOwner(userId) {
    if (!userId || syncOwner() !== userId) {
      throw new LibraryMutationError('Account changed', { code: 'account_changed' });
    }
  }

  async function load({ refresh = false } = {}) {
    const userId = syncOwner();
    if (!userId) return null;
    if (snapshot && !refresh) return snapshot;
    if (inflightLoad) return inflightLoad;
    const work = (async () => {
      const { data, error } = await rpc('get_library_organization', { p_expected_user_id: userId });
      assertOwner(userId);
      if (error) throw error;
      snapshot = parseLibrarySnapshot(data);
      return snapshot;
    })();
    inflightLoad = work;
    try {
      return await work;
    } finally {
      if (inflightLoad === work) inflightLoad = null;
    }
  }

  async function applyMutations(mutations) {
    const userId = syncOwner();
    assertOwner(userId);
    const { data, error } = await rpc('apply_library_organization_mutations', {
      p_expected_user_id: userId,
      p_mutations: mutations,
    });
    assertOwner(userId);
    if (error) throw error;
    if (!data?.snapshot) throw new LibraryMutationError('Invalid server response', { code: 'invalid_response' });
    const next = parseLibrarySnapshot(data.snapshot);
    snapshot = next;
    const results = Array.isArray(data.results) ? data.results : [];
    const byId = new Map(results.map(r => [r.id, r.status]));
    for (const mutation of mutations) {
      const status = byId.get(mutation.id);
      if (status === 'name_conflict') {
        throw new LibraryMutationError('A folder with this name already exists.', {
          code: 'name_conflict',
          snapshot: next,
        });
      }
      if (status === 'folder_deleted') {
        throw new LibraryMutationError('That folder was deleted.', {
          code: 'folder_deleted',
          snapshot: next,
        });
      }
      if (status !== 'applied') {
        throw new LibraryMutationError('Library changed on another device.', {
          code: status || 'rejected',
          snapshot: next,
        });
      }
    }
    return next;
  }

  async function createFolder({ name, appearance = null, automatic = true, decks = [] }) {
    const current = snapshot || await load();
    const folderId = randomUUID();
    const createdAt = now() / 1000;
    const mutations = [
      buildCreateFolderMutation({
        folderId,
        name,
        appearance,
        automatic,
        id: randomUUID(),
        createdAt,
      }),
    ];
    if (Array.isArray(decks) && decks.length > 0) {
      mutations.push(
        buildAssignDecksMutation({
          snapshot: current,
          decks,
          destinationFolderId: folderId,
          id: randomUUID(),
          createdAt: createdAt + 0.001,
        }),
      );
    }
    const next = await applyMutations(mutations);
    return { snapshot: next, folder: next.foldersById.get(folderId) || null };
  }

  async function renameFolder(folder, { name, appearance = null, automatic = false }) {
    const mutation = buildRenameFolderMutation({
      folderId: folder.id,
      name,
      appearance,
      automatic,
      id: randomUUID(),
      createdAt: now() / 1000,
    });
    const next = await applyMutations([mutation]);
    appearanceRetryAfter.delete(folder.id);
    return { snapshot: next, folder: next.foldersById.get(folder.id) || null };
  }

  async function deleteFolder(folder) {
    const mutation = buildDeleteFolderMutation({
      folderId: folder.id,
      id: randomUUID(),
      createdAt: now() / 1000,
    });
    const next = await applyMutations([mutation]);
    appearanceRetryAfter.delete(folder.id);
    return next;
  }

  async function moveDecks(decks, destinationFolderId) {
    const current = snapshot || await load();
    const mutation = buildAssignDecksMutation({
      snapshot: current,
      decks,
      destinationFolderId: destinationFolderId || null,
      id: randomUUID(),
      createdAt: now() / 1000,
    });
    return applyMutations([mutation]);
  }

  function resolvePendingAppearances(onUpdate) {
    if (!pickAppearance || appearanceJob) return appearanceJob;
    const userId = syncOwner();
    if (!userId || !snapshot) return null;
    const pending = snapshot.activeFolders.filter(
      f => folderNeedsAppearance(f) && (appearanceRetryAfter.get(f.id) || 0) <= now(),
    );
    if (pending.length === 0) return null;

    const job = (async () => {
      for (const folder of pending) {
        if (syncOwner() !== userId) return;
        try {
          const picked = await pickAppearance({
            name: folder.name,
            emoji: folder.emoji,
            backgroundColor: folder.backgroundColor,
          });
          if (syncOwner() !== userId) return;
          const live = snapshot?.foldersById.get(folder.id);
          if (
            !live
            || live.deleted
            || !folderNeedsAppearance(live)
            || live.name !== folder.name
            || live.lastMutationId !== folder.lastMutationId
          ) {
            continue;
          }
          const emoji = live.emojiPending && isValidFolderEmoji(picked?.emoji) ? picked.emoji : null;
          const backgroundColor = live.backgroundColorPending && isValidFolderColor(picked?.backgroundColor)
            ? picked.backgroundColor
            : null;
          if (!emoji && !backgroundColor) {
            appearanceRetryAfter.set(folder.id, now() + 60_000);
            continue;
          }
          const mutation = buildSetFolderAppearanceMutation({
            folder: live,
            emoji,
            backgroundColor,
            id: randomUUID(),
            createdAt: now() / 1000,
          });
          const next = await applyMutations([mutation]);
          appearanceRetryAfter.delete(folder.id);
          onUpdate?.(next);
        } catch {
          if (syncOwner() !== userId) return;
          appearanceRetryAfter.set(folder.id, now() + 60_000);
        }
      }
    })();
    appearanceJob = job;
    job.finally(() => {
      if (appearanceJob === job) appearanceJob = null;
    });
    return job;
  }

  return {
    getSnapshot: () => (syncOwner() ? snapshot : null),
    load,
    createFolder,
    renameFolder,
    deleteFolder,
    moveDecks,
    resolvePendingAppearances,
  };
}
