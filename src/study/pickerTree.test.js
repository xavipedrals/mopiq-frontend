import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MAX_VISUAL_TREE_DEPTH,
  ancestorIdsForItem,
  buildPickerTree,
  filterPickerItems,
  flattenPickerTree,
  pickerPathParts,
  resolveCreateFolderParent,
} from './pickerTree.js';

const DEEP_FOLDERS = [
  { id: 1, title: 'Spanish', fullPath: 'Spanish', depth: 0 },
  { id: 2, title: 'Grammar', fullPath: 'Spanish::Grammar', depth: 1 },
  { id: 3, title: 'Verbs', fullPath: 'Spanish::Grammar::Verbs', depth: 2 },
  { id: 4, title: 'Preterite', fullPath: 'Spanish::Grammar::Verbs::Preterite', depth: 3 },
  { id: 5, title: 'Subjunctive', fullPath: 'Spanish::Grammar::Verbs::Subjunctive', depth: 3 },
  { id: 6, title: 'Vocabulary', fullPath: 'Spanish::Vocabulary', depth: 1 },
  { id: 7, title: 'Travel', fullPath: 'Spanish::Vocabulary::Travel', depth: 2 },
];

describe('pickerTree', () => {
  it('builds a multi-level tree and preserves ancestor guide rail flags', () => {
    const { roots } = buildPickerTree(DEEP_FOLDERS);
    assert.equal(roots.length, 1);
    assert.equal(roots[0].title, 'Spanish');

    const rows = flattenPickerTree(roots, new Set());
    assert.deepEqual(rows.map((r) => [r.item.title, r.depth]), [
      ['Spanish', 0],
      ['Grammar', 1],
      ['Verbs', 2],
      ['Preterite', 3],
      ['Subjunctive', 3],
      ['Vocabulary', 1],
      ['Travel', 2],
    ]);

    const preterite = rows.find((r) => r.item.id === 4);
    assert.equal(preterite.hasNextSibling, true);
    // Depth 0 root has no next sibling (false), depth 1 Grammar has Vocabulary below (true), depth 2 Verbs is last child of Grammar (false)
    assert.deepEqual(preterite.ancestorHasNext, [false, true, false]);

    const subjunctive = rows.find((r) => r.item.id === 5);
    assert.equal(subjunctive.hasNextSibling, false);
  });

  it('hides descendants and reports collapsed count when a branch is collapsed', () => {
    const { roots } = buildPickerTree(DEEP_FOLDERS);
    const rows = flattenPickerTree(roots, new Set(['2']));
    assert.deepEqual(rows.map((r) => r.item.title), ['Spanish', 'Grammar', 'Vocabulary', 'Travel']);

    const grammar = rows.find((r) => r.item.id === 2);
    assert.equal(grammar.hasChildren, true);
    assert.equal(grammar.isExpanded, false);
    assert.equal(grammar.hiddenDescendantCount, 3);
  });

  it('attaches sparse imported nodes to nearest existing ancestor and caps visual depth', () => {
    const sparse = [
      { id: 1, title: 'Root', fullPath: 'Root', depth: 0 },
      { id: 2, title: 'L1', fullPath: 'Root::L1', depth: 1 },
      { id: 3, title: 'L2', fullPath: 'Root::L1::L2', depth: 2 },
      { id: 4, title: 'L3', fullPath: 'Root::L1::L2::L3', depth: 3 },
      { id: 5, title: 'L4', fullPath: 'Root::L1::L2::L3::L4', depth: 4 },
      { id: 6, title: 'L5', fullPath: 'Root::L1::L2::L3::L4::L5', depth: 5 },
      { id: 7, title: 'L6', fullPath: 'Root::L1::L2::L3::L4::L5::L6', depth: 6 },
      { id: 8, title: 'Orphan', fullPath: 'Root::Missing::Orphan', depth: 2 },
    ];
    const { roots } = buildPickerTree(sparse);
    const rows = flattenPickerTree(roots, new Set());
    const deep = rows.find((r) => r.item.id === 7);
    assert.equal(deep.depth, 6);
    assert.equal(deep.visualDepth, MAX_VISUAL_TREE_DEPTH);

    const orphan = rows.find((r) => r.item.id === 8);
    assert.equal(orphan.depth, 1);
  });

  it('computes ancestor IDs for auto-expanding selected deep folders', () => {
    const { nodes } = buildPickerTree(DEEP_FOLDERS);
    assert.deepEqual(ancestorIdsForItem(nodes, 5), ['3', '2', '1']);
  });

  it('filters folders case-insensitively with parent breadcrumb trails', () => {
    const matches = filterPickerItems(DEEP_FOLDERS, 'subj');
    assert.equal(matches.length, 1);
    assert.equal(matches[0].item.id, 5);
    assert.equal(matches[0].parentTrail, 'Spanish › Grammar › Verbs');
  });

  it('resolves valid create-folder parent respecting max editable depth', () => {
    // Depth 1 (Grammar: 2 segments) can accept children
    assert.equal(resolveCreateFolderParent(DEEP_FOLDERS, 2)?.id, 2);
    // Depth 2 (Verbs: 3 segments) exceeds folderCanAddChild -> falls back to Grammar (id 2)
    assert.equal(resolveCreateFolderParent(DEEP_FOLDERS, 3)?.id, 2);
    // Depth 3 (Subjunctive: 4 segments) walks up to Grammar (id 2)
    assert.equal(resolveCreateFolderParent(DEEP_FOLDERS, 5)?.id, 2);
    // Depth 0 (Spanish: 1 segment) can accept children
    assert.equal(resolveCreateFolderParent(DEEP_FOLDERS, 1)?.id, 1);
  });

  it('splits :: paths cleanly', () => {
    assert.deepEqual(pickerPathParts('A::B :: C'), ['A', 'B', 'C']);
  });
});
