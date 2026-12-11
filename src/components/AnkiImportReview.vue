<template>
  <div class="anki-review">
    <div class="file-card">
      <div class="pkg-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </svg>
      </div>
      <div class="file-meta">
        <div class="file-name" :title="fileName">{{ fileName }}</div>
        <div class="file-sub">
          <span v-if="fileSizeLabel">{{ fileSizeLabel }}</span>
          <span v-if="fileSizeLabel" aria-hidden="true">·</span>
          <span>{{ $t('decks.ankiPackageLabel') }}</span>
        </div>
      </div>
      <button
        type="button"
        class="change-btn"
        :disabled="busy"
        @click="$emit('change-file')"
      >
        {{ $t('decks.ankiChangeFile') }}
      </button>
    </div>

    <div
      class="option-box"
      :class="{ disabled: busy }"
      @click="toggleProgress"
    >
      <div class="option-row">
        <span id="anki-keep-progress-label" class="option-title">
          {{ $t('decks.ankiKeepProgressTitle') }}
        </span>
        <button
          type="button"
          class="switch"
          role="switch"
          :aria-checked="keepStudyProgress ? 'true' : 'false'"
          aria-labelledby="anki-keep-progress-label"
          :disabled="busy"
          @click.stop="toggleProgress"
        ></button>
      </div>
      <p class="option-body">
        {{ $t(keepStudyProgress ? 'decks.ankiKeepProgressBodyOn' : 'decks.ankiKeepProgressBodyOff') }}
      </p>
      <span class="outcome-pill" :class="{ 'is-off': !keepStudyProgress }">
        <span class="dot" aria-hidden="true"></span>
        <span>{{ $t(keepStudyProgress ? 'decks.ankiKeepProgressPillOn' : 'decks.ankiKeepProgressPillOff') }}</span>
      </span>
    </div>

    <button
      type="submit"
      class="import-btn"
      :disabled="busy"
    >
      {{ busy ? $t('decks.magicWorking') : $t('decks.ankiImportDeck') }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'AnkiImportReview',
  props: {
    fileName: { type: String, required: true },
    fileSizeLabel: { type: String, default: '' },
    keepStudyProgress: { type: Boolean, default: true },
    busy: { type: Boolean, default: false },
  },
  emits: ['update:keepStudyProgress', 'change-file'],
  methods: {
    toggleProgress() {
      if (this.busy) return;
      this.$emit('update:keepStudyProgress', !this.keepStudyProgress);
    },
  },
};
</script>

<style scoped>
.anki-review {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.file-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 18px;
  background: var(--inset-bg);
  border: 1px solid var(--empty-bar);
}
.pkg-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--blue-button) 14%, transparent);
  color: var(--blue-button);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.pkg-icon svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.file-meta {
  flex: 1 1 auto;
  min-width: 0;
}
.file-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.file-sub {
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.change-btn {
  border: 1px solid var(--card-list-border, var(--empty-bar));
  background: var(--card-bg);
  color: var(--title);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 650;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  flex: 0 0 auto;
}
.change-btn:disabled { opacity: 0.55; cursor: default; }

.option-box {
  border-radius: 18px;
  border: 1px solid var(--empty-bar);
  background: var(--card-bg);
  padding: 14px 15px;
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s ease;
}
.option-box:hover:not(.disabled) {
  border-color: var(--card-list-border, var(--empty-bar));
}
.option-box.disabled { opacity: 0.6; cursor: default; }
.option-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.option-title {
  font-size: 0.92rem;
  font-weight: 650;
  color: var(--title);
}
.option-body {
  margin: 7px 0 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--text-secondary);
}
.outcome-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 650;
  background: var(--quiz-green-soft, #DCFCE7);
  color: var(--quiz-green, #16A34A);
}
.outcome-pill.is-off {
  background: var(--inset-bg);
  color: var(--text);
}
.outcome-pill .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
:global(html[data-theme="dark"]) .outcome-pill:not(.is-off) {
  background: rgba(34, 197, 94, 0.18);
  color: #86EFAC;
}

.switch {
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: 999px;
  background: var(--empty-bar);
  border: 0;
  padding: 0;
  flex: 0 0 auto;
  cursor: pointer;
  transition: background 0.18s ease;
}
.switch[aria-checked="true"] {
  background: var(--blue-button);
}
.switch::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--button-text, #FFFFFF);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
.switch[aria-checked="true"]::after {
  transform: translateX(18px);
}
.switch:focus-visible,
.change-btn:focus-visible,
.import-btn:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 2px;
}

.import-btn {
  margin-top: 4px;
  width: 100%;
  border: 0;
  border-radius: 999px;
  padding: 13px 18px;
  background: var(--blue-button);
  color: var(--button-text, #FFFFFF);
  font: inherit;
  font-size: 0.96rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease;
}
.import-btn:hover:not(:disabled) {
  background: var(--blue-button-hover);
}
.import-btn:disabled { opacity: 0.55; cursor: default; }
</style>
