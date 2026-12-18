<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sheet-root"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      @keydown.esc="onCancel"
    >
      <button type="button" class="sheet-backdrop" :aria-label="$t('common.close')" @click="onCancel"></button>
      <section class="sheet" :class="{ 'sheet--tree': tree }">
        <header class="sheet-header">
          <div class="head-copy">
            <div class="title-row">
              <h2 :id="titleId">{{ title }}</h2>
              <span v-if="countBadge" class="count-pill">{{ countBadge }}</span>
            </div>
            <div v-if="fromParts.length" class="from-bar">
              <span class="from-label">{{ $t('study.pickerFrom') }}</span>
              <button
                type="button"
                class="from-btn"
                :title="$t('study.pickerJumpCurrent')"
                @click="jumpToCurrent"
              >
                <span class="from-path">
                  <template v-for="(segment, idx) in fromParts" :key="`${segment}-${idx}`">
                    <span :class="{ 'curr-loc': idx === fromParts.length - 1 }">{{ segment }}</span>
                    <span v-if="idx < fromParts.length - 1" class="from-sep" aria-hidden="true">›</span>
                  </template>
                </span>
              </button>
            </div>
            <p v-else-if="subtitle" class="subtitle">{{ subtitle }}</p>
          </div>
          <button
            type="button"
            class="sheet-close"
            :aria-label="$t('common.close')"
            :disabled="busy"
            @click="onCancel"
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </header>

        <div v-if="showTools" class="picker-tools">
          <div class="search-wrap">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="5.8" stroke="currentColor" stroke-width="2"/>
              <path d="m13.5 13.5 3.3 3.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <input
              ref="searchInput"
              v-model="filterQuery"
              type="text"
              class="search-input"
              :placeholder="tree ? $t('study.pickerFilterFolders') : $t('study.pickerFilterItems')"
              :aria-label="tree ? $t('study.pickerFilterFolders') : $t('study.pickerFilterItems')"
            >
            <button
              v-if="filterQuery"
              type="button"
              class="clear-search"
              :aria-label="$t('common.close')"
              @click="clearFilter"
            >×</button>
          </div>
          <button
            v-if="tree && branchIds.length"
            type="button"
            class="expand-btn"
            @click="toggleExpandAll"
          >
            {{ anyBranchExpanded ? $t('study.pickerCollapseAll') : $t('study.pickerExpandAll') }}
          </button>
        </div>

        <p v-if="emptyText && !items.length" class="empty">{{ emptyText }}</p>

        <div
          v-else
          class="scroll-shell"
          :class="{ 'can-scroll-up': canScrollUp, 'can-scroll-down': canScrollDown }"
        >
          <div class="scroll-shadow scroll-shadow--top" aria-hidden="true"></div>
          <div
            ref="listScroll"
            class="list"
            :class="{ 'list--tree': tree && !isFiltering }"
            :role="tree && !isFiltering ? 'tree' : undefined"
            @scroll="updateScrollShadows"
          >
            <template v-if="isFiltering">
              <p v-if="!filteredRows.length" class="empty empty--filtered">
                {{ $t('study.pickerNoMatches', { query: filterQuery.trim() }) }}
              </p>
              <div v-for="entry in filteredRows" :key="entry.item.id" class="node-wrap">
                <button
                  type="button"
                  class="row"
                  :class="rowClasses(entry.item)"
                  :data-picker-id="String(entry.item.id)"
                  :disabled="busy || isCurrentItem(entry.item)"
                  @click="onSelectItem(entry.item)"
                >
                  <img v-if="entry.item.icon" class="icon" :src="entry.item.icon" alt="">
                  <span v-else-if="tree" class="row-ico" :class="isRootItem(entry.item) ? 'row-ico--deck' : 'row-ico--folder'" aria-hidden="true">
                    <svg v-if="isRootItem(entry.item)" width="15" height="15" viewBox="0 0 20 20" fill="none">
                      <rect x="3.5" y="4" width="13" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
                      <path d="M7 8.2h6M7 11.8h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                    </svg>
                    <svg v-else width="15" height="15" viewBox="0 0 20 20" fill="none">
                      <path d="M2.5 6.2A1.7 1.7 0 0 1 4.2 4.5h3.5l1.6 1.8h6.5a1.7 1.7 0 0 1 1.7 1.7v6.3a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V6.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
                    </svg>
                  </span>
                  <span class="copy">
                    <span class="row-name-line">
                      <strong class="row-title">{{ entry.item.title }}</strong>
                      <span v-if="isCurrentItem(entry.item)" class="curr-tag">{{ $t('study.pickerCurrent') }}</span>
                    </span>
                    <small v-if="entry.parentTrail">{{ entry.parentTrail }}</small>
                    <small v-else-if="entry.item.detail">{{ entry.item.detail }}</small>
                  </span>
                  <span v-if="tree || hasCount(entry.item)" class="row-right">
                    <span v-if="hasCount(entry.item)" class="card-count">{{ entry.item.count }}</span>
                    <span v-if="confirmLabel" class="radio-check" aria-hidden="true">
                      <svg v-if="isSelectedItem(entry.item)" width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2.2 6.2 4.8 8.8 9.8 3.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                  </span>
                </button>
              </div>
            </template>

            <template v-else-if="tree">
              <div v-for="entry in treeRows" :key="entry.item.id" class="node-wrap">
                <div v-if="entry.visualDepth > 0" class="guides" aria-hidden="true">
                  <span
                    v-for="level in entry.visualDepth"
                    :key="level"
                    class="guide-col"
                    :class="guideColClass(entry, level)"
                  ></span>
                </div>
                <button
                  type="button"
                  class="row row--tree"
                  :class="rowClasses(entry.item)"
                  :data-picker-id="String(entry.item.id)"
                  role="treeitem"
                  :aria-selected="String(isSelectedItem(entry.item))"
                  :aria-expanded="entry.hasChildren && entry.depth > 0 ? String(entry.isExpanded) : undefined"
                  :disabled="busy || isCurrentItem(entry.item)"
                  @click="onSelectItem(entry.item)"
                >
                  <span
                    v-if="entry.hasChildren && entry.depth > 0"
                    class="chev-btn"
                    :class="{ open: entry.isExpanded }"
                    role="button"
                    tabindex="-1"
                    :aria-label="entry.isExpanded ? $t('study.pickerCollapseAll') : $t('study.pickerExpandAll')"
                    @click.stop="toggleBranch(entry.item.id)"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M4.2 2.6 7.8 6 4.2 9.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </span>
                  <span class="row-ico" :class="entry.depth === 0 ? 'row-ico--deck' : 'row-ico--folder'" aria-hidden="true">
                    <svg v-if="entry.depth === 0" width="15" height="15" viewBox="0 0 20 20" fill="none">
                      <rect x="3.5" y="4" width="13" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
                      <path d="M7 8.2h6M7 11.8h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                    </svg>
                    <svg v-else width="15" height="15" viewBox="0 0 20 20" fill="none">
                      <path d="M2.5 6.2A1.7 1.7 0 0 1 4.2 4.5h3.5l1.6 1.8h6.5a1.7 1.7 0 0 1 1.7 1.7v6.3a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V6.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
                    </svg>
                  </span>
                  <span class="copy">
                    <span class="row-name-line">
                      <strong class="row-title">{{ entry.item.title }}</strong>
                      <span v-if="isCurrentItem(entry.item)" class="curr-tag">{{ $t('study.pickerCurrent') }}</span>
                      <span v-if="entry.hiddenDescendantCount > 0" class="child-badge">+{{ entry.hiddenDescendantCount }}</span>
                    </span>
                    <small v-if="entry.item.detail">{{ entry.item.detail }}</small>
                  </span>
                  <span class="row-right">
                    <span v-if="hasCount(entry.item)" class="card-count">{{ entry.item.count }}</span>
                    <span v-if="confirmLabel" class="radio-check" aria-hidden="true">
                      <svg v-if="isSelectedItem(entry.item)" width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2.2 6.2 4.8 8.8 9.8 3.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                  </span>
                </button>
              </div>
            </template>

            <template v-else>
              <button
                v-for="item in items"
                :key="item.id"
                type="button"
                class="row"
                :class="rowClasses(item)"
                :data-picker-id="String(item.id)"
                :style="item.depth ? { paddingLeft: `${18 + item.depth * 16}px` } : undefined"
                :disabled="busy || isCurrentItem(item)"
                @click="onSelectItem(item)"
              >
                <img v-if="item.icon" class="icon" :src="item.icon" alt="">
                <span class="copy">
                  <strong class="row-title">{{ item.title }}</strong>
                  <small v-if="item.detail">{{ item.detail }}</small>
                </span>
                <span v-if="confirmLabel" class="row-right">
                  <span class="radio-check" aria-hidden="true">
                    <svg v-if="isSelectedItem(item)" width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M2.2 6.2 4.8 8.8 9.8 3.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </span>
                </span>
              </button>
            </template>
          </div>
          <div class="scroll-shadow scroll-shadow--bottom" aria-hidden="true"></div>
        </div>

        <div v-if="tree && allowCreateFolder && createParent" class="new-folder-bar">
          <button
            v-if="!creatingFolder"
            type="button"
            class="new-folder-btn"
            :disabled="busy || createBusy"
            @click="startCreateFolder"
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
            </svg>
            <span>{{ createButtonLabel }}</span>
          </button>
          <form v-else class="new-folder-form" @submit.prevent="submitCreateFolder">
            <input
              ref="newFolderInput"
              v-model="newFolderName"
              type="text"
              class="new-folder-input"
              maxlength="80"
              :placeholder="$t('deck.folderNamePlaceholder')"
              :disabled="createBusy"
              @keydown.esc.stop="cancelCreateFolder"
            >
            <button
              type="button"
              class="mini-btn mini-btn--cancel"
              :disabled="createBusy"
              @click="cancelCreateFolder"
            >
              {{ $t('common.cancel') }}
            </button>
            <button
              type="submit"
              class="mini-btn mini-btn--add"
              :disabled="createBusy || !newFolderName.trim()"
            >
              {{ createBusy ? $t('common.loading') : $t('study.pickerAddFolder') }}
            </button>
          </form>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <footer class="sheet-footer" :class="{ 'sheet-footer--split': tree && confirmLabel }">
          <div v-if="tree && confirmLabel" class="dest-summary">
            <div class="dest-parent">{{ destinationParentLabel }}</div>
            <div class="dest-target">{{ destinationTargetLabel }}</div>
          </div>
          <div class="sheet-actions">
            <button type="button" class="mopiq-btn secondary" :disabled="busy || createBusy" @click="onCancel">
              {{ $t('common.cancel') }}
            </button>
            <button
              v-if="confirmLabel"
              type="button"
              class="mopiq-btn"
              :disabled="confirmDisabled"
              @click="$emit('confirm')"
            >
              <span v-if="busy" class="btn-spinner" aria-hidden="true"></span>
              <span>{{ busy ? (busyLabel || $t('common.loading')) : confirmLabel }}</span>
            </button>
          </div>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script>
import {
  ancestorIdsForItem,
  buildPickerTree,
  filterPickerItems,
  flattenPickerTree,
  pickerPathParts,
  resolveCreateFolderParent,
} from '../study/pickerTree';

const FILTER_THRESHOLD = 5;

export default {
  name: 'StudyPickerSheet',
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    fromPath: { type: String, default: '' },
    countBadge: { type: String, default: '' },
    emptyText: { type: String, default: '' },
    items: { type: Array, default: () => [] },
    selectedId: { type: [String, Number], default: null },
    currentId: { type: [String, Number], default: null },
    confirmLabel: { type: String, default: '' },
    busyLabel: { type: String, default: '' },
    busy: { type: Boolean, default: false },
    error: { type: String, default: '' },
    tree: { type: Boolean, default: false },
    allowCreateFolder: { type: Boolean, default: false },
    createBusy: { type: Boolean, default: false },
  },
  emits: ['dismiss', 'select', 'confirm', 'create-folder'],
  data() {
    return {
      filterQuery: '',
      collapsedIds: [],
      canScrollUp: false,
      canScrollDown: false,
      creatingFolder: false,
      newFolderName: '',
    };
  },
  computed: {
    titleId() {
      return `study-picker-${this.title.replace(/\s+/g, '-').toLowerCase() || 'sheet'}`;
    },
    fromParts() {
      return this.fromPath ? pickerPathParts(this.fromPath) : [];
    },
    isFiltering() {
      return Boolean(this.filterQuery.trim());
    },
    showTools() {
      return this.items.length >= FILTER_THRESHOLD || this.isFiltering;
    },
    treeData() {
      return this.tree ? buildPickerTree(this.items) : { roots: [], nodes: [] };
    },
    collapsedSet() {
      return new Set(this.collapsedIds);
    },
    treeRows() {
      if (!this.tree) return [];
      return flattenPickerTree(this.treeData.roots, this.collapsedSet);
    },
    branchIds() {
      return this.treeData.nodes
        .filter((node) => node.children.length > 0 && node.depth > 0)
        .map((node) => String(node.id));
    },
    anyBranchExpanded() {
      return this.branchIds.some((id) => !this.collapsedSet.has(id));
    },
    filteredRows() {
      return filterPickerItems(this.items, this.filterQuery);
    },
    selectedItem() {
      if (this.selectedId == null) return null;
      return this.items.find((item) => String(item.id) === String(this.selectedId)) || null;
    },
    createParent() {
      if (!this.tree || !this.allowCreateFolder) return null;
      return resolveCreateFolderParent(this.items, this.selectedId);
    },
    createButtonLabel() {
      if (!this.createParent) return this.$t('deck.addFolder');
      const isRoot = (this.createParent.depth || 0) === 0;
      return isRoot
        ? this.$t('study.pickerNewFolderIn', { folder: this.createParent.title })
        : this.$t('study.pickerNewSubfolderIn', { folder: this.createParent.title });
    },
    destinationParentLabel() {
      if (!this.selectedItem || this.isCurrentItem(this.selectedItem)) {
        return this.$t('study.pickerDestination');
      }
      const parts = pickerPathParts(this.selectedItem.fullPath || this.selectedItem.title);
      if (parts.length > 1) {
        return this.$t('study.pickerToParent', { parent: parts.slice(0, -1).join(' › ') });
      }
      return this.$t('study.pickerToRoot');
    },
    destinationTargetLabel() {
      if (!this.selectedItem || this.isCurrentItem(this.selectedItem)) {
        return this.$t('study.pickerChooseFolder');
      }
      return this.selectedItem.title;
    },
    confirmDisabled() {
      if (this.busy || this.createBusy || this.selectedId == null) return true;
      if (this.currentId != null && String(this.selectedId) === String(this.currentId)) return true;
      return false;
    },
  },
  watch: {
    open(isOpen) {
      if (isOpen) {
        this.filterQuery = '';
        this.collapsedIds = [];
        this.creatingFolder = false;
        this.newFolderName = '';
        this.expandAncestorsOf(this.selectedId);
        this.expandAncestorsOf(this.currentId);
        this.$nextTick(() => {
          this.scrollTargetIntoView(this.selectedId ?? this.currentId, 'center');
          this.updateScrollShadows();
        });
      }
    },
    items() {
      if (!this.open) return;
      this.expandAncestorsOf(this.selectedId);
      this.$nextTick(() => this.updateScrollShadows());
    },
    selectedId(nextId) {
      if (!this.open || nextId == null) return;
      this.expandAncestorsOf(nextId);
      this.$nextTick(() => this.updateScrollShadows());
    },
    filterQuery() {
      this.$nextTick(() => this.updateScrollShadows());
    },
    createBusy(busy, wasBusy) {
      if (wasBusy && !busy && !this.error && this.creatingFolder) {
        this.creatingFolder = false;
        this.newFolderName = '';
        this.$nextTick(() => {
          this.scrollTargetIntoView(this.selectedId, 'nearest');
          this.updateScrollShadows();
        });
      }
    },
  },
  methods: {
    hasCount(item) {
      return typeof item?.count === 'number' && Number.isFinite(item.count);
    },
    isRootItem(item) {
      return (item?.depth || 0) === 0;
    },
    isSelectedItem(item) {
      return this.selectedId != null && String(item.id) === String(this.selectedId);
    },
    isCurrentItem(item) {
      return this.currentId != null && String(item.id) === String(this.currentId);
    },
    rowClasses(item) {
      return {
        on: this.isSelectedItem(item) && !this.isCurrentItem(item),
        'is-current': this.isCurrentItem(item),
      };
    },
    guideColClass(entry, level) {
      if (level < entry.visualDepth) {
        return { trunk: Boolean(entry.ancestorHasNext[level]) };
      }
      return { elbow: true, 'has-next': entry.hasNextSibling };
    },
    onSelectItem(item) {
      if (this.busy || this.isCurrentItem(item)) return;
      this.$emit('select', item);
    },
    toggleBranch(id) {
      const key = String(id);
      if (this.collapsedSet.has(key)) {
        this.collapsedIds = this.collapsedIds.filter((item) => item !== key);
      } else {
        this.collapsedIds = [...this.collapsedIds, key];
      }
      this.$nextTick(() => this.updateScrollShadows());
    },
    toggleExpandAll() {
      if (this.anyBranchExpanded) {
        this.collapsedIds = [...this.branchIds];
      } else {
        this.collapsedIds = [];
      }
      this.$nextTick(() => this.updateScrollShadows());
    },
    expandAncestorsOf(id) {
      if (!this.tree || id == null) return;
      const ancestors = ancestorIdsForItem(this.treeData.nodes, id);
      if (!ancestors.length) return;
      const toExpand = new Set(ancestors);
      this.collapsedIds = this.collapsedIds.filter((key) => !toExpand.has(key));
    },
    clearFilter() {
      this.filterQuery = '';
      this.$nextTick(() => {
        this.$refs.searchInput?.focus?.();
        this.updateScrollShadows();
      });
    },
    jumpToCurrent() {
      if (this.currentId == null) return;
      this.filterQuery = '';
      this.expandAncestorsOf(this.currentId);
      this.$nextTick(() => {
        this.scrollTargetIntoView(this.currentId, 'center');
        this.updateScrollShadows();
      });
    },
    scrollTargetIntoView(id, block = 'nearest') {
      if (id == null) return;
      const scroller = this.$refs.listScroll;
      if (!scroller) return;
      const target = scroller.querySelector(`[data-picker-id="${CSS.escape(String(id))}"]`);
      target?.scrollIntoView?.({ block, behavior: 'smooth' });
    },
    updateScrollShadows() {
      const el = this.$refs.listScroll;
      if (!el) {
        this.canScrollUp = false;
        this.canScrollDown = false;
        return;
      }
      this.canScrollUp = el.scrollTop > 4;
      this.canScrollDown = el.scrollTop + el.clientHeight < el.scrollHeight - 4;
    },
    startCreateFolder() {
      this.creatingFolder = true;
      this.newFolderName = '';
      this.$nextTick(() => this.$refs.newFolderInput?.focus?.());
    },
    cancelCreateFolder() {
      this.creatingFolder = false;
      this.newFolderName = '';
    },
    submitCreateFolder() {
      const name = this.newFolderName.trim();
      if (!name || this.createBusy || !this.createParent) return;
      this.$emit('create-folder', { parent: this.createParent, name });
    },
    onCancel() {
      if (this.busy || this.createBusy) return;
      this.$emit('dismiss');
    },
  },
};
</script>

<style scoped>
.sheet-root {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.sheet-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
  cursor: pointer;
}
.sheet {
  position: relative;
  width: min(520px, 100%);
  max-height: min(90vh, 620px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 24px;
  box-shadow: 0 22px 54px rgba(15, 23, 42, 0.3);
  text-align: left;
}
.sheet-header {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 12px;
}
.head-copy {
  min-width: 0;
  flex: 1;
}
.title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.sheet-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 750;
  color: var(--title);
  letter-spacing: -0.015em;
}
.count-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  background: color-mix(in srgb, var(--blue-button) 14%, transparent);
  color: var(--blue-button);
}
.from-bar {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--text);
}
.from-label {
  color: var(--text-secondary);
}
.from-btn {
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.from-path {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}
.from-btn:hover .curr-loc {
  text-decoration: underline;
}
.from-sep {
  color: var(--text-secondary);
}
.curr-loc {
  font-weight: 650;
  color: var(--title);
}
.subtitle {
  margin: 6px 0 0;
  color: var(--text);
  font-size: 0.88rem;
}
.sheet-close {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 999px;
  border: 0;
  background: var(--inset-bg);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.14s, color 0.14s;
}
.sheet-close:hover:not(:disabled) {
  background: var(--split-rule);
  color: var(--title);
}
.sheet-close:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Pinned Search + Collapse Bar */
.picker-tools {
  flex-shrink: 0;
  padding: 0 20px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid var(--split-rule);
}
.search-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 11px;
  height: 34px;
  border-radius: 11px;
  background: var(--inset-bg);
  border: 1.5px solid transparent;
  color: var(--text-secondary);
  transition: border-color 0.14s, background 0.14s;
}
.search-wrap:focus-within {
  border-color: var(--blue-button);
  background: var(--card-bg);
}
.search-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--title);
  font: inherit;
  font-size: 0.84rem;
  outline: none;
}
.search-input::placeholder {
  color: var(--text-secondary);
}
.clear-search {
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
}
.expand-btn {
  height: 34px;
  padding: 0 10px;
  border-radius: 11px;
  border: 1px solid var(--split-rule);
  background: var(--card-bg);
  color: var(--text);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.14s, color 0.14s;
}
.expand-btn:hover {
  background: var(--inset-bg);
  color: var(--title);
}

/* Scrollable Middle Viewport + Edge Fade Shadows */
.scroll-shell {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.scroll-shadow {
  position: absolute;
  left: 0;
  right: 0;
  height: 18px;
  pointer-events: none;
  z-index: 4;
  opacity: 0;
  transition: opacity 0.18s;
}
.scroll-shadow--top {
  top: 0;
  background: linear-gradient(to bottom, rgba(15, 23, 42, 0.1), transparent);
}
.scroll-shadow--bottom {
  bottom: 0;
  background: linear-gradient(to top, rgba(15, 23, 42, 0.1), transparent);
}
.scroll-shell.can-scroll-up .scroll-shadow--top,
.scroll-shell.can-scroll-down .scroll-shadow--bottom {
  opacity: 1;
}

.list {
  overflow-y: auto;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  scrollbar-width: thin;
  scrollbar-color: var(--split-rule) transparent;
}
.list--tree {
  gap: 0;
}
.empty {
  margin: 12px 20px 18px;
  color: var(--text);
  font-size: 0.9rem;
}
.empty--filtered {
  margin: 24px 12px;
  text-align: center;
  color: var(--text-secondary);
}

/* Tree Node Wrapper + Seamless Multi-Level Guide Rails */
.node-wrap {
  position: relative;
  display: flex;
  align-items: stretch;
}
.guides {
  display: flex;
  align-items: stretch;
  flex-shrink: 0;
  pointer-events: none;
}
.guide-col {
  width: 18px;
  position: relative;
  flex-shrink: 0;
}
.guide-col.trunk::before {
  content: "";
  position: absolute;
  left: 9px;
  top: 0;
  bottom: 0;
  width: 1.5px;
  background: var(--split-rule);
}
.guide-col.elbow::before {
  content: "";
  position: absolute;
  left: 9px;
  top: 0;
  height: 50%;
  width: 10px;
  border-left: 1.5px solid var(--split-rule);
  border-bottom: 1.5px solid var(--split-rule);
  border-bottom-left-radius: 5px;
}
.guide-col.elbow.has-next::after {
  content: "";
  position: absolute;
  left: 9px;
  top: 50%;
  bottom: 0;
  width: 1.5px;
  background: var(--split-rule);
}

/* Interactive Row */
.row {
  flex: 1;
  min-width: 0;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  margin: 1.5px 0;
  border: 1.5px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--title);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s;
}
.row--tree {
  gap: 8px;
  padding: 6px 10px 6px 7px;
}
.row:hover:not(:disabled) {
  background: var(--inset-bg);
}
.row.on {
  background: color-mix(in srgb, var(--blue-button) 11%, transparent);
  border-color: var(--blue-button);
}
.row.is-current {
  cursor: default;
}
.row:disabled:not(.is-current) {
  opacity: 0.6;
  cursor: not-allowed;
}

.chev-btn {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border-radius: 6px;
  color: var(--text-secondary);
  display: grid;
  place-items: center;
  margin-left: -2px;
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
}
.chev-btn:hover {
  background: var(--split-rule);
  color: var(--title);
}
.chev-btn svg {
  transition: transform 0.15s ease;
}
.chev-btn.open svg {
  transform: rotate(90deg);
}

.row-ico {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: var(--inset-bg);
  color: var(--text);
}
.row-ico--deck {
  background: var(--tag-recent-bg);
  color: var(--tag-recent-fg);
}
.row.on .row-ico--folder {
  background: color-mix(in srgb, var(--blue-button) 16%, transparent);
  color: var(--blue-button);
}
.row.is-current .row-ico,
.row.is-current .row-title {
  opacity: 0.6;
}

.icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  object-fit: contain;
  background: var(--inset-bg);
  flex-shrink: 0;
}
.copy {
  flex: 1;
  min-width: 0;
}
.row-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.row-title {
  display: block;
  font-size: 0.9rem;
  font-weight: 650;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.copy small {
  display: block;
  margin-top: 1px;
  color: var(--text-secondary);
  font-size: 0.76rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.curr-tag {
  flex-shrink: 0;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--inset-bg);
  color: var(--text);
  border: 1px solid var(--split-rule);
}
.child-badge {
  flex-shrink: 0;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--inset-bg);
  color: var(--text);
}

.row-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.card-count {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.radio-check {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 1.5px solid var(--split-rule);
  display: grid;
  place-items: center;
  transition: background 0.14s, border-color 0.14s;
}
.row.on .radio-check {
  border-color: var(--blue-button);
  background: var(--blue-button);
  color: var(--button-text);
}
.row.is-current .radio-check {
  border-style: dashed;
  opacity: 0.4;
}

/* Inline Create Subfolder Bar */
.new-folder-bar {
  flex-shrink: 0;
  padding: 8px 14px;
  border-top: 1px solid var(--split-rule);
  background: var(--card-bg);
}
.new-folder-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1.5px dashed var(--split-rule);
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 650;
  cursor: pointer;
  transition: background 0.14s, border-color 0.14s;
}
.new-folder-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--blue-button) 9%, transparent);
  border-color: var(--blue-button);
}
.new-folder-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.new-folder-btn span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.new-folder-form {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 5px 4px 10px;
  border-radius: 11px;
  background: var(--inset-bg);
  border: 1.5px solid var(--blue-button);
}
.new-folder-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--title);
  font: inherit;
  font-size: 0.84rem;
  padding: 4px 0;
  outline: none;
}
.mini-btn {
  border: 0;
  border-radius: 8px;
  padding: 6px 10px;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}
.mini-btn--cancel {
  background: transparent;
  color: var(--text);
}
.mini-btn--add {
  background: var(--blue-button);
  color: var(--button-text);
}
.mini-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.error {
  flex-shrink: 0;
  color: var(--error);
  font-size: 0.84rem;
  margin: 8px 20px 0;
}

/* Pinned Footer */
.sheet-footer {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 18px 16px;
  border-top: 1px solid var(--split-rule);
  background: color-mix(in srgb, var(--inset-bg) 45%, var(--card-bg));
}
.sheet-footer--split {
  justify-content: space-between;
}
.dest-summary {
  min-width: 0;
  flex: 1;
}
.dest-parent {
  font-size: 0.72rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dest-target {
  font-size: 0.86rem;
  font-weight: 750;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 1px;
}
.sheet-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
}
.mopiq-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border-radius: 999px;
  background: var(--blue-button) !important;
  color: var(--button-text) !important;
  border: none !important;
  font-weight: 650 !important;
  padding: 9px 18px !important;
  cursor: pointer;
}
.mopiq-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.mopiq-btn.secondary {
  background: var(--secondary-btn-bg) !important;
  color: var(--secondary-btn-text) !important;
}
.btn-spinner {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: picker-spin 0.7s linear infinite;
}
@keyframes picker-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 520px) {
  .sheet-footer--split {
    flex-direction: column;
    align-items: stretch;
  }
  .sheet-actions {
    justify-content: flex-end;
  }
}
</style>
