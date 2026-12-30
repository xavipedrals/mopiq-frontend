<template>
  <Teleport v-if="open" :to="teleportTo">
    <div
      ref="sheet"
      class="settings-root"
      :class="{ embedded, overlay: !embedded }"
      role="dialog"
      :aria-modal="embedded ? 'false' : 'true'"
      aria-labelledby="deck-settings-title"
      @keydown.esc.stop.prevent="onEscape"
      @keydown.tab="onTab"
    >
      <header class="settings-nav" :inert="pickerOpen || Boolean(confirmKind)">
        <button
          type="button"
          class="glass-action glass-action--icon"
          :aria-label="$t(embedded ? 'common.close' : 'common.back')"
          :disabled="saving || acting"
          @click="onCancel"
        >
          <TablerIcon v-if="embedded" name="x" />
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <h2 id="deck-settings-title" class="nav-title">{{ $t('settings.title') }}</h2>
        <span class="header-spacer" aria-hidden="true"></span>
      </header>

      <form id="deck-settings-form" class="settings-body" :inert="pickerOpen || Boolean(confirmKind)" @submit.prevent="save">
        <div class="settings-inner">
          <!-- 1. DECK -->
          <section class="settings-section" aria-labelledby="deck-section-title">
            <h3 id="deck-section-title" class="section-eyebrow">{{ $t('settings.deckSection') }}</h3>
            <div class="settings-card">
              <label class="setting-row name-row">
                <span class="row-label muted-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('rename')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.name') }}</span>
                </span>
                <input
                  v-model="name"
                  type="text"
                  class="name-input"
                  maxlength="120"
                  :placeholder="$t('settings.namePlaceholder')"
                  :disabled="saving"
                  required
                >
              </label>
              <button
                ref="topicTrigger"
                type="button"
                class="setting-row topic-trigger"
                aria-labelledby="deck-settings-topic-label deck-settings-topic-value"
                aria-haspopup="listbox"
                :aria-expanded="topicPickerOpen"
                :disabled="saving"
                @click="openTopicPicker"
              >
                <span id="deck-settings-topic-label" class="row-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('topic')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.topic') }}</span>
                </span>
                <span class="topic-value">
                  <span id="deck-settings-topic-value" class="topic-name" :style="{ color: selectedTopic.color }">
                    {{ $topic(selectedTopic) }}
                  </span>
                  <TablerIcon name="chevronRight" class="row-chevron" />
                </span>
              </button>
            </div>
          </section>

          <!-- 2. STUDY ALGORITHM -->
          <section class="settings-section" aria-labelledby="algorithm-section-title">
            <h3 id="algorithm-section-title" class="section-eyebrow">{{ $t('settings.studyAlgorithm') }}</h3>
            <button
              ref="presetTrigger"
              type="button"
              class="preset-card"
              aria-haspopup="dialog"
              :aria-expanded="presetPickerOpen"
              :disabled="saving"
              @click="openPresetPicker"
            >
              <span class="preset-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path v-for="(d, i) in settingIcon(selectedPreset.key)" :key="i" :d="d" />
                </svg>
              </span>
              <span class="preset-title">{{ $t(`settings.${selectedPreset.key}`) }}</span>
              <TablerIcon name="chevronRight" class="preset-chevron" />
            </button>

            <div class="settings-card stack-gap">
              <label class="setting-row daily-row">
                <span class="row-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('newCards')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.newCards') }}</span>
                </span>
                <input
                  v-model.number="newCardsPerDay"
                  type="number"
                  class="daily-input"
                  min="1"
                  max="9999"
                  :disabled="saving"
                  required
                >
              </label>
              <div class="setting-row setting-row--expandable">
                <div class="setting-row-head">
                  <span class="row-label">
                    <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path v-for="(d, i) in settingIcon('shuffle')" :key="i" :d="d" />
                    </svg>
                    <span id="deck-settings-shuffle">{{ $t('settings.shuffle') }}</span>
                    <button
                      type="button"
                      class="info-toggle-btn"
                      :class="{ active: shuffleInfoOpen }"
                      :aria-expanded="shuffleInfoOpen"
                      :aria-label="`${$t('settings.shuffle')}, ${$t('settings.shuffleInfoLabel')}`"
                      data-testid="deck-settings-shuffle-info-btn"
                      @click="shuffleInfoOpen = !shuffleInfoOpen"
                    >
                      <svg v-if="shuffleInfoOpen" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="currentColor" />
                        <path d="M12 16v-4" fill="none" stroke="var(--ds-card-bg)" stroke-width="2.2" stroke-linecap="round" />
                        <circle cx="12" cy="8" r="1.15" fill="var(--ds-card-bg)" />
                      </svg>
                      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.8" />
                        <path d="M12 16v-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
                        <circle cx="12" cy="8.2" r="1.05" fill="currentColor" />
                      </svg>
                    </button>
                  </span>
                  <button
                    type="button"
                    class="ios-switch"
                    :class="{ on: shuffle }"
                    role="switch"
                    :aria-checked="shuffle"
                    aria-labelledby="deck-settings-shuffle"
                    :disabled="saving"
                    @click="shuffle = !shuffle"
                  ><i></i></button>
                </div>
                <p
                  v-if="shuffleInfoOpen"
                  class="shuffle-info-callout"
                  data-testid="deck-settings-shuffle-info"
                >
                  {{ $t('settings.shuffleInfo') }}
                </p>
              </div>
              <div class="setting-row">
                <span id="deck-settings-showCheckpoints" class="row-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('checkpoints')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.checkpoints') }}</span>
                </span>
                <button
                  type="button"
                  class="ios-switch"
                  :class="{ on: showCheckpoints }"
                  role="switch"
                  :aria-checked="showCheckpoints"
                  aria-labelledby="deck-settings-showCheckpoints"
                  :disabled="saving"
                  @click="showCheckpoints = !showCheckpoints"
                ><i></i></button>
              </div>
            </div>
          </section>

          <!-- 3. CARD DISPLAY & AUDIO -->
          <section class="settings-section" aria-labelledby="display-audio-section-title">
            <h3 id="display-audio-section-title" class="section-eyebrow">{{ $t('settings.cardDisplayAudio') }}</h3>

            <div class="preview-card">
              <div class="preview-header">
                <span class="preview-eyebrow">{{ $t('settings.previewFront') }}</span>
                <span class="autoplay-pill" :class="{ on: autoplayAudio }">
                  <svg class="pill-speaker" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      v-for="(d, i) in settingIcon(autoplayAudio ? 'autoplay' : 'manualAudio')"
                      :key="i"
                      :d="d"
                    />
                  </svg>
                  <span class="audio-bars" :class="{ playing: autoplayAudio }" aria-hidden="true">
                    <i></i><i></i><i></i>
                  </span>
                  <span>{{ $t(autoplayAudio ? 'settings.previewAutoplay' : 'settings.previewManual') }}</span>
                </span>
              </div>
              <p class="preview-sentence" :class="{ mono: cardFont === 'monospace' }" :style="previewFontStyle">
                {{ $t('settings.previewSentencePrefix') }}<span class="preview-hl" :class="{ contrast: fixTextContrast }">{{ $t('settings.previewSentenceHighlight') }}</span>{{ $t('settings.previewSentenceSuffix') }}
              </p>
            </div>

            <div class="font-picker-card stack-gap" role="radiogroup" :aria-label="$t('settings.overrideCardFont')">
              <button
                v-for="font in fontOptions"
                :key="font.id"
                type="button"
                class="font-tile"
                :class="{ on: cardFont === font.id }"
                role="radio"
                :aria-checked="cardFont === font.id"
                :disabled="saving"
                @click="cardFont = font.id"
              >
                <span class="font-tile-sample" :style="font.stack ? { fontFamily: font.stack } : undefined">Aa</span>
                <span class="font-tile-label">{{ $t(`settings.cardFontShort_${font.id}`) }}</span>
              </button>
            </div>

            <div class="settings-card stack-gap">
              <div class="setting-row airy-row">
                <span class="row-label row-label--stacked">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('fixTextContrast')" :key="i" :d="d" />
                  </svg>
                  <span class="row-text-stack">
                    <span id="deck-settings-fixTextContrast" class="row-title">{{ $t('settings.fixTextContrast') }}</span>
                    <small class="row-subtitle">{{ $t('settings.fixTextContrastSubtitle') }}</small>
                  </span>
                </span>
                <button
                  type="button"
                  class="ios-switch"
                  :class="{ on: fixTextContrast }"
                  role="switch"
                  :aria-checked="fixTextContrast"
                  aria-labelledby="deck-settings-fixTextContrast"
                  :disabled="saving"
                  @click="fixTextContrast = !fixTextContrast"
                ><i></i></button>
              </div>
              <div class="setting-row airy-row">
                <span class="row-label row-label--stacked">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('autoplay')" :key="i" :d="d" />
                  </svg>
                  <span class="row-text-stack">
                    <span id="deck-settings-autoplayAudio" class="row-title">{{ $t('settings.autoplay') }}</span>
                    <small class="row-subtitle">{{ $t('settings.autoplaySubtitle') }}</small>
                  </span>
                </span>
                <button
                  type="button"
                  class="ios-switch"
                  :class="{ on: autoplayAudio }"
                  role="switch"
                  :aria-checked="autoplayAudio"
                  aria-labelledby="deck-settings-autoplayAudio"
                  :disabled="saving"
                  @click="autoplayAudio = !autoplayAudio"
                ><i></i></button>
              </div>
            </div>
          </section>

          <!-- 4. MANAGE DECK -->
          <section class="settings-section" aria-labelledby="manage-section-title">
            <h3 id="manage-section-title" class="section-eyebrow">{{ $t('settings.manageDeck') }}</h3>
            <div class="settings-card">
              <button
                type="button"
                class="setting-row action-row"
                :disabled="saving || acting"
                @click="confirmKind = 'reset'"
              >
                <span class="row-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('reset')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.resetProgress') }}</span>
                </span>
                <TablerIcon name="chevronRight" class="row-chevron" />
              </button>
              <button
                type="button"
                class="setting-row action-row destructive"
                :disabled="saving || acting"
                @click="confirmKind = 'delete'"
              >
                <span class="row-label">
                  <svg class="setting-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path v-for="(d, i) in settingIcon('delete')" :key="i" :d="d" />
                  </svg>
                  <span>{{ $t('settings.deleteDeck') }}</span>
                </span>
                <TablerIcon name="chevronRight" class="row-chevron" />
              </button>
            </div>
          </section>
        </div>
      </form>

      <footer class="settings-footer" :inert="pickerOpen || Boolean(confirmKind)">
        <div class="settings-footer-inner">
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button type="submit" form="deck-settings-form" class="glass-action glass-action--accent save-button" :disabled="saving || acting">
            {{ saving ? $t('common.loading') : $t('common.save') }}
          </button>
        </div>
      </footer>

      <!-- Pushed Navigation Sub-views: Change Topic & Choose Learning Algorithm -->
      <div
        v-if="pickerOpen"
        class="picker-layer"
        role="dialog"
        :aria-modal="embedded ? 'false' : 'true'"
        aria-labelledby="deck-settings-picker-title"
        @keydown.esc.stop.prevent="closePicker"
      >
        <header class="settings-nav">
          <button type="button" class="glass-action glass-action--icon" :aria-label="$t('common.back')" @click="closePicker">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <h3 id="deck-settings-picker-title" class="nav-title">
            {{ $t(topicPickerOpen ? 'settings.changeTopic' : 'settings.chooseAlgorithm') }}
          </h3>
          <span class="header-spacer" aria-hidden="true"></span>
        </header>
        <div class="picker-list">
          <div class="settings-inner">
            <DeckTopicsPicker
              v-if="topicPickerOpen"
              :model-value="topicDraft"
              allow-automatic
              :suggestion="topicSuggestion"
              labelled-by="deck-settings-picker-title"
              auto-focus
              @update:model-value="onTopicPicked"
            />
            <div v-else class="preset-list" role="radiogroup" :aria-label="$t('settings.chooseAlgorithm')">
              <label
                v-for="preset in presets"
                :key="preset.id"
                class="preset-option"
                :class="{ on: Number(presetId) === preset.id }"
              >
                <input v-model.number="presetId" type="radio" name="preset" :value="preset.id" @change="closePresetPicker">
                <div class="preset-option-head">
                  <span class="preset-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path v-for="(d, i) in settingIcon(preset.key)" :key="i" :d="d" />
                    </svg>
                  </span>
                  <strong class="preset-option-title">{{ $t(`settings.${preset.key}`) }}</strong>
                  <span class="preset-check" aria-hidden="true">
                    <TablerIcon v-if="Number(presetId) === preset.id" name="check" />
                  </span>
                </div>
                <span class="preset-bar" aria-hidden="true"></span>
                <p class="preset-option-body">{{ $t(`settings.${preset.key}Body`) }}</p>
              </label>
            </div>
          </div>
        </div>
        <footer v-if="topicPickerOpen" class="settings-footer">
          <div class="settings-footer-inner">
            <p v-if="topicError" class="error" role="alert">{{ topicError }}</p>
            <button type="button" class="glass-action glass-action--accent save-button" :disabled="topicBusy" @click="saveTopicChoice">
              {{ $t(topicBusy ? 'common.loading' : 'common.save') }}
            </button>
          </div>
        </footer>
      </div>

      <StudyConfirmSheet
        :open="Boolean(confirmKind)"
        :title="confirmTitle"
        :message="confirmMessage"
        :confirm-label="confirmLabel"
        :busy="acting"
        :error="confirmError"
        @dismiss="closeConfirm"
        @confirm="runConfirm"
      />
    </div>
  </Teleport>
</template>

<script>
import { classifyDeckTopic } from '../api/deckTopicSuggestion';
import { AUTOMATIC_TOPIC, createTopicSuggestionModel } from '../study/deckTopicSuggestion';
import { getCurrentUser } from '../auth/session';
import { deleteOwnedDeck, resetDeckProgress, saveDeckSettings } from '../api/mopiq';
import { parseDeckConfig } from '../study/deckConfig';
import { CARD_FONTS, DECK_PRESETS, readDeckSettings } from '../study/deckSettings';
import { getDisplayDeckTopic } from '../utils';
import DeckTopicsPicker from './DeckTopicsPicker.vue';
import StudyConfirmSheet from './StudyConfirmSheet.vue';
import TablerIcon from './TablerIcon.vue';
import { isLegacyTopicKey, legacyTopicKey } from '../study/personalDeckTopics';

// Outline icon paths matching iOS SF Symbols (releases/2.3.3 redesign).
// Topic intentionally retains the original tag icon.
const SETTING_ICONS = {
  general: [
    'M15.5 13a3.5 3.5 0 0 0 -3.5 3.5v1a3.5 3.5 0 0 0 7 0v-1.8',
    'M8.5 13a3.5 3.5 0 0 1 3.5 3.5v1a3.5 3.5 0 0 1 -7 0v-1.8',
    'M17.5 16a3.5 3.5 0 0 0 0 -7h-.5',
    'M19 9.3v-2.8a3.5 3.5 0 0 0 -7 0',
    'M6.5 16a3.5 3.5 0 0 1 0 -7h.5',
    'M5 9.3v-2.8a3.5 3.5 0 0 1 7 0v10',
  ],
  fsrs6: [
    'M3 17l6 -6l4 4l8 -8',
    'M14 7l7 0l0 7',
  ],
  medical: [
    'M6 4h-1a2 2 0 0 0 -2 2v3.5a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0 -2 -2h-1',
    'M8 15a6 6 0 1 0 12 0v-3',
    'M11 3v2',
    'M6 3v2',
    'M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
  ],
  languages: [
    'M9 6.371c0 4.418 -2.239 6.629 -5 6.629',
    'M4 6.371h7',
    'M5 9c0 2.144 2.252 3.908 6 4',
    'M12 20l4 -9l4 9',
    'M19.1 18h-6.2',
    'M6.694 3l.793 .582',
  ],
  newCards: [
    'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0',
    'M9 12h6',
    'M12 9v6',
  ],
  shuffle: [
    'M18 4l3 3l-3 3',
    'M18 20l3 -3l-3 -3',
    'M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5',
    'M21 7h-5a4.978 4.978 0 0 0 -3 1m-4 8a4.984 4.984 0 0 1 -3 1h-3',
  ],
  // Matches SF Symbol timer
  checkpoints: [
    'M9 2h6',
    'M12 2v3',
    'M18.5 5.5l1.5 -1.5',
    'M12 9v5',
    'M12 5a8 8 0 1 1 -0.01 0',
  ],
  // Matches SF Symbol speaker.wave.2
  autoplay: [
    'M3 9h4l5 -4.5v15l-5 -4.5h-4z',
    'M15.5 9a4 4 0 0 1 0 6',
    'M18.5 6.5a7.5 7.5 0 0 1 0 11',
  ],
  // Matches SF Symbol speaker.wave.1 (manual audio playback state)
  manualAudio: [
    'M3 9h4l5 -4.5v15l-5 -4.5h-4z',
    'M15.5 9a4 4 0 0 1 0 6',
  ],
  fixTextContrast: [
    'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
    'M12 17a5 5 0 0 0 0 -10v10',
  ],
  // Preserved original topic tag icon
  topic: [
    'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0 -2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58 -6.58a2.426 2.426 0 0 0 0 -3.42z',
    'M7.5 7.5m-.5 0a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0',
  ],
  // Matches SF Symbol square.and.pencil
  rename: [
    'M11 4h-5a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-5',
    'M18.3 3.7a1.9 1.9 0 0 1 2.7 2.7l-8.5 8.5l-3.5 .9l.9 -3.5l8.4 -8.6z',
  ],
  // Matches SF Symbol arrow.counterclockwise
  reset: [
    'M4 9a8 8 0 1 1 0 7',
    'M4 4v5h5',
  ],
  delete: [
    'M4 7h16',
    'M10 11v6',
    'M14 11v6',
    'M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12',
    'M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3',
  ],
};

export default {
  name: 'DeckSettings',
  components: { DeckTopicsPicker, StudyConfirmSheet, TablerIcon },
  props: {
    open: { type: Boolean, default: false },
    embedded: { type: Boolean, default: false },
    deck: { type: Object, default: null },
  },
  emits: ['dismiss', 'saved', 'deleted', 'reset'],
  data() {
    return {
      presets: DECK_PRESETS,
      fontOptions: [
        { id: 'default', stack: '' },
        ...CARD_FONTS,
      ],
      presetPickerOpen: false,
      presetId: 0,
      newCardsPerDay: 20,
      shuffle: false,
      shuffleInfoOpen: false,
      showCheckpoints: true,
      autoplayAudio: false,
      fixTextContrast: true,
      cardFont: 'default',
      topicId: 'other',
      topicChanged: false,
      topicDraft: 'other',
      topicSuggestion: { phase: 'idle' },
      topicBusy: false,
      topicError: '',
      name: '',
      saving: false,
      error: '',
      topicPickerOpen: false,
      confirmKind: '',
      acting: false,
      confirmError: '',
    };
  },
  created() {
    this._topicModel = createTopicSuggestionModel({
      classify: classifyDeckTopic,
      getIdentity: () => getCurrentUser()?.supabaseUid || '',
      onChange: (state) => { this.topicSuggestion = state; },
    });
  },
  beforeUnmount() { this._topicModel?.cancel(); },
  computed: {
    teleportTo() {
      return this.embedded ? '#browse-inspector' : 'body';
    },
    pickerOpen() { return this.topicPickerOpen || this.presetPickerOpen; },
    selectedPreset() { return this.presets.find((preset) => preset.id === Number(this.presetId)) || this.presets[0]; },
    selectedTopic() {
      return getDisplayDeckTopic(this.topicId);
    },
    previewFontStyle() {
      const match = this.fontOptions.find((f) => f.id === this.cardFont);
      return match?.stack ? { fontFamily: match.stack } : undefined;
    },
    confirmTitle() {
      if (this.confirmKind === 'delete') return this.$t('settings.deleteTitle');
      if (this.confirmKind === 'reset') return this.$t('settings.resetTitle');
      return '';
    },
    confirmMessage() {
      if (this.confirmKind === 'delete') return this.$t('settings.deleteBody');
      if (this.confirmKind === 'reset') return this.$t('settings.resetBody');
      return '';
    },
    confirmLabel() {
      if (this.confirmKind === 'delete') return this.$t('settings.deleteDeck');
      if (this.confirmKind === 'reset') return this.$t('settings.resetProgress');
      return '';
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) this.hydrate();
        else this._topicModel?.cancel();
      },
    },
    'deck.id'() {
      if (this.open) this.hydrate();
    },
  },
  methods: {
    onTab(event) {
      if (this.embedded || !this.$refs.sheet) return;
      const controls = [...this.$refs.sheet.querySelectorAll('button, input')]
        .filter((control) => !control.disabled && !control.closest('[inert]') && control.offsetParent !== null);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    },
    hydrate() {
      const deck = this.deck;
      if (!deck) return;
      const settings = readDeckSettings(deck.extraConfig);
      this.presetId = settings.presetId;
      this.newCardsPerDay = settings.newCardsPerDay;
      this.shuffle = !settings.displayNewCardsInOrder;
      this.shuffleInfoOpen = false;
      this.showCheckpoints = settings.showCheckpoints;
      this.autoplayAudio = settings.autoplayAudio;
      this.fixTextContrast = settings.fixTextContrast;
      this.cardFont = settings.cardFont || 'default';
      this.topicId = deck.personalTopicKey ?? deck.topic?.imageName ?? 'other';
      this.topicChanged = false;
      this.name = deck.name || '';
      this.error = '';
      this.topicPickerOpen = false;
      this.presetPickerOpen = false;
      this.confirmKind = '';
      this.confirmError = '';
      this.acting = false;
    },
    settingIcon(name) {
      return SETTING_ICONS[name] || [];
    },
    openPresetPicker() {
      if (this.saving) return;
      this.presetPickerOpen = true;
      this.$nextTick(() => this.$refs.sheet?.querySelector('input[name="preset"]:checked')?.focus());
    },
    closePresetPicker() {
      this.presetPickerOpen = false;
      this.$nextTick(() => this.$refs.presetTrigger?.focus());
    },
    closePicker() {
      if (this.topicPickerOpen) this.closeTopicPicker();
      else this.closePresetPicker();
    },
    openTopicPicker() {
      if (this.saving) return;
      this.topicDraft = this.topicId;
      this.topicError = '';
      this.topicBusy = false;
      this._topicModel.nameChanged(this.name);
      this.topicSuggestion = this._topicModel.stateFor(this.name);
      this.topicPickerOpen = true;
      this.$nextTick(() => {
        const sheet = this.$refs.sheet;
        const list = sheet?.querySelector('.picker-list');
        const selected = list?.querySelector('.topic-row.on');
        if (list && selected) {
          list.scrollTop = Math.max(0, selected.offsetTop - 8);
        }
      });
    },
    closeTopicPicker() {
      this._topicModel?.cancel();
      this.topicBusy = false;
      this.topicPickerOpen = false;
      this.$nextTick(() => this.$refs.topicTrigger?.focus());
    },
    onTopicPicked(topicId) {
      this.topicDraft = topicId;
      this.topicError = '';
      if (topicId !== AUTOMATIC_TOPIC) { this._topicModel.cancel(); this.topicBusy = false; }
      else this._topicModel.nameChanged(this.name);
    },
    async saveTopicChoice() {
      if (this.topicBusy) return;
      const draft = this.topicDraft;
      const owner = getCurrentUser()?.supabaseUid;
      this.topicBusy = true;
      try {
        const topic = draft === AUTOMATIC_TOPIC ? await this._topicModel.resolve(this.name) : draft;
        if (!this.open || !this.topicPickerOpen || draft !== this.topicDraft || getCurrentUser()?.supabaseUid !== owner) return;
        this.topicId = topic;
        this.topicChanged = true;
        this.closeTopicPicker();
      } catch (error) {
        if (error.name !== 'AbortError') this.topicError = this.$t('settings.saveError');
      } finally { this.topicBusy = false; }
    },
    onEscape() {
      if (this.saving || this.acting) return;
      if (this.confirmKind) {
        this.closeConfirm();
        return;
      }
      if (this.pickerOpen) {
        this.closePicker();
        return;
      }
      this.onCancel();
    },
    onCancel() {
      if (this.saving || this.acting) return;
      this._topicModel?.cancel();
      this.$emit('dismiss');
    },
    closeConfirm() {
      if (this.acting) return;
      this.confirmKind = '';
      this.confirmError = '';
    },
    async runConfirm() {
      if (!this.deck || this.acting || !this.confirmKind) return;
      this.acting = true;
      this.confirmError = '';
      try {
        if (this.confirmKind === 'delete') {
          await deleteOwnedDeck(this.deck);
          this.confirmKind = '';
          this.$emit('deleted');
        } else {
          await resetDeckProgress(this.deck);
          this.confirmKind = '';
          this.$emit('reset');
        }
      } catch (error) {
        this.confirmError = error.message || (this.confirmKind === 'delete'
          ? this.$t('settings.deleteError')
          : this.$t('settings.resetError'));
      } finally {
        this.acting = false;
      }
    },
    async save() {
      if (!this.deck || this.saving) return;
      const name = this.name.trim();
      if (!name) {
        this.error = this.$t('settings.nameRequired');
        return;
      }
      const newCardsPerDay = Math.min(9999, Math.max(1, Number(this.newCardsPerDay) || 20));
      this.saving = true;
      this.error = '';
      try {
        const extraConfig = await saveDeckSettings(this.deck, {
          presetId: Number(this.presetId) || 0,
          newCardsPerDay,
          displayNewCardsInOrder: !this.shuffle,
          showCheckpoints: this.showCheckpoints,
          autoplayAudio: this.autoplayAudio,
          fixTextContrast: this.fixTextContrast,
          cardFont: this.cardFont || 'default',
          ...(this.topicChanged ? { topic: this.topicId } : {}),
          name,
        });
        this.$emit('saved', {
          extraConfig,
          config: parseDeckConfig(extraConfig),
          name,
          topic: getDisplayDeckTopic(this.topicId),
          personalTopicKey: isLegacyTopicKey(this.topicId) ? null : this.topicId,
          legacyTopic: this.topicChanged ? getDisplayDeckTopic(legacyTopicKey(this.topicId)) : this.deck.legacyTopic,
        });
      } catch (error) {
        this.error = error.message || this.$t('settings.saveError');
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped>
.settings-root {
  --ds-card-bg: #ffffff;
  --ds-card-border: var(--card-border);
  --ds-tile-bg: #f1f5f9;
  --ds-accent: #0284c7;
  --ds-accent-tint: rgba(2, 132, 199, 0.11);
  --ds-preset-bg: #f0f9ff;
  --ds-preset-border: #0ea5e9;
  --ds-hl-off: #fbcfe8;
  --ds-hl-on: #be185d;
  --ds-info-bg: color-mix(in srgb, var(--blue-button) 7%, transparent);
  --ds-info-border: color-mix(in srgb, var(--blue-button) 14%, transparent);

  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--page-bg);
  color: var(--title);
  text-align: start;
}
.settings-root.overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  height: 100dvh;
}
.settings-root.embedded {
  height: 100%;
  width: 100%;
}

.settings-nav {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 40px;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 10px 16px;
  flex: 0 0 auto;
  background: var(--page-bg);
}
.settings-nav svg {
  width: 22px;
  height: 22px;
}
.nav-title {
  margin: 0;
  color: var(--title);
  font-size: 17px;
  font-weight: 650;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.header-spacer {
  width: 40px;
}

.settings-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 4px 16px 28px;
  overscroll-behavior: contain;
}
.settings-inner {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
}
.settings-root.embedded .settings-inner {
  max-width: none;
}

.settings-section + .settings-section {
  margin-top: 22px;
}
.section-eyebrow {
  margin: 0 0 8px 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-secondary);
}
.stack-gap {
  margin-top: 10px;
}

.settings-card {
  overflow: hidden;
  border: 1px solid var(--ds-card-border);
  border-radius: 16px;
  background: var(--ds-card-bg);
}
.setting-row {
  display: flex;
  width: 100%;
  box-sizing: border-box;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
  padding: 8px 14px;
  border: 0;
  background: transparent;
  color: var(--title);
  font: inherit;
  text-align: start;
}
.setting-row + .setting-row {
  border-top: 1px solid var(--empty-bar);
}
.setting-row--expandable {
  flex-direction: column;
  align-items: stretch;
  gap: 0;
}
.setting-row-head {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
}
.info-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: -4px -4px -4px -6px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  flex: 0 0 auto;
  transition: color 0.15s ease, background-color 0.15s ease;
}
.info-toggle-btn:hover {
  color: var(--title);
  background: color-mix(in srgb, var(--title) 6%, transparent);
}
.info-toggle-btn.active {
  color: var(--blue-button);
}
.info-toggle-btn svg {
  width: 16px;
  height: 16px;
}
.shuffle-info-callout {
  margin: 10px 0 4px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--ds-info-bg);
  border: 1px solid var(--ds-info-border);
  color: color-mix(in srgb, var(--title) 84%, transparent);
  font-size: 13px;
  line-height: 1.45;
  text-align: start;
}
.airy-row {
  min-height: 68px;
  padding: 14px;
}
.row-label {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 auto;
  min-width: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--title);
}
.row-label.muted-label {
  flex: 0 0 auto;
  color: var(--text-secondary);
}
.row-label.muted-label .setting-icon {
  color: var(--title);
}
.row-label--stacked {
  align-items: center;
}
.row-text-stack {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.row-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--title);
  line-height: 1.25;
}
.row-subtitle {
  display: block;
  font-size: 13px;
  line-height: 1.38;
  color: var(--text-secondary);
}
.setting-icon {
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.name-input {
  flex: 1 1 auto;
  min-width: 0;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--title);
  padding: 7px 8px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  text-align: end;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.name-input:hover {
  background: var(--inset-bg);
}
.name-input:focus {
  background: var(--inset-bg);
  border-color: var(--blue-button);
  outline: none;
}

.daily-input {
  width: 76px;
  box-sizing: border-box;
  border: 1px solid var(--empty-bar);
  border-radius: 10px;
  background: var(--inset-bg);
  color: var(--blue-button);
  padding: 6px 10px;
  font: inherit;
  font-size: 15px;
  font-weight: 650;
  text-align: center;
}

.topic-trigger,
.action-row {
  cursor: pointer;
}
.topic-trigger:hover,
.action-row:hover {
  background: var(--inset-bg);
}
.topic-value {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 62%;
}
.topic-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 600;
}
.row-chevron {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  color: var(--text-secondary);
}
.action-row.destructive {
  color: var(--error);
}
.action-row.destructive .row-label,
.action-row.destructive .row-chevron {
  color: var(--error);
}
.action-row.destructive:hover {
  background: color-mix(in srgb, var(--error) 6%, var(--ds-card-bg));
}

/* Signature Sky-Blue Study Algorithm Card */
.preset-card {
  display: flex;
  width: 100%;
  box-sizing: border-box;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--ds-preset-border);
  border-radius: 16px;
  background: var(--ds-preset-bg);
  color: var(--title);
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition: filter 0.15s ease;
}
.preset-card:hover {
  filter: brightness(0.98);
}
.preset-badge {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #0ea5e9;
  color: #ffffff;
}
.preset-badge svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.preset-title {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--title);
}
.preset-chevron {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  color: #0ea5e9;
}

/* Live Card Display & Audio Preview */
.preview-card {
  border: 1px solid var(--ds-card-border);
  border-radius: 16px;
  background: var(--ds-card-bg);
  padding: 14px 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.preview-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text-secondary);
}
.autoplay-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text-secondary) 14%, transparent);
  color: var(--text-secondary);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.autoplay-pill.on {
  background: var(--ds-accent-tint);
  color: var(--ds-accent);
}
.pill-speaker {
  width: 13px;
  height: 13px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.audio-bars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 11px;
}
.audio-bars.playing {
  align-items: flex-end;
}
.audio-bars i {
  display: block;
  width: 2.2px;
  height: 4px;
  border-radius: 999px;
  background: currentColor;
}
.audio-bars.playing i {
  animation: mopiq-eq 0.8s ease-in-out infinite;
}
.audio-bars.playing i:nth-child(2) {
  animation-delay: 0.15s;
}
.audio-bars.playing i:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes mopiq-eq {
  0%, 100% { height: 3.5px; }
  50% { height: 11px; }
}

.preview-sentence {
  margin: 4px 4px 2px;
  text-align: center;
  font-size: 17.5px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--title);
}
.preview-sentence.mono {
  font-size: 16px;
}
.preview-hl {
  color: var(--ds-hl-off);
  transition: color 0.22s ease;
}
.preview-hl.contrast {
  color: var(--ds-hl-on);
}

/* 5-Tile Aa Font Picker */
.font-picker-card {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--ds-card-border);
  border-radius: 16px;
  background: var(--ds-card-bg);
}
.font-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px 2px;
  border: 1.2px solid transparent;
  border-radius: 11px;
  background: var(--ds-tile-bg);
  color: var(--title);
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}
.font-tile.on {
  background: var(--ds-accent-tint);
  border-color: var(--ds-accent);
}
.font-tile-sample {
  font-size: 18px;
  font-weight: 500;
  line-height: 1.15;
  color: var(--title);
}
.font-tile-label {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text-secondary);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.font-tile.on .font-tile-label {
  color: var(--ds-accent);
}

/* iOS Switch */
.ios-switch {
  position: relative;
  width: 48px;
  height: 29px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--search-border);
  cursor: pointer;
  flex: 0 0 auto;
}
.ios-switch.on {
  background: var(--green);
}
.ios-switch i {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px var(--search-shadow);
  transition: transform 0.18s ease;
}
.ios-switch.on i {
  transform: translateX(19px);
}

/* Sticky Save Footer */
.settings-footer {
  flex: 0 0 auto;
  padding: 12px 16px max(12px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--empty-bar);
  background: var(--ds-card-bg);
}
.settings-footer-inner {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  max-width: 720px;
  margin: 0 auto;
}
.settings-root.embedded .settings-footer-inner {
  max-width: none;
}
.save-button {
  min-width: 104px;
}
.error {
  flex: 1;
  margin: 0;
  color: var(--error);
  font-size: 14px;
}

/* Pushed Navigation Layer (Topic & Learning Algorithm) */
.picker-layer {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--page-bg);
}
.picker-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 8px 16px 28px;
}
.preset-list {
  display: grid;
  gap: 14px;
}
.preset-option {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border: 1px solid var(--ds-card-border);
  border-radius: 18px;
  background: var(--ds-card-bg);
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.preset-option.on {
  border-color: var(--ds-preset-border);
  background: var(--ds-preset-bg);
}
.preset-option input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.preset-option:focus-within {
  outline: 2px solid var(--blue-button);
  outline-offset: 2px;
}
.preset-option-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.preset-option:not(.on) .preset-badge {
  background: #94a3b8;
}
.preset-option-title {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--title);
}
.preset-check {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1.5px solid #94a3b8;
  border-radius: 6px;
  flex: 0 0 auto;
}
.preset-option.on .preset-check {
  border-color: #0ea5e9;
  background: #0ea5e9;
  color: #ffffff;
}
.preset-check svg {
  width: 16px;
  height: 16px;
}
.preset-bar {
  width: 44px;
  height: 5px;
  border-radius: 2px;
  background: #94a3b8;
}
.preset-option.on .preset-bar {
  background: #0ea5e9;
}
.preset-option-body {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary);
}

button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 2px;
}
.settings-card button:focus-visible {
  outline-offset: -3px;
}
button:disabled,
input:disabled {
  opacity: 0.45;
  cursor: default;
}

@media (prefers-reduced-motion: reduce) {
  .ios-switch i,
  .preview-hl,
  .autoplay-pill,
  .font-tile {
    transition: none;
  }
  .audio-bars.playing i {
    animation: none;
    height: 7px;
  }
}
</style>

<style>
html[data-theme='dark'] .settings-root {
  --ds-card-bg: #243147;
  --ds-card-border: #334461;
  --ds-tile-bg: #2c3b55;
  --ds-accent: #67e8f9;
  --ds-accent-tint: rgba(103, 232, 249, 0.16);
  --ds-preset-bg: #082f49;
  --ds-preset-border: #0ea5e9;
  --ds-hl-off: #5b2340;
  --ds-hl-on: #f9a8d4;
  --ds-info-bg: color-mix(in srgb, var(--blue-button) 14%, transparent);
  --ds-info-border: color-mix(in srgb, var(--blue-button) 24%, transparent);
}
html[data-theme='dark'] .settings-root .preset-option:not(.on) .preset-badge,
html[data-theme='dark'] .settings-root .preset-option:not(.on) .preset-bar {
  background: #475569;
}
html[data-theme='dark'] .settings-root .preset-option:not(.on) .preset-check {
  border-color: #475569;
}
</style>
