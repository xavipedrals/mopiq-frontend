<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sheet-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-folder-sheet-title"
      data-testid="library-folder-sheet"
      @keydown.esc.stop.prevent="onCancel"
    >
      <button type="button" class="sheet-backdrop" :aria-label="$t('common.cancel')" @click="onCancel"></button>
      <form class="sheet" @submit.prevent="submit">
        <header class="sheet-header">
          <button type="button" class="header-action" :disabled="saving" @click="onCancel">
            {{ $t('common.cancel') }}
          </button>
          <h2 id="library-folder-sheet-title">
            {{ $t(isEdit ? 'library.renameFolder' : 'library.newFolder') }}
          </h2>
          <button
            type="submit"
            class="header-action strong"
            data-testid="library-save-folder"
            :disabled="saving || !trimmedName"
          >
            {{ saving ? $t('common.loading') : $t('common.save') }}
          </button>
        </header>

        <div class="sheet-body">
          <div class="hero-card">
            <div class="hero-icon-wrap">
              <LibraryFolderIcon
                :emoji="usesAI ? null : emoji"
                :color="usesAI ? null : color"
                :automatic="usesAI"
                size="hero"
                elevated
              />
              <span class="hero-badge">
                {{ usesAI ? $t('library.badgeAi') : `✏️ ${$t('library.badgeCustom')}` }}
              </span>
            </div>
            <label class="name-field">
              <span class="sr-only">{{ $t('library.folderName') }}</span>
              <input
                ref="nameInput"
                v-model="name"
                type="text"
                maxlength="80"
                autocomplete="off"
                data-testid="library-folder-name-input"
                :placeholder="$t('library.folderName')"
                :disabled="saving"
              >
            </label>
          </div>

          <p v-if="displayError" class="form-error" role="alert">{{ displayError }}</p>

          <section class="appearance-section" :aria-label="$t('library.emojiAndColor')">
            <div class="group-heading">{{ $t('library.emojiAndColor') }}</div>
            <div class="group-card">
              <button
                type="button"
                class="radio-row"
                role="radio"
                :aria-checked="usesAI"
                data-testid="library-appearance-ai"
                :disabled="saving"
                @click="usesAI = true"
              >
                <span class="radio-dot" :class="{ on: usesAI }" aria-hidden="true"></span>
                <span class="radio-copy">
                  <strong>{{ $t('library.letAiChoose') }}</strong>
                  <small>{{ $t('library.aiChoiceHelp') }}</small>
                </span>
              </button>

              <button
                type="button"
                class="radio-row"
                role="radio"
                :aria-checked="!usesAI"
                data-testid="library-appearance-manual"
                :disabled="saving"
                @click="usesAI = false"
              >
                <span class="radio-dot" :class="{ on: !usesAI }" aria-hidden="true"></span>
                <span class="radio-copy">
                  <strong>{{ $t('library.chooseMyself') }}</strong>
                  <small>
                    {{ usesAI ? $t('library.chooseMyselfHelp') : $t('library.customSummary', { emoji, color: colorLabel(color) }) }}
                  </small>
                </span>
              </button>

              <div v-if="!usesAI" class="manual-pickers">
                <div class="picker-heading">{{ $t('library.color') }}</div>
                <div class="color-grid" role="radiogroup" :aria-label="$t('library.color')">
                  <button
                    v-for="item in colors"
                    :key="item.id"
                    type="button"
                    class="color-swatch"
                    :class="{ on: color === item.id }"
                    role="radio"
                    :aria-checked="color === item.id"
                    :aria-label="colorLabel(item.id)"
                    :data-testid="`library-color-${item.id}`"
                    :disabled="saving"
                    @click="color = item.id"
                  >
                    <span class="swatch-fill" :style="{ background: item.hex }">
                      <span v-if="color === item.id" class="swatch-check" aria-hidden="true">✓</span>
                    </span>
                  </button>
                </div>

                <div class="picker-heading">{{ $t('library.emoji') }}</div>
                <div class="emoji-grid" role="radiogroup" :aria-label="$t('library.emoji')">
                  <button
                    v-for="glyph in emojis"
                    :key="glyph"
                    type="button"
                    class="emoji-cell"
                    :class="{ on: emoji === glyph }"
                    role="radio"
                    :aria-checked="emoji === glyph"
                    :aria-label="glyph"
                    :data-testid="`library-emoji-${glyph}`"
                    :disabled="saving"
                    @click="selectEmoji(glyph)"
                  >
                    {{ glyph }}
                  </button>
                  <button
                    type="button"
                    class="emoji-cell more-cell"
                    :class="{ on: Boolean(customEmoji) }"
                    :aria-label="customEmoji || $t('library.moreEmoji')"
                    data-testid="library-more-emoji"
                    :disabled="saving"
                    @click="showCustomEmoji = !showCustomEmoji"
                  >
                    {{ customEmoji || '…' }}
                  </button>
                </div>

                <div v-if="showCustomEmoji" class="custom-emoji-row">
                  <input
                    v-model="customEmojiDraft"
                    type="text"
                    maxlength="16"
                    :placeholder="$t('library.chooseEmoji')"
                    data-testid="library-custom-emoji-input"
                    :disabled="saving"
                  >
                  <button type="button" class="apply-emoji-btn" :disabled="saving" @click="applyCustomEmoji">
                    {{ $t('common.ok') }}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </form>
    </div>
  </Teleport>
</template>

<script>
import LibraryFolderIcon from './LibraryFolderIcon.vue';
import {
  DEFAULT_FOLDER_COLOR,
  DEFAULT_FOLDER_EMOJI,
  LIBRARY_EMOJI_SUGGESTIONS,
  LIBRARY_FOLDER_COLORS,
  folderManualAppearance,
  hasDuplicateFolderName,
  isValidFolderEmoji,
  isValidFolderName,
  normalizeFolderName,
} from '../study/libraryOrganization';

export default {
  name: 'LibraryFolderSheet',
  components: { LibraryFolderIcon },
  props: {
    open: { type: Boolean, default: false },
    folder: { type: Object, default: null },
    snapshot: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    serverError: { type: String, default: '' },
  },
  emits: ['dismiss', 'save'],
  data() {
    return {
      colors: LIBRARY_FOLDER_COLORS,
      emojis: LIBRARY_EMOJI_SUGGESTIONS,
      name: '',
      usesAI: true,
      emoji: DEFAULT_FOLDER_EMOJI,
      color: DEFAULT_FOLDER_COLOR,
      showCustomEmoji: false,
      customEmojiDraft: '',
      localError: '',
    };
  },
  computed: {
    isEdit() {
      return Boolean(this.folder);
    },
    trimmedName() {
      return normalizeFolderName(this.name);
    },
    customEmoji() {
      return this.emoji && !this.emojis.includes(this.emoji) ? this.emoji : '';
    },
    displayError() {
      return this.localError || this.serverError;
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) this.resetForm();
      },
    },
    folder() {
      if (this.open) this.resetForm();
    },
  },
  methods: {
    resetForm() {
      this.localError = '';
      this.showCustomEmoji = false;
      this.customEmojiDraft = '';
      if (this.folder) {
        const manual = folderManualAppearance(this.folder);
        this.name = this.folder.name || '';
        this.usesAI = manual == null;
        this.emoji = manual?.emoji || this.folder.emoji || DEFAULT_FOLDER_EMOJI;
        this.color = manual?.color || this.folder.backgroundColor || DEFAULT_FOLDER_COLOR;
      } else {
        this.name = '';
        this.usesAI = true;
        this.emoji = DEFAULT_FOLDER_EMOJI;
        this.color = DEFAULT_FOLDER_COLOR;
      }
      this.$nextTick(() => {
        this.$refs.nameInput?.focus();
      });
    },
    colorLabel(id) {
      return this.$t(`library.colors.${id}`);
    },
    selectEmoji(glyph) {
      this.emoji = glyph;
      this.localError = '';
      this.showCustomEmoji = false;
    },
    applyCustomEmoji() {
      const candidate = this.customEmojiDraft.trim();
      if (!isValidFolderEmoji(candidate)) {
        this.localError = this.$t('library.invalidEmoji');
        return;
      }
      this.emoji = candidate;
      this.localError = '';
      this.showCustomEmoji = false;
    },
    onCancel() {
      if (this.saving) return;
      this.$emit('dismiss');
    },
    submit() {
      if (this.saving) return;
      this.localError = '';
      if (!isValidFolderName(this.name)) {
        this.localError = this.$t('library.invalidName');
        return;
      }
      if (hasDuplicateFolderName(this.snapshot, this.name, this.folder?.id || null)) {
        this.localError = this.$t('library.duplicateName');
        return;
      }
      if (!this.usesAI && !isValidFolderEmoji(this.emoji)) {
        this.localError = this.$t('library.invalidEmoji');
        return;
      }
      this.$emit('save', {
        name: this.trimmedName,
        automatic: this.usesAI,
        appearance: this.usesAI ? null : { emoji: this.emoji, color: this.color },
      });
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
  max-width: 460px;
  max-height: min(88vh, 720px);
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
.header-action {
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.98rem;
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
  gap: 14px;
}
.hero-card {
  background: var(--card-bg);
  border-radius: 18px;
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  border: 1px solid var(--split-rule);
}
.hero-icon-wrap { position: relative; }
.hero-badge {
  position: absolute;
  right: -10px;
  bottom: -6px;
  background: var(--card-bg);
  color: var(--title);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--split-rule);
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.14);
}
.name-field { width: 100%; }
.name-field input {
  width: 100%;
  height: 48px;
  border: 1px solid transparent;
  border-radius: 14px;
  background: var(--inset-bg);
  color: var(--title);
  font: inherit;
  font-size: 1.08rem;
  font-weight: 600;
  text-align: center;
  padding: 0 14px;
}
.name-field input:focus {
  outline: none;
  border-color: var(--blue-button);
  background: var(--card-bg);
}
.form-error {
  margin: 0;
  color: var(--error);
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0 4px;
}

.group-heading {
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
  margin: 0 0 8px 6px;
}
.group-card {
  background: var(--card-bg);
  border: 1px solid var(--split-rule);
  border-radius: 16px;
  overflow: hidden;
}
.radio-row {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
  border-bottom: 1px solid var(--split-rule);
  font: inherit;
}
.radio-row:last-child { border-bottom: 0; }
.radio-row:hover { background: var(--list-selected); }
.radio-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.radio-dot.on { border-color: var(--blue-button); }
.radio-dot.on::after {
  content: "";
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--blue-button);
}
.radio-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.radio-copy strong { font-size: 0.95rem; font-weight: 600; color: var(--title); }
.radio-copy small { font-size: 0.82rem; color: var(--text-secondary); line-height: 1.35; }

.manual-pickers {
  padding: 12px 14px 14px;
  border-top: 1px solid var(--split-rule);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.picker-heading {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
}
.color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.color-swatch {
  width: 34px;
  height: 34px;
  padding: 3px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.color-swatch.on { border-color: var(--blue-button); }
.swatch-fill {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.12);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.swatch-check { font-size: 0.78rem; font-weight: 800; color: rgba(15, 23, 42, 0.75); }

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}
.emoji-cell {
  height: 44px;
  border-radius: 14px;
  border: 2px solid transparent;
  background: transparent;
  font-size: 1.5rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.emoji-cell:hover { background: var(--list-selected); }
.emoji-cell.on {
  background: rgba(10, 122, 255, 0.14);
  border-color: var(--blue-button);
}
.more-cell { font-size: 1.15rem; font-weight: 700; color: var(--blue-button); }

.custom-emoji-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
.custom-emoji-row input {
  flex: 1;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--split-rule);
  background: var(--inset-bg);
  color: var(--title);
  font: inherit;
  padding: 0 12px;
}
.apply-emoji-btn {
  border: 0;
  border-radius: 10px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-weight: 600;
  padding: 0 14px;
  cursor: pointer;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
