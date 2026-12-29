<template>
  <form class="quizlet-step" @submit.prevent="submit">
    <h2 v-if="showTitle" id="add-deck-quizlet-title" class="quizlet-title">{{ $t('decks.quizletTitle') }}</h2>
    <p class="quizlet-subtitle">{{ $t('decks.quizletSubtitle') }}</p>

    <div class="quizlet-help">
      <button
        type="button"
        class="quizlet-help-toggle"
        :aria-expanded="showHowToExport ? 'true' : 'false'"
        @click="showHowToExport = !showHowToExport"
      >
        <svg class="help-info" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8h.01M11 12h1v4h1" />
        </svg>
        <span class="help-label">{{ $t('decks.quizletHowToExport') }}</span>
        <svg class="help-chevron" :class="{ open: showHowToExport }" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ol v-if="showHowToExport" class="quizlet-steps">
        <li><span class="step-num">1</span><span>{{ $t('decks.quizletStep1') }}</span></li>
        <li><span class="step-num">2</span><span>{{ $t('decks.quizletStep2') }}</span></li>
        <li><span class="step-num">3</span><span>{{ $t('decks.quizletStep3') }}</span></li>
        <li><span class="step-num">4</span><span>{{ $t('decks.quizletStep4') }}</span></li>
      </ol>
    </div>

    <label class="quizlet-field">
      <span class="sr-only">{{ $t('decks.quizletPlaceholder') }}</span>
      <textarea
        ref="textInput"
        v-model="pasteText"
        rows="8"
        :placeholder="$t('decks.quizletPlaceholder')"
        :disabled="busy"
      ></textarea>
    </label>

    <div class="quizlet-format">
      <button
        type="button"
        class="format-toggle"
        :aria-expanded="showFormatOptions ? 'true' : 'false'"
        @click="showFormatOptions = !showFormatOptions"
      >
        <span class="format-left">
          <svg class="format-sparkle" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z" />
          </svg>
          <span>{{ $t('decks.quizletFormatLabel') }}</span>
        </span>
        <span class="format-right">
          <span>{{ formatSummary }}</span>
          <svg class="help-chevron" :class="{ open: showFormatOptions }" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      <div v-if="showFormatOptions" class="format-body">
        <div class="format-group">
          <span class="format-group-label">{{ $t('decks.quizletBetweenTermDefinition') }}</span>
          <div class="format-chips">
            <button
              v-for="opt in termOptions"
              :key="opt.id"
              type="button"
              class="format-chip"
              :class="{ selected: !isAutoDetect && manualSettings.termDelimiter === opt.id }"
              :disabled="busy"
              @click="selectTermDelimiter(opt.id)"
            >
              {{ $t(opt.labelKey) }}
            </button>
          </div>
          <input
            v-if="!isAutoDetect && manualSettings.termDelimiter === 'custom'"
            v-model="manualSettings.customTermDelimiter"
            type="text"
            class="custom-sep-input"
            :placeholder="$t('decks.quizletCustomDelimiterPlaceholder')"
            :disabled="busy"
          >
        </div>

        <div class="format-group">
          <span class="format-group-label">{{ $t('decks.quizletBetweenCards') }}</span>
          <div class="format-chips">
            <button
              v-for="opt in cardOptions"
              :key="opt.id"
              type="button"
              class="format-chip"
              :class="{ selected: !isAutoDetect && manualSettings.cardDelimiter === opt.id }"
              :disabled="busy"
              @click="selectCardDelimiter(opt.id)"
            >
              {{ $t(opt.labelKey) }}
            </button>
          </div>
          <input
            v-if="!isAutoDetect && manualSettings.cardDelimiter === 'custom'"
            v-model="manualSettings.customCardDelimiter"
            type="text"
            class="custom-sep-input"
            :placeholder="$t('decks.quizletCustomDelimiterPlaceholder')"
            :disabled="busy"
          >
        </div>

        <label class="skip-header-row">
          <span>{{ $t('decks.quizletSkipHeader') }}</span>
          <input
            type="checkbox"
            :checked="!isAutoDetect && manualSettings.skipHeader"
            :disabled="busy"
            @change="toggleSkipHeader($event.target.checked)"
          >
        </label>

        <button
          v-if="!isAutoDetect"
          type="button"
          class="reset-auto-btn"
          :disabled="busy"
          @click="resetToAutoDetect"
        >
          ↺ {{ $t('decks.quizletResetAutoDetect') }}
        </button>
      </div>
    </div>

    <div v-if="cards.length" class="quizlet-preview">
      <div class="preview-count">{{ $t('decks.spreadsheetPreviewCount', { count: cards.length }) }}</div>
      <ul>
        <li v-for="(card, index) in previewCards" :key="index">
          <span class="q">{{ card.question }}</span>
          <span class="sep">→</span>
          <span class="a">{{ card.answer }}</span>
        </li>
      </ul>
    </div>

    <p v-if="displayError" class="quizlet-error">{{ displayError }}</p>

    <button type="submit" class="quizlet-submit" :disabled="busy || !trimmedText">
      {{ submitLabel }}
    </button>
  </form>
</template>

<script>
import {
  autoDetectSpreadsheet,
  defaultSpreadsheetSettings,
  parseSpreadsheet,
  QUIZLET_TAG,
} from '../study/spreadsheetImport';

const TERM_OPTIONS = [
  { id: 'tab', labelKey: 'decks.quizletDelimiterTab' },
  { id: 'comma', labelKey: 'decks.quizletDelimiterComma' },
  { id: 'semicolon', labelKey: 'decks.quizletDelimiterSemicolon' },
  { id: 'custom', labelKey: 'decks.quizletDelimiterCustom' },
];

const CARD_OPTIONS = [
  { id: 'newLine', labelKey: 'decks.quizletDelimiterNewline' },
  { id: 'blankLine', labelKey: 'decks.quizletDelimiterBlankLine' },
  { id: 'semicolon', labelKey: 'decks.quizletDelimiterSemicolon' },
  { id: 'custom', labelKey: 'decks.quizletDelimiterCustom' },
];

export default {
  name: 'QuizletImportPanel',
  props: {
    showTitle: { type: Boolean, default: true },
    existingDeck: { type: Boolean, default: false },
    busy: { type: Boolean, default: false },
    externalError: { type: String, default: '' },
  },
  emits: ['continue'],
  data() {
    return {
      pasteText: '',
      showHowToExport: false,
      showFormatOptions: false,
      isAutoDetect: true,
      manualSettings: defaultSpreadsheetSettings(),
      localError: '',
      termOptions: TERM_OPTIONS,
      cardOptions: CARD_OPTIONS,
    };
  },
  computed: {
    trimmedText() {
      return this.pasteText.trim();
    },
    parsedResult() {
      if (!this.trimmedText) {
        return { settings: defaultSpreadsheetSettings(), cards: [] };
      }
      if (this.isAutoDetect) {
        return autoDetectSpreadsheet(this.trimmedText, { sourceTag: QUIZLET_TAG });
      }
      return {
        settings: this.manualSettings,
        cards: parseSpreadsheet(this.trimmedText, this.manualSettings, { sourceTag: QUIZLET_TAG }),
      };
    },
    cards() {
      return this.parsedResult.cards;
    },
    previewCards() {
      return this.cards.slice(0, 5);
    },
    formatSummary() {
      if (this.isAutoDetect) return this.$t('decks.quizletFormatAutoDetect');
      const termMeta = TERM_OPTIONS.find((item) => item.id === this.manualSettings.termDelimiter);
      const cardMeta = CARD_OPTIONS.find((item) => item.id === this.manualSettings.cardDelimiter);
      const termLabel = this.manualSettings.termDelimiter === 'custom'
        ? (this.manualSettings.customTermDelimiter || this.$t('decks.quizletDelimiterCustom'))
        : this.$t(termMeta?.labelKey || 'decks.quizletDelimiterTab');
      const cardLabel = this.manualSettings.cardDelimiter === 'custom'
        ? (this.manualSettings.customCardDelimiter || this.$t('decks.quizletDelimiterCustom'))
        : this.$t(cardMeta?.labelKey || 'decks.quizletDelimiterNewline');
      return `${termLabel} · ${cardLabel}`;
    },
    displayError() {
      return this.localError || this.externalError;
    },
    submitLabel() {
      if (this.busy) return this.$t('common.loading');
      if (this.existingDeck && this.cards.length) {
        return this.$t('decks.spreadsheetImport', { count: this.cards.length });
      }
      return this.$t('decks.continue');
    },
  },
  watch: {
    pasteText() {
      this.localError = '';
    },
  },
  mounted() {
    this.$nextTick(() => this.$refs.textInput?.focus());
  },
  methods: {
    selectTermDelimiter(id) {
      if (this.isAutoDetect && this.trimmedText) {
        this.manualSettings = { ...this.parsedResult.settings };
      }
      this.isAutoDetect = false;
      this.manualSettings = { ...this.manualSettings, termDelimiter: id };
      this.localError = '';
    },
    selectCardDelimiter(id) {
      if (this.isAutoDetect && this.trimmedText) {
        this.manualSettings = { ...this.parsedResult.settings };
      }
      this.isAutoDetect = false;
      this.manualSettings = { ...this.manualSettings, cardDelimiter: id };
      this.localError = '';
    },
    toggleSkipHeader(checked) {
      if (this.isAutoDetect && this.trimmedText) {
        this.manualSettings = { ...this.parsedResult.settings };
      }
      this.isAutoDetect = false;
      this.manualSettings = { ...this.manualSettings, skipHeader: Boolean(checked) };
      this.localError = '';
    },
    resetToAutoDetect() {
      this.isAutoDetect = true;
      this.localError = '';
    },
    submit() {
      if (this.busy) return;
      if (!this.trimmedText) {
        this.localError = this.$t('decks.quizletEmptyError');
        return;
      }
      if (!this.cards.length) {
        this.showFormatOptions = true;
        this.localError = this.$t('decks.spreadsheetNoCards');
        return;
      }
      this.localError = '';
      this.$emit('continue', { text: this.trimmedText, cards: this.cards });
    },
  },
};
</script>

<style scoped>
.quizlet-step {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.quizlet-title {
  margin: 0;
  color: var(--title);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
}

.quizlet-subtitle {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
}

.quizlet-help {
  background: color-mix(in srgb, var(--blue-button) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--blue-button) 22%, transparent);
  border-radius: 18px;
  overflow: hidden;
}

.quizlet-help-toggle {
  width: 100%;
  border: none;
  background: transparent;
  padding: 13px 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--blue-button);
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.help-info {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.help-label {
  flex: 1;
}

.help-chevron {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.2s ease;
}

.help-chevron.open {
  transform: rotate(180deg);
}

.quizlet-steps {
  list-style: none;
  margin: 0;
  padding: 0 15px 15px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: var(--title);
  font-size: 0.87rem;
  line-height: 1.45;
}

.quizlet-steps li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.step-num {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: var(--blue-button);
  color: var(--card-bg);
  font-size: 12px;
  line-height: 1;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
  flex: 0 0 auto;
  margin-top: 1px;
}

.quizlet-field textarea {
  width: 100%;
  box-sizing: border-box;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--inset-bg);
  color: var(--title);
  font-family: inherit;
  font-size: 0.94rem;
  line-height: 1.5;
  padding: 13px 14px;
  resize: vertical;
  min-height: 170px;
}

.quizlet-field textarea:focus {
  outline: 2px solid color-mix(in srgb, var(--blue-button) 35%, transparent);
  border-color: var(--blue-button);
}

.quizlet-format {
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--inset-bg);
  overflow: hidden;
}

.format-toggle {
  width: 100%;
  border: none;
  background: transparent;
  padding: 13px 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  color: var(--title);
}

.format-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.93rem;
  font-weight: 600;
}

.format-sparkle {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: var(--blue-button);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.format-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--blue-button);
  font-size: 0.88rem;
  font-weight: 600;
}

.format-body {
  border-top: 1px solid var(--border);
  padding: 14px 15px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.format-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.format-group-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.format-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.format-chip {
  border: 1px solid var(--border);
  background: var(--card-bg);
  color: var(--title);
  border-radius: 999px;
  padding: 6px 11px;
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
}

.format-chip.selected {
  background: var(--blue-button);
  color: var(--card-bg);
  border-color: transparent;
  font-weight: 600;
}

.custom-sep-input {
  width: 100%;
  box-sizing: border-box;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--card-bg);
  color: var(--title);
  padding: 8px 10px;
  font-family: ui-monospace, SFMono-Regular, monospace;
  font-size: 0.85rem;
}

.skip-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.87rem;
  font-weight: 500;
  color: var(--title);
  cursor: pointer;
}

.skip-header-row input {
  width: 18px;
  height: 18px;
  accent-color: var(--blue-button);
}

.reset-auto-btn {
  align-self: flex-start;
  border: none;
  background: transparent;
  padding: 0;
  color: var(--blue-button);
  font-size: 0.83rem;
  font-weight: 600;
  cursor: pointer;
}

.quizlet-preview {
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--card-bg);
  padding: 12px 14px;
}

.preview-count {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--title);
  margin-bottom: 8px;
}

.quizlet-preview ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.quizlet-preview li {
  display: flex;
  gap: 6px;
  font-size: 0.83rem;
  color: var(--text-secondary);
}

.quizlet-preview .q {
  color: var(--title);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 46%;
}

.quizlet-preview .a {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.quizlet-error {
  margin: 0;
  color: #dc2626;
  font-size: 0.88rem;
}

.quizlet-submit {
  width: 100%;
  border: none;
  border-radius: 16px;
  background: var(--blue-button);
  color: var(--card-bg);
  font-size: 1rem;
  font-weight: 700;
  padding: 14px 18px;
  cursor: pointer;
}

.quizlet-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
</style>
