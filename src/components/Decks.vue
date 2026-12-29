<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sheet-root"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      @keydown.esc="onEscape"
    >
      <button type="button" class="sheet-backdrop" :aria-label="$t('common.close')" @click="closeCreate"></button>
      <section class="sheet" :class="sheetClass">
        <header class="sheet-header" :class="{ 'has-status-pill': Boolean(magicStatusPill) }">
          <button
            type="button"
            class="sheet-nav glass-action glass-action--icon"
            :aria-label="showCloseNav ? $t('common.close') : $t('common.back')"
            :disabled="saving"
            @click="onNav"
          >
            <svg v-if="showCloseNav" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <span v-if="magicStatusPill" class="sheet-status-pill" :class="`tone-${magicStatusPill.tone}`">
            <svg
              v-if="magicStatusPill.tone === 'plus'"
              class="sheet-status-mark"
              viewBox="0 0 52 38"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M51.96,21.05 C51.66,24.52 49.54,26.91 46.38,28.13 C45.80,28.35 45.22,28.55 44.63,28.75 C44.48,29.74 44.41,30.74 44.41,31.74 C44.41,33.91 43.99,36.92 41.38,37.44 C39.23,37.87 37.25,36.04 35.58,34.98 C34.15,34.07 32.64,33.27 31.08,32.59 C29.73,32.01 28.30,31.48 27.30,30.41 C27.14,30.25 27.00,30.07 26.87,29.88 C23.47,31.28 19.10,29.85 16.62,27.31 C13.65,27.83 10.40,27.73 7.48,27.05 C4.23,26.28 1.28,24.03 0.36,20.77 C-0.43,17.96 0.10,14.86 1.63,12.39 C2.79,10.53 4.51,9.04 6.57,8.27 C6.86,8.17 7.15,8.08 7.45,8.02 C7.83,5.54 9.38,3.26 11.52,1.93 C13.86,0.48 16.85,0.16 19.48,0.97 C20.19,1.19 20.86,1.48 21.50,1.84 C21.86,1.50 22.27,1.20 22.69,0.97 C24.38,0.04 26.38,-0.10 28.30,0.06 C30.01,0.20 31.73,0.58 33.22,1.43 C33.72,1.72 34.19,2.06 34.61,2.44 C39.32,0.51 45.14,4.47 47.04,8.70 C47.56,9.86 47.86,11.17 47.82,12.45 C48.16,12.65 48.49,12.88 48.80,13.14 C51.10,15.04 52.22,18.11 51.96,21.05 Z" />
            </svg>
            <span v-else class="sheet-status-dot" aria-hidden="true"></span>
            <span>{{ magicStatusPill.label }}</span>
          </span>
        </header>

        <div class="sheet-page">
          <div v-if="page === 'options'" class="options">
            <h2 id="add-deck-title" class="page-title tight">{{ $t('decks.chooseTitle') }}</h2>
            <button type="button" class="option create" @click="go('setName')">
              <span class="copy">
                <strong>{{ $t('decks.createOptionTitle') }}</strong>
                <small>{{ $t('decks.createOptionBody') }}</small>
              </span>
              <img src="/add-deck/create-deck-big.png" alt="">
            </button>
            <button type="button" class="option magic" @click="go('magic')">
              <span class="copy">
                <strong>{{ $t('decks.magicOptionTitle') }}</strong>
                <small>{{ $t('decks.magicOptionBody') }}</small>
                <span class="pills">
                  <span v-for="pill in magicPills" :key="pill.id" class="pill" :style="pill.style">{{ pill.label }}</span>
                  <span class="and-more">{{ $t('decks.magicAndMore') }}</span>
                </span>
              </span>
              <img src="/add-deck/magician-hat.png" alt="">
            </button>
          </div>

          <form v-else-if="page === 'setName'" class="step name-step" @submit.prevent="submitName">
            <h2 id="add-deck-name-title" class="page-title">{{ $t('decks.setNameTitle') }}</h2>
            <p class="page-body">{{ $t('decks.setNameBody') }}</p>
            <label class="field">
              <span class="sr-only">{{ $t('settings.namePlaceholder') }}</span>
              <input
                ref="nameInput"
                v-model="name"
                type="text"
                maxlength="120"
                :placeholder="$t('settings.namePlaceholder')"
                :disabled="saving"
              >
            </label>
            <button type="button" class="name-topic-row" :disabled="saving" @click="openTopicPicker">
              <AutomaticTopicTile :topic="rowTopic" :working="automaticTopic && topicSuggestion.phase === 'reading'" />
              <span class="name-topic-copy"><span>{{ $t('decks.topicPrefix') }} <strong>{{ rowTopic ? $topic(rowTopic) : $t('decks.topicAuto') }}</strong></span><small v-if="automaticTopic" role="status">{{ rowHelp }}</small></span>
              <TablerIcon name="chevronRight" />
            </button>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <button type="submit" class="primary-btn" :disabled="saving">
              {{ saving ? $t('common.loading') : $t('decks.continue') }}
            </button>
          </form>

          <form v-else-if="page === 'pickTopic'" class="step topic-step" @submit.prevent="submitTopic">
            <h2 id="add-deck-topic-title" class="page-title">{{ $t('decks.selectTagTitle') }}</h2>
            <p class="page-body">{{ $t('decks.selectTagBody') }}</p>
            <div class="topic-picker">
              <DeckTopicsPicker
                v-model="topicDraft"
                allow-automatic
                :suggestion="topicSuggestion"
                :disabled="saving"
                labelled-by="add-deck-topic-title"
              />
            </div>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <button type="submit" class="primary-btn" :disabled="saving">
              {{ saving ? $t('common.loading') : $t('common.save') }}
            </button>
          </form>

          <div v-else-if="page === 'magic'" class="magic-list">
            <h2 id="add-deck-magic-title" class="page-title">{{ $t('decks.magicOptionTitle') }}</h2>
            <button
              v-for="option in magicOptions"
              :key="option.id"
              type="button"
              class="magic-row"
              @click="selectMagic(option)"
            >
              <span class="magic-icon" :style="{ background: option.bg, color: option.fg }">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path v-for="(d, index) in option.icon" :key="index" :d="d" />
                </svg>
              </span>
              <span class="magic-label">{{ $t(option.titleKey) }}</span>
              <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <div v-else-if="page === 'quizlet'" class="step">
            <QuizletImportPanel
              :busy="saving"
              :external-error="formError"
              @continue="continueQuizlet"
            />
          </div>

          <form v-else-if="page === 'spreadsheet'" class="step" @submit.prevent="continueSpreadsheet">
            <h2 id="add-deck-sheets-title" class="page-title left">{{ $t('decks.spreadsheetTitle') }}</h2>
            <p class="page-body left">{{ $t('decks.addSpreadsheetBody') }}</p>
            <input
              ref="fileInput"
              class="file-input"
              type="file"
              accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
              :disabled="saving"
              @change="onSpreadsheetFile"
            >
            <button type="button" class="dropzone" :disabled="saving" @click="pickSpreadsheet">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z" fill="none" stroke="currentColor" stroke-width="1.8"/>
                <path d="M14 3v6h6" fill="none" stroke="currentColor" stroke-width="1.8"/>
                <path d="M12 11v6M9 14h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
              <span class="drop-title">{{ $t('decks.spreadsheetUpload') }}</span>
              <span class="drop-hint">{{ $t('decks.spreadsheetUploadHint') }}</span>
            </button>
            <p class="or">{{ $t('decks.spreadsheetOr') }}</p>
            <label class="field">
              <span class="sr-only">{{ $t('decks.spreadsheetPlaceholder') }}</span>
              <textarea
                ref="pasteInput"
                v-model="pasteText"
                rows="7"
                :placeholder="$t('decks.spreadsheetPlaceholder')"
                :disabled="saving"
              ></textarea>
            </label>
            <div v-if="detectedCards.length" class="preview">
              <div class="preview-count">{{ $t('decks.spreadsheetPreviewCount', { count: detectedCards.length }) }}</div>
              <ul>
                <li v-for="(card, index) in previewCards" :key="index">
                  <span class="q">{{ card.question }}</span>
                  <span class="sep">→</span>
                  <span class="a">{{ card.answer }}</span>
                </li>
              </ul>
            </div>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <button type="submit" class="primary-btn" :disabled="saving || !detectedCards.length">
              {{ $t('decks.continue') }}
            </button>
          </form>

          <div v-else-if="page === 'magicImport'" class="step">
            <MagicImportPanel
              :source="magicSource"
              :is-premium="isPremium"
              @busy="saving = $event"
              @layout="magicLayout = $event"
              @status-pill="magicStatusPill = $event"
              @queued="onMagicQueued"
              @background="onMagicBackground"
              @done="onMagicDone"
              @upgrade="onMagicUpgrade"
            />
          </div>

          <div v-else-if="page === 'appOnly'" class="app-only">
            <h2 id="add-deck-app-title" class="page-title">{{ $t('decks.appOnlyTitle') }}</h2>
            <p class="page-body">{{ $t('decks.appOnlyBody', { name: $t(appOnlyNameKey) }) }}</p>
            <a class="primary-btn store" :href="storeUrl" target="_blank" rel="noopener">{{ $t('common.downloadApp') }}</a>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script>
import { classifyDeckTopic } from '../api/deckTopicSuggestion';
import { AUTOMATIC_TOPIC, createTopicSuggestionModel } from '../study/deckTopicSuggestion';
import { getCurrentUser } from '../auth/session';
import AutomaticTopicTile from './AutomaticTopicTile.vue';
import TablerIcon from './TablerIcon.vue';
import { getDisplayDeckTopic } from '../utils';
import { trackProductEvent } from '../analytics';
import { createDeck, createDeckFromSpreadsheet } from '../api/mopiq';
import { MAX_DECK_NAME_LENGTH } from '../api/emptyDeck';
import { APP_STORE_URL } from '../constants';
import DeckTopicsPicker from './DeckTopicsPicker.vue';
import MagicImportPanel from './MagicImportPanel.vue';
import QuizletImportPanel from './QuizletImportPanel.vue';
import { MAGIC_SOURCES, magicImportRoute } from '../study/magicImport';
import {
  autoDetectSpreadsheet,
  decodeSpreadsheetBytes,
  deckNameFromFilename,
  MAX_SPREADSHEET_BYTES,
  MAX_SPREADSHEET_CHARS,
} from '../study/spreadsheetImport';

const MAGIC_COLORS = [
  { bg: '#BBF7D0', fg: '#16a34a' },
  { bg: '#a7f3d0', fg: '#059669' },
  { bg: '#99f6e4', fg: '#0d9488' },
  { bg: '#a5f3fc', fg: '#0891b2' },
  { bg: '#bae6fd', fg: '#0284c7' },
  { bg: '#bfdbfe', fg: '#2563eb' },
  { bg: '#c7d2fe', fg: '#4f46e5' },
  { bg: '#ddd6fe', fg: '#7c3aed' },
];

export default {
  name: 'CreateDeckSheet',
  components: { DeckTopicsPicker, MagicImportPanel, QuizletImportPanel, AutomaticTopicTile, TablerIcon },
  props: {
    open: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
  },
  emits: ['dismiss', 'created', 'queued', 'background'],
  data() {
    return {
      saving: false,
      pages: ['options'],
      topicPurpose: 'create',
      name: '',
      topicId: AUTOMATIC_TOPIC,
      topicDraft: AUTOMATIC_TOPIC,
      topicSuggestion: { phase: 'idle' },
      pasteText: '',
      detectedCards: [],
      quizletText: '',
      quizletCards: [],
      detectTimer: 0,
      formError: '',
      appOnlyNameKey: 'decks.magicAiPrompt',
      magicSource: 'aiPrompt',
      magicLayout: '',
      magicStatusPill: null,
      storeUrl: APP_STORE_URL,
    };
  },
  created() {
    this._topicModel = createTopicSuggestionModel({ classify: classifyDeckTopic, getIdentity: () => getCurrentUser()?.supabaseUid || '', onChange: state => { this.topicSuggestion = state; } });
  },
  computed: {
    automaticTopic() { return this.topicId === AUTOMATIC_TOPIC; },
    rowTopic() { return !this.automaticTopic ? getDisplayDeckTopic(this.topicId) : this.topicSuggestion.phase === 'suggested' ? getDisplayDeckTopic(this.topicSuggestion.topicKey) : null; },
    rowHelp() { return this.$t(this.topicSuggestion.phase === 'reading' ? 'decks.topicReading' : this.rowTopic ? 'decks.topicAiPicked' : 'decks.topicAutoHelp'); },
    page() {
      return this.pages[this.pages.length - 1] || 'options';
    },
    isRootPage() {
      return this.page === 'options';
    },
    isAnkiProgressLayout() {
      return this.page === 'magicImport' && (this.magicLayout === 'anki-progress' || this.magicLayout === 'anki-plus-limit');
    },
    showCloseNav() {
      return this.isRootPage || this.isAnkiProgressLayout;
    },
    titleId() {
      return {
        options: 'add-deck-title',
        setName: 'add-deck-name-title',
        pickTopic: 'add-deck-topic-title',
        magic: 'add-deck-magic-title',
        quizlet: 'add-deck-quizlet-title',
        spreadsheet: 'add-deck-sheets-title',
        magicImport: 'add-deck-import-title',
        appOnly: 'add-deck-app-title',
      }[this.page] || 'add-deck-title';
    },
    sheetClass() {
      if (this.page === 'magicImport' && this.magicLayout === 'pdf-pages') return 'sheet-pdf';
      if (this.page === 'magicImport' && this.magicLayout === 'anki-plus-limit') return 'sheet-anki-progress sheet-anki-plus-limit';
      if (this.isAnkiProgressLayout) return 'sheet-anki-progress';
      return {
        options: 'sheet-options',
        magic: 'sheet-magic',
        quizlet: 'sheet-wide',
        spreadsheet: 'sheet-wide',
        magicImport: 'sheet-wide',
        pickTopic: 'sheet-topics',
        appOnly: 'sheet-app',
      }[this.page] || 'sheet-step';
    },
    magicOptions() {
      return MAGIC_SOURCES.map((option, index) => ({
        ...option,
        ...MAGIC_COLORS[index % MAGIC_COLORS.length],
      }));
    },
    magicPills() {
      return [
        { id: 'pdf', label: this.$t('decks.magicPdf'), style: { background: '#FECACA', color: '#DC2626' } },
        { id: 'audio', label: this.$t('decks.pillAudio'), style: { background: '#FED7AA', color: '#EA580C' } },
        { id: 'text', label: this.$t('decks.pillText'), style: { background: '#FEF08A', color: '#CA8A04' } },
        { id: 'anki', label: this.$t('decks.pillAnki'), style: { background: '#D9F99D', color: '#65A30D' } },
        { id: 'youtube', label: this.$t('decks.pillYoutube'), style: { background: '#BAE6FD', color: '#0284C7' } },
      ];
    },
    previewCards() {
      return this.detectedCards.slice(0, 5);
    },
  },
  watch: {
    name(value) { if (this.open && this.automaticTopic) this._topicModel?.nameChanged(value); },
    open(isOpen) {
      if (!isOpen) { this._topicModel?.cancel(); return; }
      this.resetCreateForm();
    },
    page(page) {
      if (['setName', 'pickTopic', 'spreadsheet', 'quizlet'].includes(page)) {
        if (this.automaticTopic) this._topicModel?.nameChanged(this.name);
      } else this._topicModel?.cancel();
      if (page !== 'magicImport') {
        this.magicLayout = '';
        this.magicStatusPill = null;
      }
      this.formError = '';
      this.$nextTick(() => {
        if (page === 'setName') this.$refs.nameInput?.focus();
        if (page === 'spreadsheet') this.$refs.pasteInput?.focus();
      });
    },
    pasteText() {
      clearTimeout(this.detectTimer);
      this.detectTimer = setTimeout(() => this.detectPaste(), 150);
    },
  },
  beforeUnmount() {
    clearTimeout(this.detectTimer);
    this._topicModel?.cancel();
  },
  methods: {
    resetCreateForm() {
      this.pages = ['options'];
      this.topicPurpose = 'create';
      this.name = '';
      this._topicModel?.cancel();
      this.topicId = AUTOMATIC_TOPIC;
      this.topicDraft = AUTOMATIC_TOPIC;
      this.topicSuggestion = { phase: 'idle' };
      this.pasteText = '';
      this.detectedCards = [];
      this.formError = '';
      this.saving = false;
      this.appOnlyNameKey = 'decks.magicAiPrompt';
      this.magicLayout = '';
      this.magicStatusPill = null;
    },
    go(page) {
      if (this.saving) return;
      if (page === 'setName') void trackProductEvent('create_create_deck');
      this.pages = [...this.pages, page];
    },
    onNav() {
      if (this.saving) return;
      if (this.isRootPage || this.isAnkiProgressLayout) this.closeCreate();
      else this.pages = this.pages.slice(0, -1);
    },
    onEscape() {
      this.onNav();
    },
    closeCreate() {
      if (this.saving) return;
      this._topicModel?.cancel();
      this.$emit('dismiss');
    },
    submitName() {
      const name = this.name.trim().slice(0, MAX_DECK_NAME_LENGTH);
      if (!name) {
        this.formError = this.$t('settings.nameRequired');
        return;
      }
      this.name = name;
      void this.createEmpty();
    },
    selectMagic(option) {
      const route = magicImportRoute(option.id);
      if (route === 'quizlet') {
        this.go('quizlet');
        return;
      }
      if (route === 'spreadsheet') {
        this.go('spreadsheet');
        return;
      }
      if (route === 'appOnly') {
        this.appOnlyNameKey = option.titleKey;
        this.go('appOnly');
        return;
      }
      if (route !== 'job') return;
      this.magicSource = option.id;
      this.go('magicImport');
    },
    onMagicQueued(deck) {
      this.$emit('queued', deck);
    },
    onMagicBackground(job) {
      this.$emit('background', job);
    },
    onMagicDone(deck) {
      this.$emit('created', deck);
    },
    onMagicUpgrade() {
      this.closeCreate();
      this.$router.push('/pricing');
    },
    pickSpreadsheet() {
      this.$refs.fileInput?.click();
    },
    detectPaste() {
      const text = this.pasteText.trim();
      this.detectedCards = text ? autoDetectSpreadsheet(text).cards : [];
    },
    async onSpreadsheetFile(event) {
      const file = event.target?.files?.[0];
      event.target.value = '';
      if (!file) return;
      if (file.size > MAX_SPREADSHEET_BYTES) {
        this.formError = this.$t('decks.spreadsheetTooLarge');
        return;
      }
      try {
        const buffer = await file.arrayBuffer();
        const text = decodeSpreadsheetBytes(buffer);
        if (text.length > MAX_SPREADSHEET_CHARS) {
          this.formError = this.$t('decks.spreadsheetTooLarge');
          return;
        }
        this.pasteText = text;
        this.formError = '';
        if (!this.name.trim()) this.name = deckNameFromFilename(file.name);
        this.$nextTick(() => this.detectPaste());
      } catch {
        this.formError = this.$t('decks.spreadsheetReadError');
      }
    },
    continueQuizlet({ text, cards }) {
      this.quizletText = text;
      this.quizletCards = cards;
      this.name = this.$t('decks.quizletDefaultDeckName');
      this.formError = '';
      this.topicPurpose = 'quizlet';
      this.topicDraft = this.topicId;
      this.go('pickTopic');
    },
    continueSpreadsheet() {
      const text = this.pasteText.trim();
      if (!text) {
        this.formError = this.$t('decks.spreadsheetEmpty');
        return;
      }
      this.detectPaste();
      if (!this.detectedCards.length) {
        this.formError = this.$t('decks.spreadsheetNoCards');
        return;
      }
      this.topicPurpose = 'spreadsheet';
      this.topicDraft = this.topicId;
      this.go('pickTopic');
    },
    openTopicPicker() {
      this.topicPurpose = 'create';
      this.topicDraft = this.topicId;
      this.go('pickTopic');
    },
    async resolvedTopic(name) {
      if (this.topicId !== AUTOMATIC_TOPIC) return this.topicId;
      try { return await this._topicModel.resolve(name); }
      catch (error) { if (error.name === 'AbortError') throw error; return 'other'; }
    },
    async submitTopic() {
      this.topicId = this.topicDraft;
      if (!this.automaticTopic) this._topicModel.cancel();
      else this._topicModel.nameChanged(this.name);

      if (this.topicPurpose === 'quizlet') {
        await this.createFromSpreadsheet({
          text: this.quizletText,
          cards: this.quizletCards,
        });
        return;
      }
      if (this.topicPurpose === 'spreadsheet') {
        await this.createFromSpreadsheet();
        return;
      }
      this.pages = this.pages.slice(0, -1);
    },
    async createEmpty() {
      if (this.saving) return;
      const name = this.name.trim().slice(0, MAX_DECK_NAME_LENGTH);
      if (!name) {
        this.formError = this.$t('settings.nameRequired');
        return;
      }
      this.saving = true;
      try {
        const owner = getCurrentUser()?.supabaseUid;
        const topic = await this.resolvedTopic(name);
        if (!this.open || getCurrentUser()?.supabaseUid !== owner) return;
        const deck = await createDeck({ name, topic });
        void trackProductEvent('manual_deck_created');
        this.$emit('created', deck);
      } catch (error) {
        if (error.name === 'AbortError') return;
        this.formError = error.code === 'deck_name_required'
          ? this.$t('settings.nameRequired')
          : (error.message || this.$t('decks.createError'));
      } finally {
        this.saving = false;
      }
    },
    async createFromSpreadsheet(override = null) {
      if (this.saving) return;
      const text = (override ? override.text : this.pasteText).trim();
      if (!text) {
        this.formError = this.$t('decks.spreadsheetEmpty');
        return;
      }
      const cards = override?.cards?.length
        ? override.cards
        : (this.detectedCards.length ? this.detectedCards : autoDetectSpreadsheet(text).cards);
      if (!cards.length) {
        this.formError = this.$t('decks.spreadsheetNoCards');
        return;
      }
      const name = (this.name.trim() || this.$t('decks.defaultImportedName')).slice(0, MAX_DECK_NAME_LENGTH);
      this.saving = true;
      try {
        const owner = getCurrentUser()?.supabaseUid;
        const topic = await this.resolvedTopic(name);
        if (!this.open || getCurrentUser()?.supabaseUid !== owner) return;
        const deck = await createDeckFromSpreadsheet({
          name,
          topic,
          text,
          cards,
        });
        this.$emit('created', deck);
      } catch (error) {
        if (error.name === 'AbortError') return;
        const code = error.code;
        if (code === 'no_spreadsheet_cards') this.formError = this.$t('decks.spreadsheetNoCards');
        else if (code === 'spreadsheet_too_large') this.formError = this.$t('decks.spreadsheetTooLarge');
        else if (code === 'spreadsheet_too_many') this.formError = this.$t('decks.spreadsheetTooMany');
        else this.formError = error.message || this.$t('decks.createError');
      } finally {
        this.saving = false;
      }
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
  align-items: flex-end;
  justify-content: center;
  padding: 16px;
}
.sheet-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  background: rgba(15, 23, 42, 0.5);
  cursor: pointer;
}
.sheet {
  position: relative;
  width: min(480px, 100%);
  max-height: min(92vh, 880px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--card-bg);
  border-radius: 30px;
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.28);
  text-align: left;
}
.sheet-wide { width: min(560px, 100%); }
.sheet-pdf { width: min(920px, 100%); }
.sheet-magic, .sheet-topics { width: min(520px, 100%); }
.sheet-anki-progress {
  width: min(444px, 100%);
  height: min(568px, 92vh);
  border-radius: 28px;
}
.sheet-anki-progress.sheet-anki-plus-limit {
  height: auto;
  max-height: min(92vh, 720px);
}
.sheet-anki-progress .sheet-page {
  display: flex;
  flex-direction: column;
  padding: 6px 0 22px;
}
.sheet-anki-progress .step {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  padding: 0 24px;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 14px 20px 0;
  flex: 0 0 auto;
}
.sheet-header.has-status-pill {
  justify-content: space-between;
  padding: 16px 18px 0;
}
.sheet-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 650;
  background: color-mix(in srgb, var(--blue-button) 12%, transparent);
  color: var(--blue-button);
  transition: background 0.3s ease, color 0.3s ease;
}
.sheet-status-pill.tone-import {
  background: color-mix(in srgb, var(--stat-indigo, #5856D6) 12%, transparent);
  color: var(--stat-indigo, #5856D6);
}
.sheet-status-pill.tone-done {
  background: var(--quiz-green-soft, #DCFCE7);
  color: var(--quiz-green, #16A34A);
}
.sheet-status-pill.tone-error {
  background: var(--quiz-red-soft, #FEE2E2);
  color: var(--error, #DC2626);
}
.sheet-status-pill.tone-plus {
  background: color-mix(in srgb, var(--stat-indigo, #5856D6) 12%, transparent);
  color: var(--stat-indigo, #5856D6);
}
:global(html[data-theme="dark"]) .sheet-status-pill.tone-plus {
  background: rgba(129, 140, 248, 0.18);
  color: #c7d2fe;
}
.sheet-status-mark {
  width: 15px;
  height: 11px;
  flex: 0 0 auto;
}
.sheet-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  animation: sheet-pill-pulse 1.4s ease-in-out infinite;
}
.sheet-status-pill.tone-done .sheet-status-dot,
.sheet-status-pill.tone-error .sheet-status-dot {
  animation: none;
}
@keyframes sheet-pill-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
@media (prefers-reduced-motion: reduce) {
  .sheet-status-dot { animation: none; }
}
.sheet-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: var(--inset-bg);
  color: var(--title);
  cursor: pointer;
}
.sheet-nav svg { width: 18px; height: 18px; }
.sheet-nav:disabled { opacity: 0.4; cursor: default; }
.sheet-page {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 8px 0 24px;
}
.page-title {
  margin: 0 auto 12px;
  max-width: 22rem;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
  color: var(--title);
}
.page-title.tight { max-width: 14rem; margin-bottom: 28px; }
.page-title.left, .page-body.left { text-align: left; max-width: none; }
.page-body {
  margin: 0 auto 28px;
  max-width: 26rem;
  text-align: center;
  color: var(--text-secondary);
  line-height: 1.45;
  font-size: 1rem;
}
.options, .step, .magic-list, .app-only {
  padding: 4px 24px 8px;
}
.options {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.option {
  position: relative;
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 148px;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 30px;
  padding: 0;
  text-align: left;
  cursor: pointer;
  font: inherit;
}
.option.create {
  background: #F2FDE0;
  border-color: #C7EA8F;
}
.option.magic {
  background: #F0FDFA;
  border-color: #5EEAD4;
}
.copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  padding: 28px 24px;
  padding-right: 8px;
}
.copy strong {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.2;
}
.option.create .copy strong { color: #2B4005; }
.option.magic .copy strong { color: #134E4A; }
.copy small {
  font-size: 0.875rem;
  line-height: 1.45;
}
.option.create .copy small { color: #507712; }
.option.magic .copy small { color: #0D9488; }
.option img {
  width: 132px;
  height: 148px;
  object-fit: contain;
  object-position: bottom right;
  flex: 0 0 auto;
  align-self: flex-end;
  pointer-events: none;
  border-bottom-right-radius: 28px;
}
.pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
.pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  line-height: 1.2;
}
.and-more {
  font-size: 0.75rem;
  font-weight: 500;
  color: #0D9488;
}
.field {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  margin: 0 0 24px;
  color: var(--title);
  font-weight: 600;
}
.field input, .field textarea {
  border: 1px solid var(--empty-bar);
  background: var(--inset-bg);
  color: var(--title);
  border-radius: 16px;
  padding: 14px 16px;
  font: inherit;
  font-weight: 500;
}
.field textarea {
  min-height: 160px;
  resize: vertical;
  line-height: 1.45;
}
.primary-btn {
  width: 100%;
  min-height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 999px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  box-sizing: border-box;
  cursor: pointer;
}
.primary-btn:hover { background: var(--blue-button-hover); }
.primary-btn:disabled { opacity: 0.45; cursor: default; }
.topic-picker { margin: 0 0 20px; }
.magic-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.magic-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border: 1px solid var(--card-list-border, var(--empty-bar));
  border-radius: 20px;
  background: var(--inset-bg);
  color: var(--title);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.magic-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.magic-icon svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.magic-label {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 1rem;
}
.chevron {
  width: 14px;
  height: 14px;
  color: var(--text-secondary);
  flex: 0 0 auto;
  margin-right: 6px;
}
.file-input { display: none; }
.dropzone {
  width: 100%;
  border: 1.5px dashed var(--empty-bar);
  background: transparent;
  border-radius: 20px;
  padding: 28px 16px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  color: var(--blue-button);
  font: inherit;
  font-weight: 650;
}
.dropzone svg {
  width: 28px;
  height: 28px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}
.dropzone:disabled { opacity: 0.45; cursor: default; }
.drop-hint { color: var(--text-secondary); font-size: 0.85rem; font-weight: 500; }
.or {
  text-align: center;
  color: var(--text-secondary);
  margin: 16px 0 !important;
  font-weight: 600;
}
.preview {
  margin: 4px 0 16px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--secondary-btn-bg);
}
.preview-count {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--title);
  margin-bottom: 6px;
}
.preview ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
}
.preview li {
  display: flex;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--text);
  min-width: 0;
}
.preview .q, .preview .a {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.preview .q { font-weight: 650; color: var(--title); flex: 1 1 46%; }
.preview .a { flex: 1 1 46%; }
.preview .sep { color: var(--text-secondary); flex: 0 0 auto; }
.app-only { padding-bottom: 12px; }
.store { margin-top: 8px; }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
.form-error { color: var(--error); margin: 0 0 16px; text-align: center; }
html[data-theme="dark"] .option.create {
  background: #1A2E05;
  border-color: #3F6212;
}
html[data-theme="dark"] .option.magic {
  background: #042F2E;
  border-color: #0F766E;
}
html[data-theme="dark"] .option.create .copy strong { color: #ECFCCB; }
html[data-theme="dark"] .option.magic .copy strong { color: #CCFBF1; }
html[data-theme="dark"] .option.create .copy small { color: #BEF264; }
html[data-theme="dark"] .option.magic .copy small,
html[data-theme="dark"] .and-more { color: #5EEAD4; }
@media (min-width: 560px) {
  .sheet-root { align-items: center; }
}
.name-step > .field { margin-bottom:4px; }
.name-topic-row { margin-bottom:20px; display:flex; align-items:center; gap:12px; width:100%; padding:14px 4px; border:0; background:transparent; color:var(--title); font:inherit; text-align:start; cursor:pointer; }
.name-topic-row:disabled { opacity:.6; cursor:default; }
.name-topic-copy { flex:1; display:flex; flex-direction:column; gap:4px; }
.name-topic-copy small { font-size:13px; color:var(--text); }
.name-topic-row > svg { width:18px; height:18px; color:var(--text); }
.sheet-topics .sheet-page { display: flex; overflow: hidden; }
.topic-step { display: flex; flex-direction: column; min-height: 0; width: 100%; }
.topic-step > .page-title, .topic-step > .page-body, .topic-step > .primary-btn, .topic-step > .form-error { flex: 0 0 auto; }
.topic-step .topic-picker { flex: 1 1 auto; min-height: 0; overflow: auto; margin-bottom: 16px; padding: 2px; }
</style>
