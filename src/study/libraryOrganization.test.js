import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LibraryMutationError,
  buildAssignDecksMutation,
  buildCreateFolderMutation,
  buildRenameFolderMutation,
  createLibraryOrganizationClient,
  deckMatchesLibraryFilter,
  folderForDeck,
  foldersMatchingLibraryFilter,
  hasDuplicateFolderName,
  isValidFolderColor,
  isValidFolderEmoji,
  librarySearchKey,
  parseLibrarySnapshot,
} from './libraryOrganization.js';

const FOLDER_1 = '11111111-1111-4111-8111-111111111111';
const FOLDER_2 = '22222222-2222-4222-8222-222222222222';
const MUT_1 = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const MUT_2 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

function sampleSnapshot() {
  return parseLibrarySnapshot({
    appearanceSchemaVersion: 1,
    folders: [
      {
        id: FOLDER_2,
        name: 'Languages Hub',
        createdAt: 200,
        deleted: false,
        version: 1,
        lastMutationId: MUT_2,
        emoji: null,
        emojiPending: true,
        backgroundColor: null,
        backgroundColorPending: true,
      },
      {
        id: FOLDER_1,
        name: 'STEM Archive',
        createdAt: 100,
        deleted: false,
        version: 2,
        lastMutationId: MUT_1,
        emoji: '🧪',
        emojiPending: false,
        backgroundColor: 'indigo',
        backgroundColorPending: false,
      },
    ],
    assignments: [
      { deckId: 'fb-bio', folderId: FOLDER_1, version: 1, lastMutationId: MUT_1 },
      { deckId: 'fb-es', folderId: FOLDER_2, version: 2, lastMutationId: MUT_2 },
    ],
  });
}

describe('libraryOrganization domain helpers', () => {
  it('validates folder colors and single-grapheme emojis', () => {
    assert.equal(isValidFolderColor('indigo'), true);
    assert.equal(isValidFolderColor('green'), true);
    assert.equal(isValidFolderColor('neon-cyan'), false);

    assert.equal(isValidFolderEmoji('🧪'), true);
    assert.equal(isValidFolderEmoji('🧬'), true);
    assert.equal(isValidFolderEmoji('abc'), false);
    assert.equal(isValidFolderEmoji('🧪🧬'), false);
    assert.equal(isValidFolderEmoji(''), false);
  });

  it('normalizes search keys and matches folders, nested decks, and root decks', () => {
    assert.equal(librarySearchKey('  Café  '), 'cafe');
    const snap = sampleSnapshot();
    const bio = { id: 'uuid-bio', firebaseId: 'fb-bio', name: 'Biology Genetics' };
    const es = { id: 'uuid-es', firebaseId: 'fb-es', name: 'Spanish Verbs' };
    const rootDeck = { id: 'uuid-root', firebaseId: 'fb-root', name: 'World History' };

    assert.equal(snap.activeFolders[0].id, FOLDER_1);
    assert.equal(snap.activeFolders[1].id, FOLDER_2);
    assert.equal(folderForDeck(snap, bio)?.name, 'STEM Archive');
    assert.equal(folderForDeck(snap, rootDeck), null);

    // Root scope without query shows only root decks and all active folders
    assert.equal(deckMatchesLibraryFilter(snap, bio, null, ''), false);
    assert.equal(deckMatchesLibraryFilter(snap, rootDeck, null, ''), true);
    assert.equal(foldersMatchingLibraryFilter(snap, null, '').length, 2);

    // Folder scope without query shows only decks in that folder and hides folder rows
    assert.equal(deckMatchesLibraryFilter(snap, bio, FOLDER_1, ''), true);
    assert.equal(deckMatchesLibraryFilter(snap, es, FOLDER_1, ''), false);
    assert.equal(foldersMatchingLibraryFilter(snap, FOLDER_1, '').length, 0);

    // Query matches folder name AND includes decks inside that folder
    assert.equal(foldersMatchingLibraryFilter(snap, null, 'stem').map(f => f.name).join(','), 'STEM Archive');
    assert.equal(deckMatchesLibraryFilter(snap, bio, null, 'stem'), true);
    assert.equal(deckMatchesLibraryFilter(snap, es, null, 'stem'), false);

    // Query matches nested deck name directly
    assert.equal(deckMatchesLibraryFilter(snap, es, null, 'verbs'), true);
    assert.equal(deckMatchesLibraryFilter(snap, bio, null, 'verbs'), false);
  });

  it('detects duplicate folder names case/diacritic insensitively while allowing self-rename', () => {
    const snap = sampleSnapshot();
    assert.equal(hasDuplicateFolderName(snap, 'stem archive'), true);
    assert.equal(hasDuplicateFolderName(snap, 'stem archive', FOLDER_1), false);
    assert.equal(hasDuplicateFolderName(snap, 'New Folder'), false);
  });

  it('builds valid wire mutations for create, rename, and cross-client alias moves', () => {
    const createManual = buildCreateFolderMutation({
      folderId: FOLDER_1,
      name: '  Science Lab  ',
      automatic: false,
      appearance: { emoji: '🧬', color: 'green' },
      id: MUT_1,
      createdAt: 100,
    });
    assert.equal(createManual.name, 'Science Lab');
    assert.equal(createManual.emoji, '🧬');
    assert.equal(createManual.emojiPending, false);
    assert.equal(createManual.backgroundColor, 'green');
    assert.equal(createManual.backgroundColorPending, false);

    const createAuto = buildCreateFolderMutation({
      folderId: FOLDER_2,
      name: 'Languages Hub',
      automatic: true,
      id: MUT_2,
      createdAt: 200,
    });
    assert.equal(createAuto.emoji, null);
    assert.equal(createAuto.emojiPending, true);
    assert.equal(createAuto.backgroundColor, null);
    assert.equal(createAuto.backgroundColorPending, true);

    const rename = buildRenameFolderMutation({
      folderId: FOLDER_1,
      name: 'STEM Archive',
      automatic: false,
      appearance: { emoji: '🧪', color: 'indigo' },
      id: MUT_2,
      createdAt: 300,
    });
    assert.equal(rename.kind, 'renameFolder');
    assert.equal(rename.backgroundColor, 'indigo');

    const snap = sampleSnapshot();
    const move = buildAssignDecksMutation({
      snapshot: snap,
      decks: [{ id: 'uuid-bio', firebaseId: 'fb-bio', name: 'Biology Genetics' }],
      destinationFolderId: FOLDER_2,
      id: MUT_2,
      createdAt: 400,
    });
    assert.deepEqual(move.assignments, [
      { deckId: 'fb-bio', folderId: FOLDER_2, expectedMutationId: MUT_1 },
    ]);
  });
});

describe('createLibraryOrganizationClient', () => {
  it('loads, creates, moves, resolves AI appearance, and isolates accounts', async () => {
    let currentUid = 'user-1';
    let calls = [];
    let state = {
      appearanceSchemaVersion: 1,
      folders: [],
      assignments: [],
      topics: [],
    };
    let uuidSeq = 0;
    const nextUuid = () => `00000000-0000-4000-8000-${String(++uuidSeq).padStart(12, '0')}`;

    const client = createLibraryOrganizationClient({
      getUserId: () => currentUid,
      randomUUID: nextUuid,
      now: () => 1_700_000_000_000,
      pickAppearance: async () => ({ emoji: '🌍', backgroundColor: 'teal' }),
      rpc: async (name, params) => {
        calls.push([name, params]);
        if (name === 'get_library_organization') return { data: state, error: null };
        if (name === 'apply_library_organization_mutations') {
          const results = [];
          for (const m of params.p_mutations) {
            if (m.kind === 'createFolder') {
              if (state.folders.some(f => !f.deleted && f.name.toLowerCase() === m.name.toLowerCase())) {
                results.push({ id: m.id, status: 'name_conflict' });
                continue;
              }
              state = {
                ...state,
                folders: [...state.folders, {
                  id: m.folderId,
                  name: m.name,
                  createdAt: m.createdAt,
                  deleted: false,
                  version: 1,
                  lastMutationId: m.id,
                  emoji: m.emoji,
                  emojiPending: Boolean(m.emojiPending),
                  backgroundColor: m.backgroundColor,
                  backgroundColorPending: Boolean(m.backgroundColorPending),
                }],
              };
              results.push({ id: m.id, status: 'applied' });
            } else if (m.kind === 'setFolderAppearance') {
              state = {
                ...state,
                folders: state.folders.map(f => (f.id === m.folderId ? {
                  ...f,
                  emoji: m.emoji ?? f.emoji,
                  emojiPending: false,
                  backgroundColor: m.backgroundColor ?? f.backgroundColor,
                  backgroundColorPending: false,
                  version: f.version + 1,
                  lastMutationId: m.id,
                } : f)),
              };
              results.push({ id: m.id, status: 'applied' });
            } else if (m.kind === 'assignDecks') {
              const map = new Map(state.assignments.map(a => [a.deckId, a]));
              for (const c of m.assignments) {
                const prev = map.get(c.deckId);
                map.set(c.deckId, {
                  deckId: c.deckId,
                  folderId: c.folderId,
                  version: (prev?.version || 0) + 1,
                  lastMutationId: m.id,
                });
              }
              state = { ...state, assignments: [...map.values()] };
              results.push({ id: m.id, status: 'applied' });
            }
          }
          return { data: { snapshot: state, results }, error: null };
        }
        throw new Error(`Unexpected rpc: ${name}`);
      },
    });

    const loaded = await client.load();
    assert.equal(loaded.activeFolders.length, 0);

    const created = await client.createFolder({ name: 'Languages Hub', automatic: true });
    assert.equal(created.folder.emojiPending, true);

    let resolvedSnap = null;
    await client.resolvePendingAppearances((next) => { resolvedSnap = next; });
    assert.equal(resolvedSnap.activeFolders[0].emoji, '🌍');
    assert.equal(resolvedSnap.activeFolders[0].backgroundColor, 'teal');

    await assert.rejects(
      () => client.createFolder({ name: 'languages hub', automatic: true }),
      err => err instanceof LibraryMutationError && err.code === 'name_conflict',
    );

    const moved = await client.moveDecks(
      [{ id: 'd1', firebaseId: 'fb-1', name: 'Spanish Verbs' }],
      created.folder.id,
    );
    assert.equal(moved.assignments[0].folderId, created.folder.id);

    // Account switch resets cached snapshot immediately
    currentUid = 'user-2';
    assert.equal(client.getSnapshot(), null);
    assert.ok(calls.length >= 4);
  });
});
