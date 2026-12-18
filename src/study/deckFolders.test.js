import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addFolder,
  buildFilterFolderChoices,
  completedFolders,
  deleteFolder,
  directChildren,
  findFolder,
  flattenFolderRows,
  folderById,
  folderCanAddChild,
  folderCardCount,
  folderHasChildren,
  folderScopeIds,
  folderTitle,
  FolderEditError,
  isAnkiDefaultFolder,
  isMultiRootFolders,
  normalizeFilterFolderId,
  parseDeckFolders,
  renameFolder,
  rootFolder,
  rootFolderId,
  sharedDeckIdFromExtra,
  visibleFolders,
  visibleRootFolders,
} from './deckFolders.js';

describe('parseDeckFolders', () => {
  it('builds a sorted tree from Anki decks JSON', () => {
    const folders = parseDeckFolders({
      3: { id: 3, name: 'Spanish::Nouns' },
      1: { id: 1, name: 'Spanish' },
      2: { id: 2, name: 'Spanish::Verbs' },
    });
    assert.deepEqual(folders.map((folder) => [folder.id, folder.title, folder.depth]), [
      [1, 'Spanish', 0],
      [3, 'Nouns', 1],
      [2, 'Verbs', 1],
    ]);
    assert.equal(folderHasChildren(folders), true);
    assert.equal(rootFolderId(folders), 1);
    assert.equal(folderById(folders, 2).fullPath, 'Spanish::Verbs');
  });

  it('falls back to the deck name when folders are missing', () => {
    const folders = parseDeckFolders({}, 'Biology');
    assert.deepEqual(folders, [{ id: 1, fullPath: 'Biology', title: 'Biology', depth: 0 }]);
    assert.equal(folderHasChildren(folders), false);
    assert.equal(rootFolderId([]), 1);
  });

  it('parses a JSON string of decks', () => {
    const folders = parseDeckFolders(JSON.stringify({
      1: { id: 1, name: 'Spanish' },
      2: { id: 2, name: 'Spanish::Verbs' },
    }));
    assert.equal(folders.length, 2);
    assert.equal(folderById(folders, 2).title, 'Verbs');
  });
});

describe('folderTitle', () => {
  it('uses the last path component', () => {
    assert.equal(folderTitle('Spanish::Verbs::Past'), 'Past');
    assert.equal(folderTitle(''), '');
  });
});

describe('folder tree', () => {
  const decks = {
    1: { id: 1, name: 'Spanish' },
    2: { id: 2, name: 'Spanish::Verbs' },
    4: { id: 4, name: 'Spanish::Verbs::Past' },
    3: { id: 3, name: 'Spanish::Nouns' },
  };
  const folders = parseDeckFolders(decks);

  it('lists direct children and flattens expanded rows', () => {
    const root = rootFolder(folders);
    assert.deepEqual(directChildren(folders, root).map((folder) => folder.title), ['Nouns', 'Verbs']);
    const rows = flattenFolderRows(folders, root, { 2: true });
    assert.deepEqual(rows.map((row) => [row.folder.title, row.depth]), [
      ['Nouns', 0],
      ['Verbs', 0],
      ['Past', 1],
    ]);
    assert.equal(folderCanAddChild(root), true);
    assert.equal(folderCanAddChild(findFolder(folders, 4)), false);
  });

  it('shows imported roots and completes missing ancestors for display', () => {
    const imported = parseDeckFolders({
      4: { name: 'Biology::Exam::Definitions' },
      5: { name: 'Lab' },
    });
    const completed = completedFolders(imported);
    const expanded = { 'missing:Biology': true, 'missing:Biology::Exam': true };
    assert.deepEqual(flattenFolderRows(completed, null, expanded).map((row) => [row.folder.title, row.depth]), [
      ['Biology', 0],
      ['Exam', 1],
      ['Definitions', 2],
      ['Lab', 0],
    ]);
    assert.deepEqual(imported.map((folder) => folder.id), [4, 5]);
  });

  it('scopes a folder to itself and its descendants', () => {
    assert.deepEqual(folderScopeIds(folders, findFolder(folders, 2)), [2, 4]);
    assert.deepEqual(folderScopeIds(folders, rootFolder(folders)), [1, 3, 2, 4, 0]);
  });

  it('adds, renames, and deletes folders', () => {
    const added = addFolder(decks, 'Spanish', 'Adjectives', 'Spanish');
    const created = parseDeckFolders(added).find((folder) => folder.title === 'Adjectives');
    assert.equal(created.fullPath, 'Spanish::Adjectives');
    const renamed = renameFolder(added, 2, 'Actions', 'Spanish');
    assert.equal(findFolder(parseDeckFolders(renamed), 4).fullPath, 'Spanish::Actions::Past');
    const removed = deleteFolder(decks, 3, {}, 'Spanish');
    assert.equal(findFolder(parseDeckFolders(removed), 3), null);
    assert.throws(() => deleteFolder(decks, 2, { 2: 1 }, 'Spanish'), FolderEditError);
    assert.throws(() => addFolder(decks, 'Spanish', 'Verbs', 'Spanish'), FolderEditError);
  });
});

describe('multi-root collections and localized Anki default deck', () => {
  const prepaDecks = {
    1: { id: 1, name: 'Par défaut' },
    10: { id: 10, name: 'Chimie PC*' },
    11: { id: 11, name: 'Chimie PC*::Acides' },
    12: { id: 12, name: 'Chimie PC*::Organique' },
    20: { id: 20, name: 'Physique PC*' },
    21: { id: 21, name: 'Physique PC*::Optique' },
    30: { id: 30, name: 'Math PC*' },
  };
  const prepaFolders = parseDeckFolders(prepaDecks, 'Prepa_PC');
  const prepaCounts = { 11: 120, 12: 279, 21: 45, 30: 18 };

  it('hides empty localized default deck (id 1) and exposes all real top-level roots', () => {
    assert.equal(isAnkiDefaultFolder(findFolder(prepaFolders, 1)), true);
    assert.equal(isAnkiDefaultFolder(findFolder(prepaFolders, 10)), false);
    assert.equal(isMultiRootFolders(prepaFolders, prepaCounts), true);
    assert.deepEqual(
      visibleRootFolders(prepaFolders, prepaCounts).map((folder) => folder.title),
      ['Chimie PC*', 'Math PC*', 'Physique PC*'],
    );
    assert.equal(rootFolderId(prepaFolders, prepaCounts), 10);

    const rows = flattenFolderRows(prepaFolders, null, { 10: true }, prepaCounts);
    assert.deepEqual(rows.map((row) => [row.folder.title, row.depth, row.hasChildren]), [
      ['Chimie PC*', 0, true],
      ['Acides', 1, false],
      ['Organique', 1, false],
      ['Math PC*', 0, false],
      ['Physique PC*', 0, true],
    ]);
  });

  it('keeps localized default deck visible when it has direct cards or children', () => {
    const withDefaultCards = { ...prepaCounts, 1: 4 };
    assert.deepEqual(
      visibleRootFolders(prepaFolders, withDefaultCards).map((folder) => folder.title),
      ['Chimie PC*', 'Math PC*', 'Par défaut', 'Physique PC*'],
    );

    const withDefaultChild = parseDeckFolders({
      ...prepaDecks,
      2: { id: 2, name: 'Par défaut::Divers' },
    });
    assert.deepEqual(
      visibleRootFolders(withDefaultChild, prepaCounts).map((folder) => folder.title),
      ['Chimie PC*', 'Math PC*', 'Par défaut', 'Physique PC*'],
    );
  });

  it('skips empty localized default deck on single-root imports without treating them as multi-root', () => {
    const singleWithDefault = parseDeckFolders({
      1: { id: 1, name: 'Par défaut' },
      100: { id: 100, name: 'Spanish' },
      101: { id: 101, name: 'Spanish::Verbs' },
    });
    assert.equal(isMultiRootFolders(singleWithDefault), false);
    assert.equal(rootFolder(singleWithDefault).title, 'Spanish');
    assert.equal(rootFolderId(singleWithDefault), 100);
    assert.deepEqual(
      visibleFolders(singleWithDefault).map((folder) => folder.fullPath),
      ['Spanish', 'Spanish::Verbs'],
    );
    assert.deepEqual(folderScopeIds(singleWithDefault, rootFolder(singleWithDefault)), [100, 101, 0]);
  });

  it('scopes multi-root depth-0 folders to their own subtree without legacy 0 and sums descendant counts', () => {
    const chimie = findFolder(prepaFolders, 10);
    assert.deepEqual(folderScopeIds(prepaFolders, chimie, prepaCounts), [10, 11, 12]);
    assert.equal(folderCardCount(prepaFolders, chimie, prepaCounts), 399);
    assert.equal(folderCardCount(prepaFolders, findFolder(prepaFolders, 20), prepaCounts), 45);
    assert.equal(folderCardCount(prepaFolders, findFolder(prepaFolders, 30), prepaCounts), 18);
  });

  it('adds, renames, and deletes top-level folders on multi-root collections', () => {
    const added = addFolder(prepaDecks, null, 'Biologie PC*', 'Prepa_PC');
    const created = parseDeckFolders(added).find((folder) => folder.title === 'Biologie PC*');
    assert.equal(created.depth, 0);
    assert.equal(created.fullPath, 'Biologie PC*');

    const renamed = renameFolder(added, 10, 'Chimie Avancée', 'Prepa_PC', prepaCounts);
    const renamedFolders = parseDeckFolders(renamed);
    assert.equal(findFolder(renamedFolders, 10).fullPath, 'Chimie Avancée');
    assert.equal(findFolder(renamedFolders, 11).fullPath, 'Chimie Avancée::Acides');
    assert.equal(findFolder(renamedFolders, 12).fullPath, 'Chimie Avancée::Organique');
    assert.equal(findFolder(renamedFolders, 20).fullPath, 'Physique PC*');

    const removed = deleteFolder(renamed, created.id, prepaCounts, 'Prepa_PC');
    assert.equal(findFolder(parseDeckFolders(removed), created.id), null);
    assert.throws(() => deleteFolder(renamed, 10, prepaCounts, 'Prepa_PC'), FolderEditError);
    assert.throws(() => deleteFolder(renamed, 30, prepaCounts, 'Prepa_PC'), FolderEditError);
  });

  it('preserves depth-0 folder choices and selection in FilterFolderField helpers for multi-root decks', () => {
    const multiChoices = buildFilterFolderChoices(prepaFolders, 'Prepa_PC', prepaCounts);
    assert.deepEqual(multiChoices.map((item) => [item.id, item.title, item.depth]), [
      ['', 'Prepa_PC', 0],
      [10, 'Chimie PC*', 1],
      [11, 'Acides', 2],
      [12, 'Organique', 2],
      [30, 'Math PC*', 1],
      [20, 'Physique PC*', 1],
      [21, 'Optique', 2],
    ]);
    assert.equal(normalizeFilterFolderId(prepaFolders, 10, prepaCounts), 10);
    assert.equal(normalizeFilterFolderId(prepaFolders, '', prepaCounts), '');

    const singleFolders = parseDeckFolders({
      1: { id: 1, name: 'Spanish' },
      2: { id: 2, name: 'Spanish::Verbs' },
    });
    const singleChoices = buildFilterFolderChoices(singleFolders, 'Spanish');
    assert.deepEqual(singleChoices.map((item) => [item.id, item.title, item.depth]), [
      ['', 'Spanish', 0],
      [2, 'Verbs', 1],
    ]);
    assert.equal(normalizeFilterFolderId(singleFolders, 1), '');
    assert.equal(normalizeFilterFolderId(singleFolders, 2), 2);
  });
});

describe('sharedDeckIdFromExtra', () => {
  it('reads camelCase or snake_case shared deck ids', () => {
    assert.equal(sharedDeckIdFromExtra({ sharedDeckId: 'abc' }), 'abc');
    assert.equal(sharedDeckIdFromExtra({ shared_deck_id: ' xyz ' }), 'xyz');
    assert.equal(sharedDeckIdFromExtra({}), '');
  });
});
