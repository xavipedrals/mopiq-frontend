<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sheet-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-move-sheet-title"
      data-testid="library-move-sheet"
      @keydown.esc.stop.prevent="onCancel"
    >
      <button type="button" class="sheet-backdrop" :aria-label="$t('common.cancel')" @click="onCancel"></button>
      <section class="sheet">
        <header class="sheet-header">
          <button type="button" class="header-action" :disabled="saving" @click="onCancel">
            {{ $t('common.cancel') }}
          </button>
          <h2 id="library-move-sheet-title">
            {{ $t(mode === 'pickDecks' ? 'library.selectDecks' : 'library.moveDecks') }}
          </h2>
          <button
            v-if="mode === 'pickDecks'"
            type="button"
            class="header-action strong"
            data-testid="library-move-confirm"
            :disabled="saving || selectedDeckIds.length === 0"
            @click="confirmDeckSelection"
          >
            {{ saving ? $t('common.loading') : $t('library.moveDecks') }}
          </button>
          <span v-else class="header-spacer" aria-hidden="true"></span>
        </header>

        <div class="sheet-body">
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>

          <!-- Mode 1: Choose destination folder for deck(s) -->
          <template v-if="mode === 'move'">
            <p v-if="deckLabel" class="context-line">{{ deckLabel }}</p>
            <div class="group-card">
              <button
                type="button"
                class="dest-row"
                role="option"
                :aria-selected="currentFolderId === null"
                data-testid="library-destination-root"
                :disabled="saving"
                @click="$emit('choose-destination', null)"
              >
                <LibraryFolderIcon variant="root" size="row" />
                <span class="dest-name">{{ $t('library.notInFolder') }}</span>
                <span v-if="currentFolderId === null" class="dest-check" aria-hidden="true">✓</span>
              </button>
            </div>

            <div v-if="folders.length > 0" class="group-card">
              <button
                v-for="folder in folders"
                :key="folder.id"
                type="button"
                class="dest-row"
                role="option"
                :aria-selected="currentFolderId === folder.id"
                :data-testid="`library-destination-${folder.id}`"
                :disabled="saving"
                @click="$emit('choose-destination', folder.id)"
              >
                <LibraryFolderIcon
                  :emoji="folder.emoji"
                  :color="folder.backgroundColor"
                  :pending="folder.emojiPending || folder.backgroundColorPending"
                  size="row"
                />
                <span class="dest-name">{{ folder.name }}</span>
                <span v-if="currentFolderId === folder.id" class="dest-check" aria-hidden="true">✓</span>
              </button>
            </div>

            <div v-if="allowsNewFolder" class="group-card">
              <button
                type="button"
                class="dest-row new-folder-row"
                data-testid="library-move-new-folder"
                :disabled="saving"
                @click="$emit('create-folder-for-decks')"
              >
                <span class="plus-tile" aria-hidden="true">+</span>
                <span class="dest-name">{{ $t('library.newFolder') }}</span>
              </button>
            </div>
          </template>

          <!-- Mode 2: Pick existing decks to move into targetFolder -->
          <template v-else>
            <div v-if="availableDecks.length === 0" class="empty-pick">
              {{ $t('library.noResults') }}
            </div>
            <div v-else class="group-card">
              <button
                v-for="deck in availableDecks"
                :key="deck.id"
                type="button"
                class="dest-row"
                role="checkbox"
                :aria-checked="selectedDeckIds.includes(deck.id)"
                :data-testid="`library-pick-deck-${deck.id}`"
                :disabled="saving"
                @click="toggleDeck(deck.id)"
              >
                <span class="check-circle" :class="{ on: selectedDeckIds.includes(deck.id) }" aria-hidden="true">
                  <span v-if="selectedDeckIds.includes(deck.id)">✓</span>
                </span>
                <span class="dest-name">{{ deck.name }}</span>
              </button>
            </div>
          </template>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script>
import LibraryFolderIcon from './LibraryFolderIcon.vue';

export default {
  name: 'LibraryMoveSheet',
  components: { LibraryFolderIcon },
  props: {
    open: { type: Boolean, default: false },
    mode: { type: String, default: 'move' }, // 'move' | 'pickDecks'
    decksToMove: { type: Array, default: () => [] },
    availableDecks: { type: Array, default: () => [] },
    folders: { type: Array, default: () => [] },
    currentFolderId: { type: String, default: null },
    allowsNewFolder: { type: Boolean, default: true },
    saving: { type: Boolean, default: false },
    error: { type: String, default: '' },
  },
  emits: ['dismiss', 'choose-destination', 'create-folder-for-decks', 'confirm-pick-decks'],
  data() {
    return {
      selectedDeckIds: [],
    };
  },
  computed: {
    deckLabel() {
      if (this.decksToMove.length === 1) return this.decksToMove[0]?.name || '';
      if (this.decksToMove.length > 1) return this.$t('library.selectedCount', { count: this.decksToMove.length });
      return '';
    },
  },
  watch: {
    open(isOpen) {
      if (isOpen) this.selectedDeckIds = [];
    },
  },
  methods: {
    onCancel() {
      if (this.saving) return;
      this.$emit('dismiss');
    },
    toggleDeck(id) {
      if (this.selectedDeckIds.includes(id)) {
        this.selectedDeckIds = this.selectedDeckIds.filter(item => item !== id);
      } else {
        this.selectedDeckIds = [...this.selectedDeckIds, id];
      }
    },
    confirmDeckSelection() {
      const picked = this.availableDecks.filter(d => this.selectedDeckIds.includes(d.id));
      if (picked.length > 0) this.$emit('confirm-pick-decks', picked);
    },
  },
};
</script>

<style scoped>
.sheet-root {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.sheet-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(15, 23, 42, 0.42);
  cursor: default;
}
.sheet {
  position: relative;
  width: 100%;
  max-width: 440px;
  max-height: min(85vh, 640px);
  display: flex;
  flex-direction: column;
  background: var(--page-bg);
  border-radius: 24px;
  border: 1px solid var(--split-rule);
  box-shadow: 0 24px 60px rgba(2, 6, 23, 0.28);
  overflow: hidden;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--split-rule);
}
.sheet-header h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--title);
}
.header-spacer { width: 56px; }
.header-action {
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.96rem;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 8px;
  cursor: pointer;
}
.header-action.strong { font-weight: 700; }
.header-action:disabled { opacity: 0.45; cursor: default; }

.sheet-body {
  flex: 1 1 auto;
  overflow: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.context-line {
  margin: 0 4px;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text);
}
.form-error {
  margin: 0 4px;
  color: var(--error);
  font-size: 0.9rem;
}
.group-card {
  background: var(--card-bg);
  border: 1px solid var(--split-rule);
  border-radius: 16px;
  overflow: hidden;
}
.dest-row {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  min-height: 58px;
  font: inherit;
  color: var(--title);
  cursor: pointer;
  border-bottom: 1px solid var(--split-rule);
}
.dest-row:last-child { border-bottom: 0; }
.dest-row:hover { background: var(--list-selected); }
.dest-row:disabled { opacity: 0.55; cursor: default; }
.dest-name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 1rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dest-check {
  color: var(--blue-button);
  font-size: 1.15rem;
  font-weight: 700;
  flex: 0 0 auto;
}
.new-folder-row .dest-name {
  color: var(--blue-button);
  font-weight: 600;
}
.plus-tile {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--secondary-btn-bg);
  color: var(--secondary-btn-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  font-weight: 600;
  flex: 0 0 auto;
}
.check-circle {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  font-weight: 700;
  color: #FFFFFF;
  flex: 0 0 auto;
}
.check-circle.on {
  background: var(--blue-button);
  border-color: var(--blue-button);
}
.empty-pick {
  text-align: center;
  padding: 24px 16px;
  color: var(--text-secondary);
}
</style>
