<template>
  <Teleport to="body">
    <div
      v-if="open"
      v-dialog-focus
      class="sheet-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-mode-title"
      @keydown.esc="onCancel"
    >
      <button type="button" class="sheet-backdrop" :aria-label="$t('common.close')" @click="onCancel"></button>
      <section class="sheet">
        <header class="sheet-header">
          <h2 id="study-mode-title">{{ title }}</h2>
          <button type="button" class="sheet-close glass-action glass-action--icon" :aria-label="$t('common.close')" @click="onCancel">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </header>
        <div class="options">
          <button
            ref="optStudy"
            type="button"
            class="option-wrap"
            :class="{ 'is-nav-focused': focusedOption === 'study' }"
            :disabled="busy"
            @click="onClickOption('study')"
          >
            <span class="banner">{{ $t('deck.studyBanner') }}</span>
            <span class="option study">
              <span class="copy">
                <strong>{{ $t('deck.studySmarter') }}</strong>
                <small>{{ $t('deck.studySmarterBody') }}</small>
              </span>
              <img src="/study/study-spaced-rep.png" alt="">
            </span>
          </button>
          <button
            ref="optQuiz"
            type="button"
            class="option-wrap"
            :class="{ 'is-nav-focused': focusedOption === 'quiz' }"
            :disabled="busy"
            @click="onClickOption('quiz')"
          >
            <span class="option quiz">
              <span class="copy">
                <strong>{{ $t('deck.takeQuiz') }}</strong>
                <small>{{ $t('deck.takeQuizBody') }}</small>
              </span>
              <img src="/study/start-quiz.png" alt="">
            </span>
          </button>
          <button
            v-if="customEnabled"
            ref="optCustom"
            type="button"
            class="option-wrap"
            :class="{ 'is-nav-focused': focusedOption === 'custom' }"
            :disabled="busy"
            @click="onClickOption('custom')"
          >
            <span class="option custom">
              <span class="copy">
                <strong>{{ $t('customStudy.title') }}</strong>
                <small>{{ $t('customStudy.buttonBody') }}</small>
              </span>
              <img src="/study/study-custom.png" srcset="/study/study-custom@2x.png 2x, /study/study-custom@3x.png 3x" alt="">
            </span>
          </button>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script>
import { dialogFocus } from '../dialogFocus';
import {
  DECK_NAV_ACTIONS,
  deckNavGamepadActionForButton,
  matchActionInBindings,
  readStudyControls,
  stepStudyModeOption,
  subscribeStudyControls,
} from '../study/studyControls';
import { registerGamepadHandler } from '../study/gamepadService';

export default {
  directives: { dialogFocus },
  name: 'StudyModeSheet',
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: '' },
    busy: { type: Boolean, default: false },
    customEnabled: { type: Boolean, default: import.meta.env.VITE_CUSTOM_STUDY_ENABLED !== 'false' },
    initialFocusedOption: { type: String, default: null },
  },
  emits: ['dismiss', 'study', 'quiz', 'custom'],
  data() {
    return {
      focusedOption: null,
      controls: readStudyControls(),
      openedAt: 0,
      lastActionAt: 0,
    };
  },
  computed: {
    availableOptions() {
      return this.customEnabled ? ['study', 'quiz', 'custom'] : ['study', 'quiz'];
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) {
          this.openedAt = Date.now();
          this.focusedOption = this.initialFocusedOption && this.availableOptions.includes(this.initialFocusedOption)
            ? this.initialFocusedOption
            : null;
          this.attachInputListeners();
        } else {
          this.focusedOption = null;
          this.detachInputListeners();
        }
      },
    },
  },
  mounted() {
    this.unsubControls = subscribeStudyControls((next) => {
      this.controls = next;
    });
    if (this.open) {
      this.attachInputListeners();
    }
  },
  beforeUnmount() {
    this.detachInputListeners();
    this.unsubControls?.();
  },
  methods: {
    onCancel() {
      if (this.busy) return;
      this.$emit('dismiss');
    },
    onClickOption(option) {
      this.focusedOption = null;
      this.activateOption(option);
    },
    activateOption(option) {
      if (this.busy) return;
      if (option === 'study') this.$emit('study');
      else if (option === 'quiz') this.$emit('quiz');
      else if (option === 'custom' && this.customEnabled) this.$emit('custom');
    },
    attachInputListeners() {
      if (!this.onKeyBound) {
        this.onKeyBound = (event) => this.onKey(event);
        window.addEventListener('keydown', this.onKeyBound, true);
      }
      if (!this.unregisterGamepad) {
        this.unregisterGamepad = registerGamepadHandler((buttonId, pressed) => {
          this.onGamepadButton(buttonId, pressed);
        });
      }
    },
    detachInputListeners() {
      if (this.onKeyBound) {
        window.removeEventListener('keydown', this.onKeyBound, true);
        this.onKeyBound = null;
      }
      if (this.unregisterGamepad) {
        this.unregisterGamepad();
        this.unregisterGamepad = null;
      }
    },
    onKey(event) {
      if (!this.open || this.busy || event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Tab') {
        this.focusedOption = null;
        return;
      }
      const action = matchActionInBindings(event, this.controls.deckNavigationKeyboard, DECK_NAV_ACTIONS);
      if (!action) return;
      if (action === 'openOrStudy' && !this.focusedOption && event.target?.closest?.('button')) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat && (action === 'openOrStudy' || action === 'back')) return;
      this.handleNavigationAction(action, 80);
    },
    onGamepadButton(buttonId, pressed) {
      if (!pressed || !this.open || this.busy) return;
      const action = deckNavGamepadActionForButton(
        this.controls.deckNavigationGamepad,
        this.controls.gamepad?.isEnabled,
        buttonId,
      );
      if (!action) return;
      this.handleNavigationAction(action, 150);
    },
    handleNavigationAction(action, minInterval) {
      const now = Date.now();
      if (now - this.lastActionAt < minInterval) return;
      if ((action === 'openOrStudy' || action === 'back') && now - this.openedAt < 150) return;
      this.lastActionAt = now;
      if (action === 'previousDeck') {
        this.focusedOption = stepStudyModeOption('previous', this.availableOptions, this.focusedOption);
        this.scrollFocusedIntoView();
      } else if (action === 'nextDeck') {
        this.focusedOption = stepStudyModeOption('next', this.availableOptions, this.focusedOption);
        this.scrollFocusedIntoView();
      } else if (action === 'openOrStudy') {
        this.activateOption(this.focusedOption || 'study');
      } else if (action === 'back') {
        this.onCancel();
      }
    },
    scrollFocusedIntoView() {
      this.$nextTick(() => {
        const refMap = { study: this.$refs.optStudy, quiz: this.$refs.optQuiz, custom: this.$refs.optCustom };
        refMap[this.focusedOption]?.scrollIntoView?.({ block: 'nearest' });
      });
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
  width: min(520px, 100%);
  background: var(--card-bg);
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  border-radius: 28px;
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.28);
  text-align: start;
  padding-bottom: 12px;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 22px 8px;
}
.sheet-header h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--title);
}
.sheet-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: var(--inset-bg);
  color: var(--text);
  cursor: pointer;
}
.sheet-close svg { width: 18px; height: 18px; }
.options {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 28px 24px 24px;
}
.option-wrap {
  position: relative;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: start;
  cursor: pointer;
  font: inherit;
}
.option-wrap:disabled { opacity: 0.7; cursor: default; }
.option {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 132px;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 30px;
}
.option.study {
  background: #EBF8FF;
  border-color: #A7D8F0;
}
.option.quiz {
  background: #F2FDE0;
  border-color: #C7EA8F;
}
.copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  padding: 28px 24px;
  padding-inline-end: 8px;
}
.copy strong {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
}
.option.study .copy strong { color: #0B4F71; }
.option.quiz .copy strong { color: #2B4005; }
.copy small {
  font-size: 1rem;
  line-height: 1.4;
}
.option.study .copy small { color: #1D6F98; }
.option.quiz .copy small { color: #507712; }
.option img {
  width: 132px;
  height: 132px;
  object-fit: contain;
  object-position: bottom right;
  flex: 0 0 auto;
  align-self: flex-end;
  pointer-events: none;
}
.banner {
  position: absolute;
  top: 0;
  inset-inline-start: 40px;
  z-index: 1;
  padding: 8px 10px;
  border-radius: 12px;
  background: #0A7AFF;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  transform: translateY(-50%);
  pointer-events: none;
}
html[data-theme="dark"] .option.study {
  background: #082F49;
  border-color: #0369A1;
}
html[data-theme="dark"] .option.quiz {
  background: #1A2E05;
  border-color: #3F6212;
}
html[data-theme="dark"] .option.study .copy strong { color: #E0F2FE; }
html[data-theme="dark"] .option.quiz .copy strong { color: #ECFCCB; }
html[data-theme="dark"] .option.study .copy small { color: #7DD3FC; }
html[data-theme="dark"] .option.quiz .copy small { color: #BEF264; }

@media (min-width: 560px) {
  .sheet-root { align-items: center; }
}
</style>

<style scoped>
.option.custom { background:#FFFBEB; border-color:#FDE68A; }
.option.custom .copy strong { color:#78350F; }
.option.custom .copy small { color:#B45309; }
html[data-theme="dark"] .option.custom { background:#30240F; border-color:#854D0E; }
html[data-theme="dark"] .option.custom .copy strong { color:#FEF3C7; }
html[data-theme="dark"] .option.custom .copy small { color:#FCD34D; }
.option-wrap:focus-visible,.sheet-close:focus-visible { outline:3px solid var(--blue-button); outline-offset:4px; }
.option-wrap.is-nav-focused .option {
  border-color: var(--blue-button);
  box-shadow: 0 0 0 2px var(--blue-button), 0 6px 18px color-mix(in srgb, var(--blue-button) 32%, transparent);
}
@media(max-width:420px) {
  .options { padding-inline:16px; }
  .copy { padding:22px 16px; padding-inline-end:4px; }
  .copy strong { font-size:1.25rem; }
  .copy small { font-size:.9rem; }
  .option img { width:108px; height:108px; }
}
</style>
