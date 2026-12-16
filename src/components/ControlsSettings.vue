<template>
  <div class="controls-settings">
    <template v-if="picker">
      <button type="button" class="sub-back" @click="picker = null">
        <TablerIcon name="chevronLeft" />
        {{ $t('controls.title') }}
      </button>
      <h3 class="sub-title">{{ pickerTitle }}</h3>

      <div v-if="picker.kind === 'studyGamepad'" class="picker-list" role="radiogroup" :aria-label="pickerTitle">
        <button
          v-for="action in studyGamepadActions"
          :key="action"
          type="button"
          role="radio"
          class="picker-row"
          :aria-checked="studyGamepadAction(picker.buttonId) === action"
          @click="chooseStudyGamepadAction(picker.buttonId, action)"
        >
          <span>{{ studyActionLabel(action) }}</span>
          <TablerIcon v-if="studyGamepadAction(picker.buttonId) === action" name="check" class="check" />
        </button>
      </div>

      <div v-else-if="picker.kind === 'viewerGamepad' || picker.kind === 'deckNavGamepad'" class="picker-list" role="radiogroup" :aria-label="pickerTitle">
        <button
          type="button"
          role="radio"
          class="picker-row"
          :aria-checked="!activeActionGamepadButton(picker.kind, picker.action)"
          @click="chooseActionGamepadButton(picker.kind, picker.action, null)"
        >
          <span>{{ $t('controls.actionOff') }}</span>
          <TablerIcon v-if="!activeActionGamepadButton(picker.kind, picker.action)" name="check" class="check" />
        </button>
        <button
          v-for="btn in gamepadButtons"
          :key="btn.id"
          type="button"
          role="radio"
          class="picker-row"
          :class="{ highlighted: highlightedButton === btn.id }"
          :aria-checked="activeActionGamepadButton(picker.kind, picker.action) === btn.id"
          @click="chooseActionGamepadButton(picker.kind, picker.action, btn.id)"
        >
          <span class="btn-label">
            <span class="btn-badge" :class="{ active: highlightedButton === btn.id || activeActionGamepadButton(picker.kind, picker.action) === btn.id }">
              <svg v-if="btn.direction" class="dpad-glyph" :class="`dir-${btn.direction}`" viewBox="0 0 12 12" aria-hidden="true">
                <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
              </svg>
              <template v-else>{{ btn.badge }}</template>
            </span>
            <span>{{ gamepadButtonAccessibilityName(btn) }}</span>
          </span>
          <TablerIcon v-if="activeActionGamepadButton(picker.kind, picker.action) === btn.id" name="check" class="check" />
        </button>
      </div>
    </template>

    <template v-else>
      <div class="segmented" role="tablist" :aria-label="$t('controls.title')">
        <button
          type="button"
          role="tab"
          class="seg-btn"
          :class="{ active: selectedTab === 'gamepad' }"
          :aria-selected="selectedTab === 'gamepad'"
          @click="selectedTab = 'gamepad'"
        >
          {{ $t('controls.tabGamepad') }}
        </button>
        <button
          type="button"
          role="tab"
          class="seg-btn"
          :class="{ active: selectedTab === 'keyboard' }"
          :aria-selected="selectedTab === 'keyboard'"
          @click="selectedTab = 'keyboard'"
        >
          {{ $t('controls.tabKeyboard') }}
        </button>
      </div>

      <!-- Game Controller Tab -->
      <div v-if="selectedTab === 'gamepad'" class="tab-panel">
        <div class="status-card">
          <div class="status-icon" :class="{ active: gamepadStatus.connected }">
            <TablerIcon name="deviceGamepad" />
            <span v-if="gamepadStatus.connected" class="status-dot" aria-hidden="true"></span>
          </div>
          <div class="status-copy">
            <strong>{{ gamepadStatus.connected ? (gamepadStatus.name || $t('controls.genericController')) : $t('controls.gamepadNotConnected') }}</strong>
            <small>{{ gamepadStatus.connected ? $t('controls.gamepadConnectedHint') : $t('controls.gamepadPairingHint') }}</small>
          </div>
        </div>

        <div class="toggle-row">
          <span>{{ $t('controls.gamepadEnable') }}</span>
          <button
            type="button"
            class="switch"
            role="switch"
            :aria-checked="controls.gamepad.isEnabled"
            :aria-label="$t('controls.gamepadEnable')"
            @click="toggleGamepadEnabled"
          >
            <span></span>
          </button>
        </div>

        <h3 class="group-heading">{{ $t('controls.gamepadButtonMapping') }}</h3>
        <div class="mapping-list" :class="{ disabled: !controls.gamepad.isEnabled }">
          <button
            v-for="btn in gamepadButtons"
            :key="btn.id"
            type="button"
            class="mapping-row"
            :class="{ highlighted: highlightedButton === btn.id }"
            :disabled="!controls.gamepad.isEnabled"
            @click="picker = { kind: 'studyGamepad', buttonId: btn.id }"
          >
            <span class="btn-label">
              <span class="btn-badge" :class="{ active: highlightedButton === btn.id }">
                <svg v-if="btn.direction" class="dpad-glyph" :class="`dir-${btn.direction}`" viewBox="0 0 12 12" aria-hidden="true">
                  <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                </svg>
                <template v-else>{{ btn.badge }}</template>
              </span>
              <span class="row-title">
                <template v-if="btn.direction">
                  <svg class="dpad-glyph dpad-glyph-label" :class="`dir-${btn.direction}`" viewBox="0 0 12 12" aria-hidden="true">
                    <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                  </svg>
                  <span class="sr-only">{{ gamepadButtonAccessibilityName(btn) }}</span>
                </template>
                <template v-else>{{ gamepadButtonDisplayName(btn) }}</template>
              </span>
            </span>
            <span class="row-value" :class="{ muted: studyGamepadAction(btn.id) === 'off' }">
              {{ studyActionLabel(studyGamepadAction(btn.id)) }}
            </span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <h3 class="group-heading">{{ $t('controls.cardViewerSection') }}</h3>
        <div class="mapping-list" :class="{ disabled: !controls.gamepad.isEnabled }">
          <button
            v-for="action in cardViewerActions"
            :key="action"
            type="button"
            class="mapping-row"
            :class="{ highlighted: controls.cardViewerGamepad[action] && highlightedButton === controls.cardViewerGamepad[action] }"
            :disabled="!controls.gamepad.isEnabled"
            @click="picker = { kind: 'viewerGamepad', action }"
          >
            <span class="row-title">{{ viewerActionLabel(action) }}</span>
            <span v-if="viewerGamepadButton(action)" class="row-value viewer-btn-val">
              <span class="btn-badge active small">
                <svg
                  v-if="viewerGamepadButton(action).direction"
                  class="dpad-glyph"
                  :class="`dir-${viewerGamepadButton(action).direction}`"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                </svg>
                <template v-else>{{ viewerGamepadButton(action).badge }}</template>
              </span>
              <template v-if="viewerGamepadButton(action).direction">
                <svg
                  class="dpad-glyph dpad-glyph-label"
                  :class="`dir-${viewerGamepadButton(action).direction}`"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                </svg>
                <span class="sr-only">{{ gamepadButtonAccessibilityName(viewerGamepadButton(action)) }}</span>
              </template>
              <span v-else>{{ gamepadButtonDisplayName(viewerGamepadButton(action)) }}</span>
            </span>
            <span v-else class="row-value muted">{{ $t('controls.actionOff') }}</span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <h3 class="group-heading">{{ $t('controls.deckNavigationSection') }}</h3>
        <div class="mapping-list" :class="{ disabled: !controls.gamepad.isEnabled }">
          <button
            v-for="action in deckNavActions"
            :key="action"
            type="button"
            class="mapping-row"
            :class="{ highlighted: controls.deckNavigationGamepad[action] && highlightedButton === controls.deckNavigationGamepad[action] }"
            :disabled="!controls.gamepad.isEnabled"
            @click="picker = { kind: 'deckNavGamepad', action }"
          >
            <span class="row-title">{{ deckNavActionLabel(action) }}</span>
            <span v-if="deckNavGamepadButton(action)" class="row-value viewer-btn-val">
              <span class="btn-badge active small">
                <svg
                  v-if="deckNavGamepadButton(action).direction"
                  class="dpad-glyph"
                  :class="`dir-${deckNavGamepadButton(action).direction}`"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                </svg>
                <template v-else>{{ deckNavGamepadButton(action).badge }}</template>
              </span>
              <template v-if="deckNavGamepadButton(action).direction">
                <svg
                  class="dpad-glyph dpad-glyph-label"
                  :class="`dir-${deckNavGamepadButton(action).direction}`"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <polygon points="6,1.8 9.64,8.1 2.36,8.1" fill="currentColor" />
                </svg>
                <span class="sr-only">{{ gamepadButtonAccessibilityName(deckNavGamepadButton(action)) }}</span>
              </template>
              <span v-else>{{ gamepadButtonDisplayName(deckNavGamepadButton(action)) }}</span>
            </span>
            <span v-else class="row-value muted">{{ $t('controls.actionOff') }}</span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <button
          type="button"
          class="reset-btn"
          :disabled="isGamepadDefault"
          @click="resetGamepad"
        >
          {{ $t('controls.resetDefaults') }}
        </button>
      </div>

      <!-- Keyboard Tab -->
      <div v-else class="tab-panel">
        <div class="status-card">
          <div class="status-icon active">
            <TablerIcon name="keyboard" />
            <span class="status-dot" aria-hidden="true"></span>
          </div>
          <div class="status-copy">
            <strong>{{ $t('controls.keyboardReady') }}</strong>
            <small>{{ $t('controls.keyboardReadyHint') }}</small>
          </div>
        </div>

        <div class="toggle-row">
          <span>{{ $t('study.showKeyboardShortcuts') }}</span>
          <button
            type="button"
            class="switch"
            role="switch"
            :aria-checked="showKeycaps"
            :aria-label="$t('study.showKeyboardShortcuts')"
            @click="toggleShowKeycaps"
          >
            <span></span>
          </button>
        </div>

        <p v-if="reassignmentMessage" class="info-banner" role="status">
          {{ reassignmentMessage }}
        </p>

        <h3 class="group-heading">{{ $t('controls.keyboardShortcutsSection') }}</h3>
        <div class="mapping-list">
          <button
            v-for="action in studyKeyboardActions"
            :key="action"
            type="button"
            class="mapping-row"
            @click="openRecorder('study', action)"
          >
            <span class="row-title">{{ studyActionLabel(action) }}</span>
            <span v-if="controls.keyboard[action]" class="keycap-pill">
              {{ formatKey(controls.keyboard[action]) }}
            </span>
            <span v-else class="row-value muted">{{ $t('controls.actionOff') }}</span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <h3 class="group-heading">{{ $t('controls.cardViewerSection') }}</h3>
        <div class="mapping-list">
          <button
            v-for="action in cardViewerActions"
            :key="action"
            type="button"
            class="mapping-row"
            @click="openRecorder('cardViewer', action)"
          >
            <span class="row-title">{{ viewerActionLabel(action) }}</span>
            <span v-if="controls.cardViewerKeyboard[action]" class="keycap-pill">
              {{ formatKey(controls.cardViewerKeyboard[action]) }}
            </span>
            <span v-else class="row-value muted">{{ $t('controls.actionOff') }}</span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <h3 class="group-heading">{{ $t('controls.deckNavigationSection') }}</h3>
        <div class="mapping-list">
          <button
            v-for="action in deckNavActions"
            :key="action"
            type="button"
            class="mapping-row"
            @click="openRecorder('deckNav', action)"
          >
            <span class="row-title">{{ deckNavActionLabel(action) }}</span>
            <span v-if="controls.deckNavigationKeyboard[action]" class="keycap-pill">
              {{ formatKey(controls.deckNavigationKeyboard[action]) }}
            </span>
            <span v-else class="row-value muted">{{ $t('controls.actionOff') }}</span>
            <TablerIcon name="chevronRight" class="chevron" />
          </button>
        </div>

        <button
          type="button"
          class="reset-btn"
          :disabled="isKeyboardDefault"
          @click="resetKeyboard"
        >
          {{ $t('controls.resetDefaults') }}
        </button>
      </div>
    </template>

    <!-- Key Recorder Modal -->
    <Teleport to="body">
      <div
        v-if="recorder"
        class="recorder-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="key-recorder-title"
      >
        <button type="button" class="recorder-backdrop" :aria-label="$t('common.cancel')" @click="closeRecorder"></button>
        <section class="recorder-sheet">
          <p id="key-recorder-title" class="recorder-eyebrow">{{ $t('controls.keyboardRecorderTitle') }}</p>
          <div class="recorder-icon"><TablerIcon name="keyboard" /></div>
          <h3>{{ recorderTitle }}</h3>
          <p class="recorder-prompt">{{ $t('controls.keyboardPressKeyPrompt') }}</p>
          <p v-if="recorderCurrentBinding" class="recorder-current">
            <span>{{ $t('controls.keyboardCurrent') }}</span>
            <span class="keycap-pill">{{ formatKey(recorderCurrentBinding) }}</span>
          </p>
          <p v-if="recorderRejected" class="recorder-error" role="alert">
            {{ $t('controls.keyboardKeyNotSupported') }}
          </p>
          <div class="recorder-actions">
            <button
              v-if="recorderCurrentBinding"
              type="button"
              class="recorder-btn danger"
              @click="clearRecorded"
            >
              {{ $t('controls.keyboardClear') }}
            </button>
            <button type="button" class="recorder-btn" @click="closeRecorder">
              {{ $t('common.cancel') }}
            </button>
          </div>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script>
import TablerIcon from './TablerIcon.vue';
import {
  CARD_VIEWER_ACTIONS,
  DECK_NAV_ACTIONS,
  GAMEPAD_BUTTONS,
  STUDY_GAMEPAD_ACTIONS,
  STUDY_KEYBOARD_ACTIONS,
  assignCardViewerGamepadButton,
  assignDeckNavGamepadButton,
  assignKeyboardBinding,
  captureKeyBinding,
  clearKeyboardBinding,
  defaultCardViewerGamepadBindings,
  defaultCardViewerKeyboardBindings,
  defaultDeckNavGamepadBindings,
  defaultDeckNavKeyboardBindings,
  defaultStudyGamepadConfig,
  defaultStudyKeyboardBindings,
  formatKeyBinding,
  isGamepadControlsDefault,
  isKeyboardControlsDefault,
  readStudyControls,
  setStudyGamepadMapping,
  subscribeStudyControls,
  writeStudyControls,
} from '../study/studyControls';
import {
  getGamepadStatus,
  registerGamepadSettingsMonitor,
  subscribeGamepadStatus,
} from '../study/gamepadService';
import { readShowStudyKeycaps, writeShowStudyKeycaps } from '../study/keyboardHints';

function prefsStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export default {
  name: 'ControlsSettings',
  components: { TablerIcon },
  data() {
    const status = getGamepadStatus();
    return {
      selectedTab: status.connected ? 'gamepad' : 'keyboard',
      controls: readStudyControls(),
      showKeycaps: readShowStudyKeycaps(prefsStorage()),
      gamepadStatus: status,
      highlightedButton: null,
      highlightTimer: null,
      picker: null,
      recorder: null,
      recorderRejected: false,
      reassignmentMessage: '',
      gamepadButtons: GAMEPAD_BUTTONS,
      studyGamepadActions: STUDY_GAMEPAD_ACTIONS,
      studyKeyboardActions: STUDY_KEYBOARD_ACTIONS,
      cardViewerActions: CARD_VIEWER_ACTIONS,
      deckNavActions: DECK_NAV_ACTIONS,
    };
  },
  computed: {
    isGamepadDefault() {
      return isGamepadControlsDefault(this.controls);
    },
    isKeyboardDefault() {
      return isKeyboardControlsDefault(this.controls);
    },
    pickerTitle() {
      if (!this.picker) return '';
      if (this.picker.kind === 'studyGamepad') {
        const btn = GAMEPAD_BUTTONS.find((b) => b.id === this.picker.buttonId);
        return btn ? this.gamepadButtonAccessibilityName(btn) : '';
      }
      if (this.picker.kind === 'deckNavGamepad') {
        return this.deckNavActionLabel(this.picker.action);
      }
      return this.viewerActionLabel(this.picker.action);
    },
    recorderTitle() {
      if (!this.recorder) return '';
      if (this.recorder.scope === 'study') return this.studyActionLabel(this.recorder.action);
      if (this.recorder.scope === 'deckNav') return this.deckNavActionLabel(this.recorder.action);
      return this.viewerActionLabel(this.recorder.action);
    },
    recorderCurrentBinding() {
      if (!this.recorder) return null;
      if (this.recorder.scope === 'study') return this.controls.keyboard[this.recorder.action] || null;
      if (this.recorder.scope === 'deckNav') return this.controls.deckNavigationKeyboard[this.recorder.action] || null;
      return this.controls.cardViewerKeyboard[this.recorder.action] || null;
    },
  },
  mounted() {
    this.unsubControls = subscribeStudyControls((next) => {
      this.controls = next;
    });
    this.unsubStatus = subscribeGamepadStatus((status) => {
      this.gamepadStatus = status;
    });
    this.unsubMonitor = registerGamepadSettingsMonitor((buttonId) => {
      this.highlightedButton = buttonId;
      clearTimeout(this.highlightTimer);
      this.highlightTimer = setTimeout(() => {
        if (this.highlightedButton === buttonId) this.highlightedButton = null;
      }, 650);
    });
    this.onRecorderKey = (event) => {
      if (!this.recorder) return;
      event.preventDefault();
      event.stopPropagation();
      const result = captureKeyBinding(event);
      if (result.status === 'cancelled') {
        this.closeRecorder();
      } else if (result.status === 'rejected') {
        this.recorderRejected = true;
      } else if (result.status === 'captured') {
        this.applyRecordedBinding(result.binding);
      }
    };
    window.addEventListener('keydown', this.onRecorderKey, true);
  },
  beforeUnmount() {
    clearTimeout(this.highlightTimer);
    this.unsubControls?.();
    this.unsubStatus?.();
    this.unsubMonitor?.();
    window.removeEventListener('keydown', this.onRecorderKey, true);
  },
  methods: {
    saveControls(next) {
      this.controls = writeStudyControls(next);
    },
    formatKey(binding) {
      return formatKeyBinding(binding, this.$t('study.keyboardSpace'));
    },
    gamepadButtonDisplayName(btn) {
      return btn.label || this.$t(btn.nameKey);
    },
    gamepadButtonAccessibilityName(btn) {
      return btn.nameKey ? this.$t(btn.nameKey) : btn.label;
    },
    studyGamepadAction(buttonId) {
      return this.controls.gamepad.mappings[buttonId] || 'off';
    },
    viewerGamepadButton(action) {
      const id = this.controls.cardViewerGamepad[action];
      return id ? GAMEPAD_BUTTONS.find((b) => b.id === id) || null : null;
    },
    deckNavGamepadButton(action) {
      const id = this.controls.deckNavigationGamepad[action];
      return id ? GAMEPAD_BUTTONS.find((b) => b.id === id) || null : null;
    },
    activeActionGamepadButton(kind, action) {
      return kind === 'deckNavGamepad'
        ? this.controls.deckNavigationGamepad[action] || null
        : this.controls.cardViewerGamepad[action] || null;
    },
    studyActionLabel(action) {
      const map = {
        off: 'controls.actionOff',
        showAnswerOrGood: 'controls.actionShowAnswerOrGood',
        showAnswer: 'study.showAnswer',
        answerAgain: 'controls.actionAnswerAgain',
        answerHard: 'controls.actionAnswerHard',
        answerGood: 'controls.actionAnswerGood',
        answerEasy: 'controls.actionAnswerEasy',
        undo: 'controls.actionUndo',
        replayAudio: 'controls.actionReplayAudio',
        scrollUp: 'controls.actionScrollUp',
        scrollDown: 'controls.actionScrollDown',
        askAI: 'study.askAi',
        typeAnswer: 'controls.actionTypeAnswer',
      };
      return this.$t(map[action] || 'controls.actionOff');
    },
    viewerActionLabel(action) {
      const map = {
        previousCard: 'deck.previousCard',
        nextCard: 'deck.nextCard',
        showAnswer: 'study.showAnswer',
      };
      return this.$t(map[action] || 'study.showAnswer');
    },
    deckNavActionLabel(action) {
      const map = {
        previousDeck: 'controls.actionPreviousDeck',
        nextDeck: 'controls.actionNextDeck',
        openOrStudy: 'controls.actionOpenOrStudy',
        back: 'controls.actionBack',
      };
      return this.$t(map[action] || 'controls.actionOpenOrStudy');
    },
    toggleGamepadEnabled() {
      this.saveControls({
        ...this.controls,
        gamepad: {
          ...this.controls.gamepad,
          isEnabled: !this.controls.gamepad.isEnabled,
        },
      });
    },
    toggleShowKeycaps() {
      this.showKeycaps = writeShowStudyKeycaps(!this.showKeycaps, prefsStorage());
    },
    chooseStudyGamepadAction(buttonId, action) {
      this.saveControls({
        ...this.controls,
        gamepad: setStudyGamepadMapping(this.controls.gamepad, buttonId, action),
      });
      this.picker = null;
    },
    chooseActionGamepadButton(kind, action, buttonId) {
      if (kind === 'deckNavGamepad') {
        const { bindings } = assignDeckNavGamepadButton(this.controls.deckNavigationGamepad, action, buttonId);
        this.saveControls({
          ...this.controls,
          deckNavigationGamepad: bindings,
        });
      } else {
        const { bindings } = assignCardViewerGamepadButton(this.controls.cardViewerGamepad, action, buttonId);
        this.saveControls({
          ...this.controls,
          cardViewerGamepad: bindings,
        });
      }
      this.picker = null;
    },
    openRecorder(scope, action) {
      this.recorder = { scope, action };
      this.recorderRejected = false;
    },
    closeRecorder() {
      this.recorder = null;
      this.recorderRejected = false;
    },
    applyRecordedBinding(binding) {
      const { scope, action } = this.recorder;
      if (scope === 'study') {
        const { bindings, displaced } = assignKeyboardBinding(
          this.controls.keyboard,
          STUDY_KEYBOARD_ACTIONS,
          action,
          binding,
        );
        this.saveControls({ ...this.controls, keyboard: bindings });
        this.reassignmentMessage = displaced
          ? this.$t('controls.keyboardReassigned', {
            key: this.formatKey(binding),
            action: this.studyActionLabel(displaced),
          })
          : '';
      } else if (scope === 'deckNav') {
        const { bindings, displaced } = assignKeyboardBinding(
          this.controls.deckNavigationKeyboard,
          DECK_NAV_ACTIONS,
          action,
          binding,
        );
        this.saveControls({ ...this.controls, deckNavigationKeyboard: bindings });
        this.reassignmentMessage = displaced
          ? this.$t('controls.keyboardReassigned', {
            key: this.formatKey(binding),
            action: this.deckNavActionLabel(displaced),
          })
          : '';
      } else {
        const { bindings, displaced } = assignKeyboardBinding(
          this.controls.cardViewerKeyboard,
          CARD_VIEWER_ACTIONS,
          action,
          binding,
        );
        this.saveControls({ ...this.controls, cardViewerKeyboard: bindings });
        this.reassignmentMessage = displaced
          ? this.$t('controls.keyboardReassigned', {
            key: this.formatKey(binding),
            action: this.viewerActionLabel(displaced),
          })
          : '';
      }
      this.closeRecorder();
    },
    clearRecorded() {
      if (!this.recorder) return;
      const { scope, action } = this.recorder;
      if (scope === 'study') {
        this.saveControls({
          ...this.controls,
          keyboard: clearKeyboardBinding(this.controls.keyboard, action),
        });
      } else if (scope === 'deckNav') {
        this.saveControls({
          ...this.controls,
          deckNavigationKeyboard: clearKeyboardBinding(this.controls.deckNavigationKeyboard, action),
        });
      } else {
        this.saveControls({
          ...this.controls,
          cardViewerKeyboard: clearKeyboardBinding(this.controls.cardViewerKeyboard, action),
        });
      }
      this.reassignmentMessage = '';
      this.closeRecorder();
    },
    resetGamepad() {
      this.saveControls({
        ...this.controls,
        gamepad: defaultStudyGamepadConfig(),
        cardViewerGamepad: defaultCardViewerGamepadBindings(),
        deckNavigationGamepad: defaultDeckNavGamepadBindings(),
      });
    },
    resetKeyboard() {
      this.saveControls({
        ...this.controls,
        keyboard: defaultStudyKeyboardBindings(),
        cardViewerKeyboard: defaultCardViewerKeyboardBindings(),
        deckNavigationKeyboard: defaultDeckNavKeyboardBindings(),
      });
      this.reassignmentMessage = '';
    },
  },
};
</script>

<style scoped>
.controls-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 24px 0;
}
.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--text) 7%, transparent);
}
.seg-btn {
  min-height: 36px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.seg-btn.active {
  background: var(--card-bg);
  color: var(--title);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.tab-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.status-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--text) 5%, transparent);
}
.status-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--text) 14%, transparent);
  color: var(--text-secondary);
}
.status-icon.active {
  background: var(--blue-button);
  color: var(--button-text);
}
.status-icon :deep(.tabler-icon) {
  width: 20px;
  height: 20px;
}
.status-dot {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #22c55e;
  border: 2px solid var(--page-bg);
}
.status-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.status-copy strong {
  font-size: 0.95rem;
  color: var(--title);
}
.status-copy small {
  font-size: 0.82rem;
  color: var(--text-secondary);
  line-height: 1.35;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  color: var(--title);
  font-size: 0.98rem;
}
.switch {
  position: relative;
  width: 48px;
  height: 28px;
  flex: 0 0 48px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 20%, transparent);
  cursor: pointer;
  transition: background 0.16s ease;
}
.switch[aria-checked='true'] {
  background: var(--blue-button);
}
.switch span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.16s ease;
}
.switch[aria-checked='true'] span {
  transform: translateX(20px);
}
.group-heading {
  margin: 8px 0 0;
  padding-bottom: 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
}
.mapping-list,
.picker-list {
  display: flex;
  flex-direction: column;
}
.mapping-list.disabled {
  opacity: 0.45;
}
.mapping-row,
.picker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 50px;
  padding: 10px 6px;
  border: 0;
  border-bottom: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  background: transparent;
  color: var(--title);
  font: inherit;
  font-size: 0.96rem;
  text-align: left;
  cursor: pointer;
}
.mapping-row:hover:not(:disabled),
.picker-row:hover {
  background: color-mix(in srgb, var(--text) 4%, transparent);
}
.mapping-row:disabled {
  cursor: default;
}
.mapping-row.highlighted,
.picker-row.highlighted {
  background: color-mix(in srgb, var(--blue-button) 14%, transparent);
}
.row-title {
  display: inline-flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
}
.row-value {
  color: var(--blue-button);
  font-size: 0.92rem;
  white-space: nowrap;
}
.row-value.muted {
  color: var(--text-secondary);
}
.btn-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1 1 auto;
}
.viewer-btn-val {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 6px;
  border-radius: 7px;
  border: 1px solid color-mix(in srgb, var(--text) 20%, transparent);
  color: var(--text-secondary);
  font-size: 0.78rem;
  font-weight: 700;
}
.btn-badge.active {
  border-color: var(--blue-button);
  color: var(--blue-button);
}
.btn-badge.small {
  min-width: 24px;
  height: 22px;
  font-size: 0.74rem;
}
.dpad-glyph {
  display: block;
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
}
.btn-badge.small .dpad-glyph {
  width: 9px;
  height: 9px;
}
.dpad-glyph-label {
  width: 11px;
  height: 11px;
}
.dpad-glyph.dir-up { transform: rotate(0deg); }
.dpad-glyph.dir-right { transform: rotate(90deg); }
.dpad-glyph.dir-down { transform: rotate(180deg); }
.dpad-glyph.dir-left { transform: rotate(-90deg); }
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
.chevron {
  width: 16px;
  height: 16px;
  color: var(--text-secondary);
  flex: 0 0 auto;
}
.check {
  width: 18px;
  height: 18px;
  color: var(--blue-button);
}
.keycap-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--card-list-border);
  background: var(--card-bg);
  box-shadow: 0 2px 0 var(--card-list-border);
  color: var(--title);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.1;
}
.recorder-sheet .keycap-pill {
  background: var(--page-bg);
}
.info-banner {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--blue-button) 10%, transparent);
  color: var(--title);
  font-size: 0.85rem;
}
.reset-btn {
  margin-top: 8px;
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 12px;
  background: color-mix(in srgb, var(--text) 7%, transparent);
  color: var(--blue-button);
  font: inherit;
  font-size: 0.94rem;
  font-weight: 600;
  cursor: pointer;
}
.reset-btn:disabled {
  color: var(--text-secondary);
  opacity: 0.6;
  cursor: default;
}
.sub-back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  padding: 6px 10px 6px 4px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.sub-back :deep(.tabler-icon) {
  width: 16px;
  height: 16px;
}
.sub-title {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--title);
}
.recorder-root {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 16px;
}
.recorder-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(15, 23, 42, 0.45);
}
.recorder-sheet {
  position: relative;
  width: min(380px, 100%);
  padding: 24px;
  border-radius: 20px;
  background: var(--card-bg);
  color: var(--title);
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.28);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.recorder-eyebrow {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}
.recorder-icon {
  color: var(--blue-button);
}
.recorder-icon :deep(.tabler-icon) {
  width: 34px;
  height: 34px;
}
.recorder-sheet h3 {
  margin: 0;
  font-size: 1.2rem;
}
.recorder-prompt {
  margin: 0;
  font-size: 0.92rem;
  color: var(--text-secondary);
}
.recorder-current {
  margin: 4px 0 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: var(--text-secondary);
}
.recorder-error {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: #f97316;
}
.recorder-actions {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 8px;
}
.recorder-btn {
  flex: 1 1 0;
  min-height: 42px;
  border: 0;
  border-radius: 12px;
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--title);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}
.recorder-btn.danger {
  color: #ef4444;
}
</style>
