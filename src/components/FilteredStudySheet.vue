<template>
  <Teleport to="body">
    <div
      v-if="open"
      v-dialog-focus
      class="filtered-study-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filtered-study-title"
      @keydown.esc.stop.prevent="dismiss"
    >
      <button
        type="button"
        class="fs-backdrop"
        :disabled="starting"
        :aria-label="$t('common.close')"
        @click="dismiss"
      ></button>
      <section class="fs-sheet">
        <div class="fs-grabber" aria-hidden="true"></div>
        <header class="fs-header">
          <h2 id="filtered-study-title">{{ $t('filteredStudy.title') }}</h2>
          <button
            type="button"
            class="fs-close"
            :disabled="starting"
            :aria-label="$t('common.cancel')"
            @click="dismiss"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
          </button>
        </header>

        <div class="fs-pass">
          <div class="fs-pass-top">
            <div class="fs-count">
              <span class="fs-count-num">{{ formattedCount }}</span>
              <span class="fs-count-unit">{{ cardUnitLabel }}</span>
            </div>
            <span v-if="tokens.length" class="fs-filter-badge">{{ filterCountLabel }}</span>
          </div>

          <div v-if="tokens.length" class="fs-pass-filters">
            <span v-for="token in tokens" :key="token.id" class="fs-token">
              <svg v-if="token.icon === 'search'" class="fs-token-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/>
                <path d="m20 20-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="token.icon === 'folder'" class="fs-token-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 7a2 2 0 0 1 2-2h4.6l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
              </svg>
              <svg v-else-if="token.icon === 'image'" class="fs-token-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/>
                <circle cx="8.5" cy="10" r="1.5" fill="currentColor"/>
                <path d="m21 15-5-5-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <svg v-else-if="token.icon === 'audio'" class="fs-token-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="token.icon === 'flag'" class="fs-token-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4v16M5 5h12l-2.5 4.5L17 14H5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span v-else-if="token.dot" class="fs-token-dot" :style="{ backgroundColor: token.dot }" aria-hidden="true"></span>
              <span v-else-if="token.emoji" class="fs-token-emoji" aria-hidden="true">{{ token.emoji }}</span>
              <span class="fs-token-text">{{ token.label }}</span>
            </span>
          </div>
        </div>

        <div class="fs-shuffle-row">
          <div class="fs-shuffle-head">
            <span class="fs-shuffle-label">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <label for="fs-shuffle-switch" class="fs-shuffle-text">{{ $t('filteredStudy.shuffle') }}</label>
              <button
                type="button"
                class="fs-info-btn"
                :class="{ active: shuffleInfoOpen }"
                :disabled="starting"
                :aria-expanded="shuffleInfoOpen"
                :aria-label="`${$t('filteredStudy.shuffle')}, ${$t('filteredStudy.shuffleInfoLabel')}`"
                data-testid="filtered-study-shuffle-info-btn"
                @click="shuffleInfoOpen = !shuffleInfoOpen"
              >
                <svg v-if="shuffleInfoOpen" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="currentColor" />
                  <path d="M12 16v-4" fill="none" stroke="var(--fs-surface)" stroke-width="2.2" stroke-linecap="round" />
                  <circle cx="12" cy="8" r="1.15" fill="var(--fs-surface)" />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.8" />
                  <path d="M12 16v-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
                  <circle cx="12" cy="8.2" r="1.05" fill="currentColor" />
                </svg>
              </button>
            </span>
            <input
              id="fs-shuffle-switch"
              v-model="shuffle"
              class="fs-switch"
              type="checkbox"
              role="switch"
              :disabled="starting"
            >
          </div>
          <p
            v-if="shuffleInfoOpen"
            class="fs-shuffle-callout"
            data-testid="filtered-study-shuffle-info"
          >
            {{ $t('filteredStudy.shuffleInfo') }}
          </p>
        </div>

        <p v-if="error" class="fs-error" role="alert">
          <span>{{ error }}</span>
          <button v-if="canRetry" type="button" class="fs-retry" @click="refreshCount">{{ $t('customStudy.retry') }}</button>
        </p>

        <button
          type="button"
          class="fs-start"
          data-testid="filtered-study-start"
          :disabled="starting || effectiveCount <= 0"
          @click="start"
        >
          <span v-if="starting" class="fs-spinner" aria-hidden="true"></span>
          <span>{{ starting ? $t('study.preparing') : $t('filteredStudy.start') }}</span>
        </button>
      </section>
    </div>
  </Teleport>
</template>

<script>
import { dialogFocus } from '../dialogFocus';
import { fetchCustomStudySelection } from '../api/customStudy';
import { fetchPersonalFlags } from '../api/personalFlags';
import { getCurrentUser } from '../auth/session';
import { saveCustomStudySnapshot } from '../study/customStudy';
import { buildFilteredStudyTokens } from '../study/filteredStudy';
import { visiblePersonalFlags } from '../study/personalFlags';

export default {
  name: 'FilteredStudySheet',
  directives: { dialogFocus },
  props: {
    open: { type: Boolean, default: false },
    deck: { type: Object, default: null },
    query: { type: Object, required: true },
    activeFolder: { type: Object, default: null },
    initialCount: { type: Number, default: 0 },
    preview: { type: Boolean, default: false },
  },
  emits: ['dismiss', 'start'],
  data() {
    return {
      shuffle: true,
      shuffleInfoOpen: false,
      starting: false,
      count: null,
      error: '',
      canRetry: false,
      flags: [],
      isDark: false,
      revision: 0,
      flagsRevision: 0,
    };
  },
  computed: {
    effectiveCount() {
      return this.count == null ? Math.max(0, Number(this.initialCount) || 0) : this.count;
    },
    formattedCount() {
      return this.effectiveCount.toLocaleString();
    },
    cardUnitLabel() {
      return this.$t(this.effectiveCount === 1 ? 'filteredStudy.cardUnitOne' : 'filteredStudy.cardUnitMany');
    },
    tokens() {
      return buildFilteredStudyTokens({
        query: this.query,
        activeFolder: this.activeFolder,
        flags: this.flags,
        t: (key, params) => this.$t(key, params),
        dark: this.isDark,
      });
    },
    filterCountLabel() {
      const count = this.tokens.length;
      return this.$t(count === 1 ? 'filteredStudy.filterCountOne' : 'filteredStudy.filterCountMany', { count });
    },
    selection() {
      return {
        ...this.query,
        limit: null,
        shuffle: this.shuffle,
      };
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) {
          this.isDark = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';
          this.shuffle = true;
          this.shuffleInfoOpen = false;
          this.starting = false;
          this.error = '';
          this.canRetry = false;
          this.count = Math.max(0, Number(this.initialCount) || 0);
          this.loadFlags();
          if (!this.preview) this.refreshCount();
        } else {
          this.revision += 1;
          this.flagsRevision += 1;
        }
      },
    },
  },
  beforeUnmount() {
    this.revision += 1;
    this.flagsRevision += 1;
  },
  methods: {
    dismiss() {
      if (!this.starting) this.$emit('dismiss');
    },
    async loadFlags() {
      const request = ++this.flagsRevision;
      const owner = getCurrentUser()?.supabaseUid;
      if (this.preview) {
        this.flags = visiblePersonalFlags([]);
        return;
      }
      if (!this.query?.flagIDs?.length) {
        this.flags = [];
        return;
      }
      try {
        const flags = await fetchPersonalFlags();
        if (request === this.flagsRevision && this.open && owner === getCurrentUser()?.supabaseUid) {
          this.flags = flags;
        }
      } catch {
        if (request === this.flagsRevision && this.open) {
          this.flags = visiblePersonalFlags([]);
        }
      }
    },
    async refreshCount() {
      if (!this.deck?.id || this.preview) return;
      const request = ++this.revision;
      this.error = '';
      this.canRetry = false;
      try {
        const result = await fetchCustomStudySelection(this.deck.id, this.selection, false);
        if (request !== this.revision || !this.open) return;
        this.count = result.count;
        if (result.count === 0) {
          this.error = this.$t('filteredStudy.empty');
        }
      } catch {
        if (request === this.revision && this.open) {
          this.error = this.$t('filteredStudy.error');
          this.canRetry = true;
        }
      }
    },
    async start() {
      if (this.starting || this.effectiveCount <= 0 || !this.deck?.id) return;
      if (this.preview) {
        this.$emit('dismiss');
        return;
      }
      this.starting = true;
      this.error = '';
      this.canRetry = false;
      try {
        const result = await fetchCustomStudySelection(this.deck.id, this.selection, true);
        if (!this.open) return;
        if (!result.cardIDs.length) {
          this.count = 0;
          this.error = this.$t('filteredStudy.empty');
          return;
        }
        const id = saveCustomStudySnapshot(sessionStorage, getCurrentUser()?.supabaseUid, this.deck.id, result.cardIDs);
        this.$emit('start', id);
      } catch {
        if (this.open) {
          this.error = this.$t('filteredStudy.error');
          this.canRetry = false;
        }
      } finally {
        this.starting = false;
      }
    },
  },
};
</script>

<style scoped>
.filtered-study-dialog {
  --fs-bg: #f3f5f8;
  --fs-surface: #ffffff;
  --fs-badge-bg: #edf1f6;
  --fs-pill-bg: #f1f5f9;
  --fs-border: rgba(15, 23, 42, 0.08);
  --fs-pill-border: rgba(15, 23, 42, 0.07);
  --fs-divider: rgba(15, 23, 42, 0.09);
  --fs-title: var(--title, #0f172a);
  --fs-sub: #64748b;
  --fs-pill-fg: #334155;
  --fs-close-bg: rgba(15, 23, 42, 0.06);
  --fs-close-fg: #334155;
  --fs-grabber: rgba(15, 23, 42, 0.18);
  --fs-toggle-off: #d1d5db;
  --fs-info-bg: color-mix(in srgb, var(--blue-button, #007aff) 7%, transparent);
  --fs-info-border: color-mix(in srgb, var(--blue-button, #007aff) 14%, transparent);

  position: fixed;
  inset: 0;
  z-index: 86;
  display: grid;
  place-items: center;
  padding: 20px;
  text-align: start;
}
.filtered-study-dialog,
.filtered-study-dialog *,
.filtered-study-dialog *::before,
.filtered-study-dialog *::after {
  box-sizing: border-box;
}
:global(html[data-theme="dark"]) .filtered-study-dialog {
  --fs-bg: #111827;
  --fs-surface: #1e293b;
  --fs-badge-bg: #263348;
  --fs-pill-bg: #263348;
  --fs-border: rgba(255, 255, 255, 0.08);
  --fs-pill-border: rgba(255, 255, 255, 0.07);
  --fs-divider: rgba(255, 255, 255, 0.1);
  --fs-title: var(--title, #f8fafc);
  --fs-sub: #94a3b8;
  --fs-info-bg: color-mix(in srgb, var(--blue-button, #67e8f9) 14%, transparent);
  --fs-info-border: color-mix(in srgb, var(--blue-button, #67e8f9) 24%, transparent);
  --fs-pill-fg: #e2e8f0;
  --fs-close-bg: rgba(255, 255, 255, 0.1);
  --fs-close-fg: #cbd5e1;
  --fs-grabber: rgba(255, 255, 255, 0.22);
  --fs-toggle-off: #334155;
}

.fs-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  background: rgba(15, 23, 42, 0.45);
  cursor: default;
}

.fs-sheet {
  position: relative;
  z-index: 1;
  width: min(440px, 100%);
  max-height: min(88dvh, 640px);
  overflow-y: auto;
  border-radius: 26px;
  border: 1px solid var(--fs-border);
  background: var(--fs-bg);
  box-shadow: 0 24px 64px rgba(2, 6, 23, 0.28);
  padding: 10px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: var(--fs-title);
}

.fs-grabber {
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: var(--fs-grabber);
  margin: 0 auto 2px;
}

.fs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.fs-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--fs-title);
}

.fs-close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 0;
  background: var(--fs-close-bg);
  color: var(--fs-close-fg);
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}
.fs-close svg {
  width: 13px;
  height: 13px;
}
.fs-close:hover:not(:disabled) {
  opacity: 0.85;
}

.fs-pass {
  background: var(--fs-surface);
  border: 1px solid var(--fs-border);
  border-radius: 18px;
  overflow: hidden;
}

.fs-pass-top {
  padding: 14px 16px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.fs-count {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.fs-count-num {
  font-size: 32px;
  font-weight: 750;
  letter-spacing: -0.035em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--fs-title);
}

.fs-count-unit {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--fs-sub);
}

.fs-filter-badge {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--fs-sub);
  background: var(--fs-badge-bg);
  padding: 4px 9px;
  border-radius: 999px;
  white-space: nowrap;
}

.fs-pass-filters {
  padding: 11px 16px 13px;
  border-top: 1px dashed var(--fs-divider);
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fs-token {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  font-size: 12px;
  font-weight: 550;
  line-height: 1.2;
  padding: 5px 9px;
  border-radius: 8px;
  background: var(--fs-pill-bg);
  border: 1px solid var(--fs-pill-border);
  color: var(--fs-pill-fg);
}

.fs-token-icon {
  width: 11px;
  height: 11px;
  color: var(--fs-sub);
  flex-shrink: 0;
}

.fs-token-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.fs-token-emoji {
  font-size: 11.5px;
  line-height: 1;
  flex-shrink: 0;
}

.fs-token-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fs-shuffle-row {
  background: var(--fs-surface);
  border: 1px solid var(--fs-border);
  border-radius: 14px;
  padding: 11px 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fs-shuffle-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.fs-shuffle-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 550;
  color: var(--fs-title);
}

.fs-shuffle-text {
  cursor: pointer;
}

.fs-shuffle-label > svg {
  width: 16px;
  height: 16px;
  color: var(--fs-sub);
  flex-shrink: 0;
}

.fs-info-btn {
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
  color: var(--fs-sub);
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.fs-info-btn:hover {
  color: var(--fs-title);
  background: color-mix(in srgb, var(--fs-title) 6%, transparent);
}

.fs-info-btn.active {
  color: var(--blue-button, #007aff);
}

.fs-info-btn svg {
  width: 16px;
  height: 16px;
}

.fs-shuffle-callout {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--fs-info-bg);
  border: 1px solid var(--fs-info-border);
  color: color-mix(in srgb, var(--fs-title) 84%, transparent);
  font-size: 13px;
  line-height: 1.45;
  text-align: start;
}

.fs-switch {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  flex: 0 0 48px;
  width: 48px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--fs-toggle-off);
  cursor: pointer;
  transition: background 0.16s ease;
}
.fs-switch::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);
  transition: transform 0.16s cubic-bezier(0.32, 0.72, 0, 1);
}
.fs-switch:checked {
  background: #34c759;
}
.fs-switch:checked::before {
  transform: translateX(20px);
}

.fs-error {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--error, #dc2626);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.fs-retry {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}

.fs-start {
  width: 100%;
  min-height: 50px;
  border: 0;
  border-radius: 14px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--blue-button) 26%, transparent);
  transition: transform 0.1s ease, opacity 0.15s ease;
}
:global(html[data-theme="dark"]) .fs-start {
  box-shadow: none;
}
.fs-start:active:not(:disabled) {
  transform: scale(0.985);
}
.fs-start:disabled,
.fs-close:disabled,
.fs-switch:disabled {
  opacity: 0.5;
  cursor: default;
}

.fs-spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: fs-spin 0.7s linear infinite;
}
@keyframes fs-spin {
  to { transform: rotate(360deg); }
}

.fs-close:focus-visible,
.fs-switch:focus-visible,
.fs-start:focus-visible,
.fs-retry:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 2px;
}

@media (max-width: 600px) {
  .filtered-study-dialog {
    place-items: end center;
    padding: 0;
  }
  .fs-sheet {
    width: 100%;
    border-radius: 26px 26px 0 0;
    border-bottom: 0;
    padding: 10px 18px calc(18px + env(safe-area-inset-bottom));
  }
}

@media (prefers-reduced-motion: reduce) {
  .fs-switch,
  .fs-switch::before,
  .fs-start {
    transition: none;
  }
}
</style>
