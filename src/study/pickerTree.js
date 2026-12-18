import { folderCanAddChild } from './deckFolders.js';

export const MAX_VISUAL_TREE_DEPTH = 5;

export function pickerPathParts(fullPath) {
  return String(fullPath || '')
    .split('::')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function pickerParentPath(fullPath) {
  const parts = pickerPathParts(fullPath);
  return parts.length > 1 ? parts.slice(0, -1).join('::') : '';
}

function findNearestParent(byPath, fullPath) {
  const parts = pickerPathParts(fullPath);
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    const candidate = parts.slice(0, i).join('::');
    if (byPath.has(candidate)) return byPath.get(candidate);
  }
  return null;
}

/**
 * Builds a hierarchical tree from flat folder items (`{ id, title, fullPath, depth, ... }`).
 * Handles arbitrary nesting depths, multi-root collections, and sparse imported paths
 * where intermediate ancestors might not exist as rows.
 */
export function buildPickerTree(items = []) {
  const byPath = new Map();
  const nodes = items.map((item) => {
    const fullPath = String(item.fullPath || item.title || '').trim();
    const parts = pickerPathParts(fullPath);
    const node = {
      item,
      id: item.id,
      title: item.title || parts[parts.length - 1] || fullPath,
      fullPath,
      depth: Number.isFinite(item.depth) ? Math.max(0, item.depth) : Math.max(0, parts.length - 1),
      parent: null,
      children: [],
    };
    if (fullPath && !byPath.has(fullPath)) byPath.set(fullPath, node);
    return node;
  });

  const roots = [];
  for (const node of nodes) {
    const parent = findNearestParent(byPath, node.fullPath);
    if (parent && parent !== node) {
      node.parent = parent;
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return { roots, nodes };
}

export function countTreeDescendants(node) {
  if (!node?.children?.length) return 0;
  return node.children.reduce((sum, child) => sum + 1 + countTreeDescendants(child), 0);
}

/**
 * Flattens the visible portion of a picker tree, computing continuous ancestor guide rails
 * and collapsed descendant counts for every visible row.
 */
export function flattenPickerTree(roots = [], collapsedIds = new Set()) {
  const rows = [];
  const collapsed = collapsedIds instanceof Set ? collapsedIds : new Set(collapsedIds || []);

  function walk(list, treeDepth, ancestorHasNext) {
    list.forEach((node, index) => {
      const hasNextSibling = index < list.length - 1;
      const hasChildren = node.children.length > 0;
      const isExpanded = hasChildren && !collapsed.has(String(node.id));
      const hiddenDescendantCount = hasChildren && !isExpanded ? countTreeDescendants(node) : 0;
      const visualDepth = Math.min(treeDepth, MAX_VISUAL_TREE_DEPTH);

      rows.push({
        node,
        item: node.item,
        depth: treeDepth,
        visualDepth,
        hasChildren,
        isExpanded,
        hiddenDescendantCount,
        ancestorHasNext: [...ancestorHasNext],
        hasNextSibling,
      });

      if (hasChildren && isExpanded) {
        walk(node.children, treeDepth + 1, [...ancestorHasNext, hasNextSibling]);
      }
    });
  }

  walk(roots, 0, []);
  return rows;
}

/**
 * Returns IDs (as strings) of all ancestors of the target node so callers can auto-expand
 * the path to a selected, current, or newly created folder.
 */
export function ancestorIdsForItem(nodes = [], targetId) {
  if (targetId == null) return [];
  const target = nodes.find((node) => String(node.id) === String(targetId));
  const ids = [];
  let cursor = target?.parent || null;
  while (cursor) {
    ids.push(String(cursor.id));
    cursor = cursor.parent;
  }
  return ids;
}

/**
 * Filters picker items case-insensitively across title, fullPath, and detail,
 * attaching a human-readable parent breadcrumb trail for nested folders.
 */
export function filterPickerItems(items = [], query = '') {
  const trimmed = String(query || '').trim().toLowerCase();
  if (!trimmed) return [];
  return items
    .filter((item) => {
      const title = String(item.title || '').toLowerCase();
      const fullPath = String(item.fullPath || '').toLowerCase();
      const detail = String(item.detail || '').toLowerCase();
      return title.includes(trimmed) || fullPath.includes(trimmed) || detail.includes(trimmed);
    })
    .map((item) => {
      const parentParts = pickerPathParts(pickerParentPath(item.fullPath));
      return {
        item,
        parentTrail: parentParts.join(' › '),
      };
    });
}

/**
 * Resolves the valid parent folder for inline folder creation given the current selection.
 * Respects Mopiq's folder depth limit (`folderCanAddChild`).
 */
export function resolveCreateFolderParent(items = [], selectedId = null) {
  if (!items.length) return null;
  const { nodes } = buildPickerTree(items);
  let cursor = selectedId != null
    ? nodes.find((node) => String(node.id) === String(selectedId)) || null
    : null;

  while (cursor) {
    if (cursor.fullPath && folderCanAddChild({ fullPath: cursor.fullPath })) {
      return cursor.item;
    }
    cursor = cursor.parent;
  }

  const root = nodes.find((node) => node.depth === 0 && node.fullPath && folderCanAddChild({ fullPath: node.fullPath }));
  return root?.item || null;
}
