<template>
  <section
    class="anki-progress"
    aria-labelledby="add-deck-import-title"
    aria-live="polite"
    :aria-busy="isActive ? 'true' : 'false'"
  >
    <!-- Unified Choreographed Hero Stage -->
    <div class="hero-art" :data-hero="heroState" aria-hidden="true">
      <!-- Phase 1: Cloud -->
      <svg class="hero-cloud" viewBox="0 0 64 40" fill="none">
        <path
          d="M18 35h30a11 11 0 0 0 1.4-21.9A15 15 0 0 0 20.5 11 12 12 0 0 0 18 35Z"
          fill="currentColor"
          fill-opacity="0.14"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
      </svg>
      <div class="handoff-halo" :class="{ burst: haloBursting }"></div>
      <div class="up-dots"><span></span><span></span><span></span></div>

      <!-- Shared Package Cube (glides from beneath cloud -> left unpacking dock) -->
      <div class="cube-slot">
        <div class="cube-body">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
            <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          </svg>
        </div>
      </div>

      <!-- Phase 2: Flying Cards & Deck Stack -->
      <div class="fly-layer">
        <div class="unpack-fly f1"><span class="u-ln"></span><span class="u-ln s"></span></div>
        <div class="unpack-fly f2"><span class="u-ln"></span><span class="u-ln s"></span></div>
        <div class="unpack-fly f3"><span class="u-ln"></span><span class="u-ln s"></span></div>
      </div>
      <div class="deck-slot">
        <div class="u-card c1"></div>
        <div class="u-card c2"></div>
        <div class="u-card c3">
          <span class="u-ln"></span>
          <span class="u-ln"></span>
          <span class="u-ln s"></span>
        </div>
      </div>

      <!-- Done: C3 Duotone Layered Burst -->
      <div class="badge-slot done-c3">
        <svg class="c3-svg" viewBox="0 0 80 80" fill="none">
          <defs>
            <linearGradient id="anki-c3-g" x1="16" y1="10" x2="64" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#34D399" />
              <stop offset="100%" stop-color="#16A34A" />
            </linearGradient>
            <filter id="anki-c3-sh-g" x="-20%" y="-20%" width="140%" height="145%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#16A34A" flood-opacity="0.28" />
            </filter>
          </defs>
          <g class="spin-slow" opacity="0.28">
            <path
              transform="translate(40 40) rotate(30) scale(1.08) translate(-40 -40)"
              :d="c3DonePath"
              fill="#22C55E"
            />
          </g>
          <g filter="url(#anki-c3-sh-g)">
            <path :d="c3DonePath" fill="url(#anki-c3-g)" />
            <path
              class="c3-check"
              :class="{ 'draw-now': checkDrawing }"
              d="M28 40.8 L36.5 49.0 L53 32.0"
              stroke="#FFFFFF"
              stroke-width="5.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>
        </svg>
      </div>

      <!-- Error: Matching C3 Duotone Layered Burst -->
      <div class="badge-slot err-c3">
        <svg class="c3-svg" viewBox="0 0 80 80" fill="none">
          <defs>
            <linearGradient id="anki-c3-r" x1="16" y1="10" x2="64" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FB7185" />
              <stop offset="100%" stop-color="#DC2626" />
            </linearGradient>
            <filter id="anki-c3-sh-r" x="-20%" y="-20%" width="140%" height="145%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#DC2626" flood-opacity="0.26" />
            </filter>
          </defs>
          <path
            transform="translate(40 40) rotate(45) scale(1.06) translate(-40 -40)"
            :d="c3ErrPath"
            fill="#EF4444"
            opacity="0.25"
          />
          <g filter="url(#anki-c3-sh-r)">
            <path :d="c3ErrPath" fill="url(#anki-c3-r)" />
            <path d="M40 26.2 V44.2" stroke="#FFFFFF" stroke-width="5.6" stroke-linecap="round" />
            <circle cx="40" cy="53.4" r="3.2" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      <!-- Mopiq Plus Required: Design 1 Option B (C3 Duotone Burst + Mopiq Mark + Plus) -->
      <div class="badge-slot plus-c3">
        <svg class="c3-svg" viewBox="0 0 80 80" fill="none">
          <defs>
            <linearGradient id="anki-c3-plus" x1="14" y1="10" x2="66" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#3B82F6" />
              <stop offset="55%" stop-color="#6366F1" />
              <stop offset="100%" stop-color="#A855F7" />
            </linearGradient>
            <filter id="anki-c3-sh-p" x="-20%" y="-20%" width="140%" height="145%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#5856D6" flood-opacity="0.32" />
            </filter>
          </defs>
          <g class="spin-slow" opacity="0.24">
            <path
              transform="translate(40 40) rotate(30) scale(1.08) translate(-40 -40)"
              :d="c3DonePath"
              fill="#6366F1"
            />
          </g>
          <g filter="url(#anki-c3-sh-p)">
            <path :d="c3DonePath" fill="url(#anki-c3-plus)" />
            <g transform="translate(20.5 26.5) scale(0.75)">
              <path :d="mopiqMarkPath" fill="#FFFFFF" />
            </g>
            <circle cx="60.5" cy="19.5" r="10.5" fill="#FFFFFF" stroke="#6366F1" stroke-width="2.4" />
            <path d="M60.5 15.2 V23.8 M56.2 19.5 H64.8" stroke="#5856D6" stroke-width="2.6" stroke-linecap="round" />
          </g>
        </svg>
      </div>
    </div>

    <h2 id="add-deck-import-title" class="ap-title">{{ titleText }}</h2>
    <p class="ap-subtitle">{{ subtitleText }}</p>

    <div class="file-chip" :title="fileName">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </svg>
      <span class="file-name">{{ fileName }}</span>
      <span v-if="fileSizeLabel" class="file-size">{{ fileSizeLabel }}</span>
    </div>

    <!-- Hard-limit Overflow Card when file exceeds 3 GB or 25,000 cards -->
    <div v-if="isTooLarge" class="hard-limit-card">
      <div class="hl-head">
        <span class="hl-metric">{{ hardLimitMetricValue }}</span>
        <span v-if="hardLimitOverBadge" class="hl-over-pill">{{ hardLimitOverBadge }}</span>
      </div>

      <div class="hl-bar-wrap">
        <div class="hl-track">
          <div class="hl-fill-overflow" :style="{ width: `${hardLimitOverflowPercent}%` }"></div>
          <div class="hl-fill-allowed" :style="{ width: `${hardLimitMaxMarkerPercent}%` }"></div>
          <div class="hl-marker" :style="{ insetInlineStart: `${hardLimitMaxMarkerPercent}%` }"></div>
        </div>
        <div class="hl-labels">
          <span>0</span>
          <span class="hl-max-label" :style="{ insetInlineStart: `${hardLimitMaxMarkerPercent}%` }">
            {{ $t('decks.ankiTooLargeMaxCap', { limit: hardLimitCapFormatted }) }}
          </span>
          <span class="hl-actual-label">{{ hardLimitActualLabel }}</span>
        </div>
      </div>

      <div class="hl-divider"></div>

      <div class="hl-tips">
        <div class="hl-tip">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <line x1="20" y1="4" x2="8.12" y2="15.88" />
            <line x1="14.47" y1="14.48" x2="20" y2="20" />
            <line x1="8.12" y1="8.12" x2="12" y2="12" />
          </svg>
          <p>
            <strong>{{ $t('decks.ankiTooLargeTipSplitBold') }}</strong>{{ hardLimitSplitTipBody }}
          </p>
        </div>
        <div class="hl-tip">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p>
            <strong>{{ $t('decks.ankiTooLargeTipMediaBold') }}</strong>{{ $t('decks.ankiTooLargeTipMediaBody') }}
          </p>
        </div>
      </div>
    </div>

    <!-- Design 1B Limit Meter Card when Free tier limit is exceeded -->
    <div v-else-if="isPlusRequired" class="meter-card">
      <div class="meter-head">
        <span class="meter-label">{{ plusMetricLabel }}</span>
        <span v-if="plusMetricValue" class="meter-value">{{ plusMetricValue }}</span>
      </div>

      <div class="bar-block">
        <div class="bar-row">
          <div class="bar-meta">
            <span class="bar-tier"><span class="dot-free" aria-hidden="true"></span>{{ $t('decks.ankiPlusFreeTier') }}</span>
            <span class="bar-cap">{{ plusFreeCapLabel }}</span>
          </div>
          <div class="track">
            <div class="fill-free" :style="{ width: `${plusFreeBarPercent}%` }"></div>
          </div>
        </div>

        <div class="bar-row">
          <div class="bar-meta">
            <span class="bar-tier"><span class="dot-plus" aria-hidden="true"></span>{{ $t('decks.ankiPlusTier') }}</span>
            <span class="bar-cap plus">{{ plusTierCapLabel }}</span>
          </div>
          <div class="track">
            <div class="fill-plus" style="width: 100%"></div>
          </div>
        </div>
      </div>

      <div class="overflow-badge">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <path d="m9 11 3 3L22 4" />
        </svg>
        <span>{{ plusFitsNote }}</span>
      </div>
    </div>

    <!-- Compact 2-Row Status Card -->
    <div v-else class="status-card">
      <!-- Row 1: Upload to cloud -->
      <div class="s-row" :class="row1Class">
        <div class="s-head">
          <span class="s-dot" aria-hidden="true">
            <svg
              v-if="row1Done"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
            <template v-else-if="row1Failed">!</template>
            <template v-else>1</template>
          </span>
          <div class="s-copy">
            <div class="s-title">{{ $t('decks.ankiRowUploadTitle') }}</div>
            <div class="s-sub" :title="row1Sub">{{ row1Sub }}</div>
          </div>
          <span class="s-val">{{ row1Val }}</span>
        </div>
        <div
          v-if="phase === 'uploading'"
          class="s-track"
          role="progressbar"
          :aria-label="$t('decks.ankiRowUploadTitle')"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="uploadPercent"
        >
          <div class="s-fill live" :style="{ width: `${Math.max(4, uploadPercent)}%` }"></div>
        </div>
      </div>

      <!-- Row 2: Unpack & import cards -->
      <div class="s-row" :class="row2Class">
        <div class="s-head">
          <span class="s-dot" aria-hidden="true">
            <svg
              v-if="row2Done"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
            <template v-else-if="row2Failed">!</template>
            <template v-else>2</template>
          </span>
          <div class="s-copy">
            <div class="s-title">{{ $t('decks.ankiRowImportTitle') }}</div>
            <div class="s-sub" :title="row2Sub">{{ row2Sub }}</div>
          </div>
          <span class="s-val">{{ row2Val }}</span>
        </div>
        <div
          v-if="isImportingStep"
          class="s-track"
          :class="{ indet: isUnpacking }"
          role="progressbar"
          :aria-label="$t('decks.ankiRowImportTitle')"
          :aria-valuemin="isUnpacking ? undefined : 0"
          :aria-valuemax="isUnpacking ? undefined : 100"
          :aria-valuenow="isUnpacking ? undefined : clampedImportProgress"
        >
          <div
            class="s-fill"
            :class="{ live: !isUnpacking }"
            :style="{ width: isUnpacking ? '34%' : `${Math.max(8, clampedImportProgress)}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Footer Slot -->
    <div v-if="isTooLarge" class="plus-actions">
      <button
        type="button"
        class="cta-btn"
        @click="$emit('retry')"
      >
        {{ $t('decks.ankiChooseAnotherFile') }}
      </button>
    </div>
    <div v-else-if="isPlusRequired" class="plus-actions">
      <button
        v-if="canUpgrade"
        type="button"
        class="cta-plus"
        @click="$emit('upgrade')"
      >
        {{ $t('decks.ankiPlusUpgradeCta') }}
      </button>
      <button
        type="button"
        :class="canUpgrade ? 'cta-secondary' : 'cta-btn'"
        @click="$emit('retry')"
      >
        {{ $t('decks.ankiPlusChooseSmaller') }}
      </button>
    </div>
    <div v-else class="footer-slot">
      <div v-if="phase === 'uploading'" class="reassure">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <span>{{ $t('decks.ankiKeepTabOpen') }}</span>
      </div>
      <button
        v-else-if="phase === 'done'"
        type="button"
        class="cta-btn"
        @click="$emit('open-deck')"
      >
        {{ $t('decks.ankiOpenDeck') }}
      </button>
      <button
        v-else-if="phase === 'error'"
        type="button"
        class="cta-btn"
        @click="$emit('retry')"
      >
        {{ $t('decks.ankiChooseAnotherFile') }}
      </button>
    </div>
  </section>
</template>

<script>
import {
  APKG_HARD_LIMIT_MAX_MARKER_PERCENT,
  ankiMaxBytes,
  ankiMaxCards,
  ankiMaxMedia,
  apkgHardLimitOverflowPercent,
  formatAnkiBytesCap,
  formatAnkiFileSize,
  formatEtaShort,
  formatUploadSizePair,
  formatUploadSpeed,
} from '../study/magicImport';

const C3_DONE_PATH = 'M74.60,40.00 L74.44,41.50 L73.99,42.97 L73.26,44.38 L72.30,45.70 L71.17,46.91 L69.94,48.02 L68.68,49.04 L67.44,49.99 L66.29,50.89 L65.27,51.78 L64.41,52.71 L63.73,53.70 L63.21,54.79 L62.84,55.99 L62.57,57.32 L62.37,58.77 L62.17,60.31 L61.92,61.92 L61.57,63.54 L61.08,65.13 L60.42,66.61 L59.57,67.95 L58.52,69.08 L57.30,69.96 L55.92,70.58 L54.42,70.92 L52.84,70.99 L51.22,70.82 L49.60,70.45 L48.02,69.94 L46.51,69.36 L45.07,68.76 L43.71,68.21 L42.43,67.78 L41.20,67.50 L40.00,67.40 L38.80,67.50 L37.57,67.78 L36.29,68.21 L34.93,68.76 L33.49,69.36 L31.98,69.94 L30.40,70.45 L28.78,70.82 L27.16,70.99 L25.58,70.92 L24.08,70.58 L22.70,69.96 L21.48,69.08 L20.43,67.95 L19.58,66.61 L18.92,65.13 L18.43,63.54 L18.08,61.92 L17.83,60.31 L17.63,58.77 L17.43,57.32 L17.16,55.99 L16.79,54.79 L16.27,53.70 L15.59,52.71 L14.73,51.78 L13.71,50.89 L12.56,49.99 L11.32,49.04 L10.06,48.02 L8.83,46.91 L7.70,45.70 L6.74,44.38 L6.01,42.97 L5.56,41.50 L5.40,40.00 L5.56,38.50 L6.01,37.03 L6.74,35.62 L7.70,34.30 L8.83,33.09 L10.06,31.98 L11.32,30.96 L12.56,30.01 L13.71,29.11 L14.73,28.22 L15.59,27.29 L16.27,26.30 L16.79,25.21 L17.16,24.01 L17.43,22.68 L17.63,21.23 L17.83,19.69 L18.08,18.08 L18.43,16.46 L18.92,14.87 L19.58,13.39 L20.43,12.05 L21.48,10.92 L22.70,10.04 L24.08,9.42 L25.58,9.08 L27.16,9.01 L28.78,9.18 L30.40,9.55 L31.98,10.06 L33.49,10.64 L34.93,11.24 L36.29,11.79 L37.57,12.22 L38.80,12.50 L40.00,12.60 L41.20,12.50 L42.43,12.22 L43.71,11.79 L45.07,11.24 L46.51,10.64 L48.02,10.06 L49.60,9.55 L51.22,9.18 L52.84,9.01 L54.42,9.08 L55.92,9.42 L57.30,10.04 L58.52,10.92 L59.57,12.05 L60.42,13.39 L61.08,14.87 L61.57,16.46 L61.92,18.08 L62.17,19.69 L62.37,21.23 L62.57,22.68 L62.84,24.01 L63.21,25.21 L63.73,26.30 L64.41,27.29 L65.27,28.22 L66.29,29.11 L67.44,30.01 L68.68,30.96 L69.94,31.98 L71.17,33.09 L72.30,34.30 L73.26,35.62 L73.99,37.03 L74.44,38.50 Z';
const C3_ERR_PATH = 'M64.40,52.90 Q64.40,64.40 52.90,64.40 L27.10,64.40 Q15.60,64.40 15.60,52.90 L15.60,27.10 Q15.60,15.60 27.10,15.60 L52.90,15.60 Q64.40,15.60 64.40,27.10 Z';
const MOPIQ_MARK_PATH = 'M51.96,21.05 C51.66,24.52 49.54,26.91 46.38,28.13 C45.80,28.35 45.22,28.55 44.63,28.75 C44.48,29.74 44.41,30.74 44.41,31.74 C44.41,33.91 43.99,36.92 41.38,37.44 C39.23,37.87 37.25,36.04 35.58,34.98 C34.15,34.07 32.64,33.27 31.08,32.59 C29.73,32.01 28.30,31.48 27.30,30.41 C27.14,30.25 27.00,30.07 26.87,29.88 C23.47,31.28 19.10,29.85 16.62,27.31 C13.65,27.83 10.40,27.73 7.48,27.05 C4.23,26.28 1.28,24.03 0.36,20.77 C-0.43,17.96 0.10,14.86 1.63,12.39 C2.79,10.53 4.51,9.04 6.57,8.27 C6.86,8.17 7.15,8.08 7.45,8.02 C7.83,5.54 9.38,3.26 11.52,1.93 C13.86,0.48 16.85,0.16 19.48,0.97 C20.19,1.19 20.86,1.48 21.50,1.84 C21.86,1.50 22.27,1.20 22.69,0.97 C24.38,0.04 26.38,-0.10 28.30,0.06 C30.01,0.20 31.73,0.58 33.22,1.43 C33.72,1.72 34.19,2.06 34.61,2.44 C39.32,0.51 45.14,4.47 47.04,8.70 C47.56,9.86 47.86,11.17 47.82,12.45 C48.16,12.65 48.49,12.88 48.80,13.14 C51.10,15.04 52.22,18.11 51.96,21.05 Z';

export default {
  name: 'AnkiImportProgress',
  props: {
    phase: { type: String, required: true }, // 'uploading' | 'unpacking' | 'importing' | 'done' | 'error' | 'plus_required' | 'too_large'
    failedStep: { type: String, default: '' }, // '' | 'upload' | 'import'
    fileName: { type: String, default: '' },
    fileSizeBytes: { type: Number, default: 0 },
    uploadLoaded: { type: Number, default: 0 },
    uploadTotal: { type: Number, default: 0 },
    uploadSpeedBps: { type: Number, default: 0 },
    uploadEtaSeconds: { type: Number, default: 0 },
    importProgress: { type: Number, default: 0 },
    insertedCards: { type: Number, default: 0 },
    deckName: { type: String, default: '' },
    errorMessage: { type: String, default: '' },
    plusLimit: { type: Object, default: null },
    hardLimit: { type: Object, default: null },
    canUpgrade: { type: Boolean, default: true },
  },
  emits: ['open-deck', 'retry', 'upgrade'],
  data() {
    return {
      c3DonePath: C3_DONE_PATH,
      c3ErrPath: C3_ERR_PATH,
      mopiqMarkPath: MOPIQ_MARK_PATH,
      haloBursting: false,
      checkDrawing: false,
      haloTimer: 0,
    };
  },
  computed: {
    isTooLarge() {
      return this.phase === 'too_large';
    },
    isPlusRequired() {
      return this.phase === 'plus_required';
    },
    isActive() {
      return this.phase === 'uploading' || this.phase === 'unpacking' || this.phase === 'importing';
    },
    isUnpacking() {
      return this.phase === 'unpacking' || (this.phase === 'importing' && this.clampedImportProgress <= 0);
    },
    isImportingStep() {
      return this.phase === 'unpacking' || this.phase === 'importing';
    },
    heroState() {
      if (this.phase === 'uploading') return 'upload';
      if (this.isImportingStep) return 'import';
      if (this.phase === 'done') return 'done';
      if (this.isPlusRequired) return 'plus';
      return 'error';
    },
    effectiveTotalBytes() {
      return this.uploadTotal > 0 ? this.uploadTotal : this.fileSizeBytes;
    },
    fileSizeLabel() {
      return this.effectiveTotalBytes > 0 ? formatAnkiFileSize(this.effectiveTotalBytes) : '';
    },
    uploadPercent() {
      if (this.effectiveTotalBytes <= 0) return 0;
      return Math.min(100, Math.max(0, Math.round((this.uploadLoaded / this.effectiveTotalBytes) * 100)));
    },
    clampedImportProgress() {
      return Math.min(100, Math.max(0, Math.round(Number(this.importProgress) || 0)));
    },
    titleText() {
      if (this.phase === 'uploading') return this.$t('decks.ankiUploadingTitle');
      if (this.isImportingStep) return this.$t('decks.ankiImportingTitle');
      if (this.phase === 'done') return this.$t('decks.ankiDoneTitle');
      if (this.isTooLarge) {
        return this.hardLimitKind === 'cards'
          ? this.$t('decks.ankiTooLargeCardsTitle', { limit: this.hardLimitCapFormatted })
          : this.$t('decks.ankiTooLargeSizeTitle', { limit: this.hardLimitCapFormatted });
      }
      if (this.isPlusRequired) return this.$t('decks.ankiPlusTitle');
      return this.$t('decks.ankiErrorTitle');
    },
    subtitleText() {
      if (this.phase === 'uploading') return this.$t('decks.ankiUploadingBody');
      if (this.isImportingStep) return this.$t('decks.ankiImportingBody');
      if (this.phase === 'done') {
        const cleanName = String(this.deckName || '').trim();
        return cleanName
          ? this.$t('decks.ankiDoneBodyNamed', { name: cleanName })
          : this.$t('decks.ankiDoneBodyGeneric');
      }
      if (this.isTooLarge) {
        return this.hardLimitKind === 'cards'
          ? this.$t('decks.ankiTooLargeCardsSubtitle', { limit: this.hardLimitCapFormatted })
          : this.$t('decks.ankiTooLargeSizeSubtitle', { limit: this.hardLimitCapFormatted });
      }
      if (this.isPlusRequired) return this.$t('decks.ankiPlusBody');
      if (this.failedStep === 'upload') return this.$t('decks.ankiErrorUploadBody');
      return this.$t('decks.ankiErrorImportBody');
    },
    hardLimitKind() {
      return this.hardLimit?.kind === 'cards' ? 'cards' : 'file_size';
    },
    hardLimitMaxMarkerPercent() {
      return APKG_HARD_LIMIT_MAX_MARKER_PERCENT;
    },
    hardLimitCapFormatted() {
      if (this.hardLimitKind === 'cards') {
        const cap = Number(this.hardLimit?.maxLimit) || ankiMaxCards(true);
        return cap.toLocaleString();
      }
      const cap = Number(this.hardLimit?.maxLimit) || ankiMaxBytes(true);
      return formatAnkiBytesCap(cap);
    },
    hardLimitActualLabel() {
      const actual = Number(this.hardLimit?.actualValue) || 0;
      if (this.hardLimitKind === 'cards') {
        return actual > 0 ? actual.toLocaleString() : `>${this.hardLimitCapFormatted}`;
      }
      const bytes = actual > 0 ? actual : this.effectiveTotalBytes;
      return bytes > 0 ? formatAnkiFileSize(bytes) : `>${this.hardLimitCapFormatted}`;
    },
    hardLimitMetricValue() {
      const actual = Number(this.hardLimit?.actualValue) || 0;
      if (this.hardLimitKind === 'cards') {
        return actual > 0
          ? this.$t('decks.ankiPlusCardsValue', { count: actual.toLocaleString() })
          : this.hardLimitCapFormatted;
      }
      const bytes = actual > 0 ? actual : this.effectiveTotalBytes;
      return bytes > 0 ? formatAnkiFileSize(bytes) : this.hardLimitCapFormatted;
    },
    hardLimitOverBadge() {
      const over = Number(this.hardLimit?.overValue) || 0;
      if (over <= 0) return '';
      const overLabel = this.hardLimitKind === 'cards'
        ? over.toLocaleString()
        : formatAnkiFileSize(over);
      return this.$t('decks.ankiTooLargeOverBadge', { over: overLabel });
    },
    hardLimitOverflowPercent() {
      const pct = Number(this.hardLimit?.overflowPercent);
      if (Number.isFinite(pct) && pct > 0) return Math.min(100, Math.max(76, pct));
      const actual = Number(this.hardLimit?.actualValue) || this.effectiveTotalBytes;
      const limit = Number(this.hardLimit?.maxLimit) || (this.hardLimitKind === 'cards' ? ankiMaxCards(true) : ankiMaxBytes(true));
      return apkgHardLimitOverflowPercent(actual, limit);
    },
    hardLimitSplitTipBody() {
      return this.hardLimitKind === 'cards'
        ? this.$t('decks.ankiTooLargeTipSplitCards', { limit: this.hardLimitCapFormatted })
        : this.$t('decks.ankiTooLargeTipSplitSize', { limit: this.hardLimitCapFormatted });
    },
    plusKind() {
      return this.plusLimit?.kind || 'file_size';
    },
    plusMetricLabel() {
      if (this.plusKind === 'cards') return this.$t('decks.ankiPlusMetricCards');
      if (this.plusKind === 'media') return this.$t('decks.ankiPlusMetricMedia');
      return this.$t('decks.ankiPlusMetricSize');
    },
    plusMetricValue() {
      const actual = this.plusLimit?.actualValue;
      if (this.plusKind === 'cards') {
        return actual > 0 ? this.$t('decks.ankiPlusCardsValue', { count: actual.toLocaleString() }) : '';
      }
      if (this.plusKind === 'media') {
        return actual > 0 ? this.$t('decks.ankiPlusMediaValue', { count: actual.toLocaleString() }) : '';
      }
      const bytes = actual > 0 ? actual : this.effectiveTotalBytes;
      return bytes > 0 ? formatAnkiFileSize(bytes) : '';
    },
    plusFreeLimitFormatted() {
      const limit = Number(this.plusLimit?.freeLimit) || 0;
      if (this.plusKind === 'cards') return this.$t('decks.ankiPlusCardsValue', { count: (limit || ankiMaxCards(false)).toLocaleString() });
      if (this.plusKind === 'media') return this.$t('decks.ankiPlusMediaValue', { count: (limit || ankiMaxMedia(false)).toLocaleString() });
      return formatAnkiBytesCap(limit || ankiMaxBytes(false));
    },
    plusTierLimitFormatted() {
      const limit = Number(this.plusLimit?.plusLimit) || 0;
      if (this.plusKind === 'cards') return this.$t('decks.ankiPlusCardsValue', { count: (limit || ankiMaxCards(true)).toLocaleString() });
      if (this.plusKind === 'media') return this.$t('decks.ankiPlusMediaValue', { count: (limit || ankiMaxMedia(true)).toLocaleString() });
      return formatAnkiBytesCap(limit || ankiMaxBytes(true));
    },
    plusFreeCapLabel() {
      return this.$t('decks.ankiPlusUpTo', { limit: this.plusFreeLimitFormatted });
    },
    plusTierCapLabel() {
      return this.$t('decks.ankiPlusUpTo', { limit: this.plusTierLimitFormatted });
    },
    plusFreeBarPercent() {
      const pct = Number(this.plusLimit?.freeBarPercent);
      return Number.isFinite(pct) && pct > 0 ? pct : 14;
    },
    plusFitsNote() {
      if (this.plusMetricValue) {
        return this.$t('decks.ankiPlusFitsNote', {
          actual: this.plusMetricValue,
          limit: this.plusTierLimitFormatted,
        });
      }
      return this.$t('decks.ankiPlusGenericNote', { limit: this.plusTierLimitFormatted });
    },
    row1Done() {
      return this.isImportingStep || this.phase === 'done' || (this.phase === 'error' && this.failedStep === 'import');
    },
    row1Failed() {
      return this.phase === 'error' && this.failedStep === 'upload';
    },
    row1Class() {
      if (this.phase === 'uploading') return 'up';
      if (this.row1Done) return 'ok';
      if (this.row1Failed) return 'err';
      return 'pending';
    },
    row1Sub() {
      if (this.phase === 'uploading') {
        if (this.effectiveTotalBytes <= 0) return this.$t('decks.ankiUploadStarting');
        const parts = [formatUploadSizePair(this.uploadLoaded, this.effectiveTotalBytes)];
        const speed = formatUploadSpeed(this.uploadSpeedBps);
        const eta = formatEtaShort(this.uploadEtaSeconds);
        if (speed) parts.push(speed);
        if (eta) parts.push(this.$t('decks.ankiUploadEtaLeft', { eta }));
        return parts.filter(Boolean).join(' · ');
      }
      if (this.row1Failed) return this.errorMessage || this.$t('decks.magicProgressFailed');
      if (this.isImportingStep) {
        return this.fileSizeLabel
          ? this.$t('decks.ankiUploadedSafe', { size: this.fileSizeLabel })
          : this.$t('decks.ankiStatusDone');
      }
      return this.fileSizeLabel
        ? this.$t('decks.ankiUploadedDone', { size: this.fileSizeLabel })
        : this.$t('decks.ankiStatusDone');
    },
    row1Val() {
      if (this.phase === 'uploading') return `${this.uploadPercent}%`;
      if (this.row1Done) return this.$t('decks.ankiStatusDone');
      if (this.row1Failed) return this.$t('decks.ankiStatusFailed');
      return '';
    },
    row2Done() {
      return this.phase === 'done';
    },
    row2Failed() {
      return this.phase === 'error' && this.failedStep === 'import';
    },
    row2Class() {
      if (this.isImportingStep) return 'imp';
      if (this.row2Done) return 'ok';
      if (this.row2Failed) return 'err';
      return 'pending';
    },
    row2Sub() {
      if (this.phase === 'uploading') return this.$t('decks.ankiImportWaiting');
      if (this.isUnpacking) return this.$t('decks.ankiImportUnpacking');
      if (this.phase === 'importing') {
        if (this.clampedImportProgress >= 85) return this.$t('decks.ankiImportFinalizing');
        if (this.insertedCards > 0) {
          return this.$t('decks.ankiImportCardsProgress', { count: this.insertedCards.toLocaleString() });
        }
        return this.$t('decks.ankiImportInProgress');
      }
      if (this.phase === 'done') {
        if (this.insertedCards > 0) {
          return this.$t('decks.ankiImportDoneCards', { count: this.insertedCards.toLocaleString() });
        }
        return this.$t('decks.ankiImportDoneGeneric');
      }
      if (this.row2Failed) return this.errorMessage || this.$t('decks.magicProgressFailed');
      return this.$t('decks.ankiImportWaiting');
    },
    row2Val() {
      if (this.phase === 'uploading') return this.$t('decks.ankiStatusNext');
      if (this.isUnpacking) return '';
      if (this.phase === 'importing') return `${this.clampedImportProgress}%`;
      if (this.row2Done) return this.$t('decks.ankiStatusDone');
      if (this.row2Failed) return this.$t('decks.ankiStatusFailed');
      return '—';
    },
  },
  watch: {
    heroState(next, prev) {
      if (prev === 'upload' && next === 'import') {
        this.haloBursting = false;
        window.clearTimeout(this.haloTimer);
        this.$nextTick(() => {
          this.haloBursting = true;
          this.haloTimer = window.setTimeout(() => {
            this.haloBursting = false;
          }, 700);
        });
      }
      if (prev !== 'done' && next === 'done') {
        this.checkDrawing = false;
        this.$nextTick(() => {
          this.checkDrawing = true;
        });
      }
    },
  },
  beforeUnmount() {
    window.clearTimeout(this.haloTimer);
  },
};
</script>

<style scoped>
.anki-progress {
  --ap-blue: var(--blue-button, #0A7AFF);
  --ap-blue-soft: color-mix(in srgb, var(--ap-blue) 12%, transparent);
  --ap-blue-ring: color-mix(in srgb, var(--ap-blue) 26%, transparent);
  --ap-indigo: var(--stat-indigo, #5856D6);
  --ap-indigo-soft: color-mix(in srgb, var(--ap-indigo) 12%, transparent);
  --ap-indigo-ring: color-mix(in srgb, var(--ap-indigo) 30%, transparent);
  --ap-green: var(--quiz-green, #16A34A);
  --ap-green-soft: var(--quiz-green-soft, #DCFCE7);
  --ap-red: var(--error, #DC2626);
  --ap-red-soft: var(--quiz-red-soft, #FEE2E2);
  --ap-sub-bg: color-mix(in srgb, var(--inset-bg) 55%, var(--card-bg));
  --ap-border: color-mix(in srgb, var(--title) 9%, transparent);
  --ap-track: var(--empty-bar, #E2E8F0);

  flex: 1 1 auto;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 6px 0 10px;
}

/* Choreographed Hero Stage (168 x 114) */
.hero-art {
  position: relative;
  width: 168px;
  height: 114px;
  flex: 0 0 114px;
  margin: 4px 0 12px;
}

.hero-cloud {
  position: absolute;
  left: 47px;
  top: 6px;
  width: 74px;
  height: 44px;
  color: var(--ap-blue);
  opacity: 0;
  transform: translateY(-20px) scale(0.76);
  transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}
.hero-art[data-hero="upload"] .hero-cloud {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.handoff-halo {
  position: absolute;
  left: 56px;
  top: 2px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid var(--ap-green);
  opacity: 0;
  transform: scale(0.55);
  pointer-events: none;
}
.handoff-halo.burst {
  animation: ap-halo-burst 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.up-dots {
  position: absolute;
  left: 66px;
  top: 36px;
  width: 36px;
  height: 32px;
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}
.hero-art[data-hero="upload"] .up-dots { opacity: 1; }
.up-dots span {
  position: absolute;
  bottom: 0;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ap-blue);
  opacity: 0;
  animation: ap-rise 1.5s ease-out infinite;
}
.up-dots span:nth-child(1) { left: 6px; }
.up-dots span:nth-child(2) { left: 16px; animation-delay: 0.45s; width: 6px; height: 6px; }
.up-dots span:nth-child(3) { left: 26px; animation-delay: 0.9s; }

.cube-slot {
  position: absolute;
  left: 57px;
  bottom: 6px;
  width: 54px;
  height: 48px;
  transition: transform 0.62s cubic-bezier(0.34, 1.28, 0.64, 1), opacity 0.35s ease;
}
.hero-art[data-hero="upload"] .cube-slot { opacity: 1; transform: translate(0, 0) scale(1); }
.hero-art[data-hero="import"] .cube-slot { opacity: 1; transform: translate(-44px, -8px) scale(0.9); }
.hero-art[data-hero="done"] .cube-slot,
.hero-art[data-hero="error"] .cube-slot,
.hero-art[data-hero="plus"] .cube-slot {
  opacity: 0;
  transform: translate(0, -16px) scale(0.7);
  pointer-events: none;
}

.cube-body {
  width: 100%;
  height: 100%;
  border-radius: 15px;
  background: var(--ap-blue-soft);
  border: 1.5px solid var(--ap-blue-ring);
  color: var(--ap-blue);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px color-mix(in srgb, var(--ap-blue) 14%, transparent);
}
.hero-art[data-hero="upload"] .cube-body { animation: ap-float-y 2.4s ease-in-out infinite; }
.hero-art[data-hero="import"] .cube-body { animation: ap-box-pump 2.1s ease-in-out 0.35s infinite; }

.fly-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s ease 0.28s;
  pointer-events: none;
}
.hero-art[data-hero="import"] .fly-layer { opacity: 1; }
.hero-art:not([data-hero="import"]) .fly-layer { transition-delay: 0s; }

.unpack-fly {
  position: absolute;
  left: 26px;
  bottom: 42px;
  width: 26px;
  height: 32px;
  border-radius: 7px;
  background: var(--card-bg);
  border: 1.5px solid var(--ap-indigo);
  box-shadow: 0 6px 14px color-mix(in srgb, var(--ap-indigo) 22%, transparent);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3.5px;
  padding: 5px;
  opacity: 0;
}
.hero-art[data-hero="import"] .unpack-fly {
  animation: ap-card-arc 2.1s cubic-bezier(0.32, 0.08, 0.24, 1) infinite;
}
.hero-art[data-hero="import"] .unpack-fly.f1 { animation-delay: 0.22s; }
.hero-art[data-hero="import"] .unpack-fly.f2 { animation-delay: 0.92s; }
.hero-art[data-hero="import"] .unpack-fly.f3 { animation-delay: 1.62s; }
.u-ln { height: 2.5px; border-radius: 99px; background: var(--ap-indigo); opacity: 0.6; }
.u-ln.s { width: 62%; opacity: 0.4; }

.deck-slot {
  position: absolute;
  right: 12px;
  bottom: 14px;
  width: 56px;
  height: 66px;
  opacity: 0;
  transform: translateX(22px) scale(0.76);
  transition: opacity 0.42s ease 0.14s, transform 0.62s cubic-bezier(0.34, 1.32, 0.64, 1) 0.12s;
  pointer-events: none;
}
.hero-art[data-hero="import"] .deck-slot { opacity: 1; transform: translateX(0) scale(1); }
.hero-art:not([data-hero="import"]) .deck-slot { transition-delay: 0s; }

.u-card {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: var(--card-bg);
  border: 1.5px solid var(--ap-indigo-ring);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08);
  transition: transform 0.6s cubic-bezier(0.34, 1.35, 0.64, 1) 0.22s;
}
.u-card.c1 { background: var(--ap-indigo-soft); transform: rotate(0deg); }
.u-card.c2 { transform: rotate(0deg); }
.hero-art[data-hero="import"] .u-card.c1 { transform: rotate(-10deg) translate(-6px, 3px); }
.hero-art[data-hero="import"] .u-card.c2 { transform: rotate(7deg) translate(5px, 1px); }
.u-card.c3 {
  border-color: var(--ap-indigo);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5.5px;
  padding: 11px 9px;
}
.hero-art[data-hero="import"] .u-card.c3 { animation: ap-deck-catch 0.7s ease-in-out 0.55s infinite; }
.u-card.c3 .u-ln { height: 3px; }

/* C3 Duotone Layered Burst */
.badge-slot {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(0.72);
  transition: opacity 0.35s ease, transform 0.52s cubic-bezier(0.34, 1.38, 0.64, 1);
  pointer-events: none;
}
.hero-art[data-hero="done"] .done-c3,
.hero-art[data-hero="error"] .err-c3,
.hero-art[data-hero="plus"] .plus-c3 {
  opacity: 1;
  transform: scale(1);
  transition-delay: 0.08s;
}
.c3-svg {
  width: 88px;
  height: 88px;
  display: block;
  overflow: visible;
}
.spin-slow {
  transform-origin: 40px 40px;
  animation: ap-gentle-spin 18s linear infinite;
}
.c3-check.draw-now {
  stroke-dasharray: 42;
  stroke-dashoffset: 0;
  animation: ap-draw-check 0.52s cubic-bezier(0.22, 1, 0.36, 1) 0.12s backwards;
}

/* Fixed Copy Block */
.ap-title {
  margin: 0 0 6px;
  min-height: 28px;
  line-height: 1.3;
  font-size: 1.3125rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--title);
}
.ap-subtitle {
  margin: 0 0 16px;
  min-height: 42px;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--text);
  max-width: 344px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* File chip */
.file-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  height: 36px;
  flex: 0 0 36px;
  padding: 0 14px;
  border-radius: 12px;
  background: var(--inset-bg);
  color: var(--text);
  font-size: 0.8rem;
  font-weight: 550;
  margin-bottom: 16px;
}
.file-chip svg {
  width: 16px;
  height: 16px;
  color: var(--ap-blue);
  flex: 0 0 auto;
}
.file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.file-size {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
  flex: 0 0 auto;
}

/* Loading 3: Fixed-Height 2-Row Status Card */
.status-card {
  width: 100%;
  height: 134px;
  flex: 0 0 134px;
  border-radius: 18px;
  background: var(--ap-sub-bg);
  border: 1px solid var(--ap-border);
  overflow: hidden;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.s-row {
  flex: 1 1 0;
  padding: 0 15px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 7px;
  transition: opacity 0.25s ease, background 0.25s ease;
}
.s-row + .s-row {
  border-top: 1px solid var(--ap-border);
}
.s-row.pending { opacity: 0.56; }
.s-row.err { background: color-mix(in srgb, var(--ap-red-soft) 50%, transparent); }

.s-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.s-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  background: var(--ap-track);
  color: var(--text-secondary);
  transition: background 0.25s ease, color 0.25s ease;
}
.s-row.up .s-dot { background: var(--ap-blue); color: var(--button-text, #FFFFFF); }
.s-row.imp .s-dot { background: var(--ap-indigo); color: #FFFFFF; }
.s-row.ok .s-dot { background: var(--ap-green); color: #FFFFFF; }
.s-row.err .s-dot { background: var(--ap-red); color: #FFFFFF; }

.s-copy { flex: 1 1 auto; min-width: 0; }
.s-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--title);
  line-height: 1.25;
}
.s-sub {
  font-size: 0.72rem;
  color: var(--text-secondary);
  margin-top: 1px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.s-row.ok .s-sub { color: var(--ap-green); font-weight: 550; }
.s-row.err .s-sub { color: var(--ap-red); font-weight: 550; }

.s-val {
  flex: 0 0 auto;
  font-size: 0.82rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}
.s-row.up .s-val { color: var(--ap-blue); }
.s-row.imp .s-val { color: var(--ap-indigo); }
.s-row.ok .s-val { color: var(--ap-green); font-size: 0.75rem; }
.s-row.err .s-val { color: var(--ap-red); font-size: 0.75rem; }

.s-track {
  height: 6px;
  border-radius: 999px;
  background: var(--ap-track);
  overflow: hidden;
}
.s-fill {
  position: relative;
  height: 100%;
  width: 0%;
  border-radius: inherit;
  background: var(--ap-blue);
  transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1), background 0.3s ease;
  overflow: hidden;
}
.s-row.imp .s-fill { background: var(--ap-indigo); }
.s-fill.live::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.48) 50%, transparent 100%);
  transform: translateX(-100%);
  animation: ap-shine 1.35s ease-in-out infinite;
}
.s-track.indet .s-fill {
  width: 34% !important;
  animation: ap-indet 1.4s ease-in-out -0.55s infinite;
}

/* Generous Fixed Footer Slot: 26px above button, breathing room below */
.footer-slot {
  width: 100%;
  height: 76px;
  flex: 0 0 76px;
  padding-top: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reassure {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

.cta-btn {
  width: 100%;
  height: 48px;
  border: 0;
  border-radius: 999px;
  background: var(--ap-blue);
  color: var(--button-text, #FFFFFF);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--ap-blue) 28%, transparent);
  transition: filter 0.15s ease;
}
.cta-btn:hover { filter: brightness(1.04); }

/* Hard-limit (> 3 GB / > 25,000 cards) overflow card */
.hard-limit-card {
  width: 100%;
  border-radius: 18px;
  background: var(--ap-sub-bg);
  border: 1px solid var(--ap-border);
  padding: 15px 16px;
  text-align: start;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.hl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.hl-metric {
  font-size: 1.2rem;
  font-weight: 750;
  color: var(--title);
  font-variant-numeric: tabular-nums;
}
.hl-over-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ap-red-soft);
  color: var(--ap-red);
  font-size: 0.74rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hl-bar-wrap {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.hl-track {
  position: relative;
  height: 12px;
  border-radius: 999px;
  background: var(--ap-track);
  overflow: visible;
}
.hl-fill-overflow {
  position: absolute;
  inset-inline-start: 0;
  top: 0;
  bottom: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #f87171 0%, #ef4444 55%, #dc2626 100%);
}
:global(html[dir='rtl']) .hl-fill-overflow {
  background: linear-gradient(270deg, #f87171 0%, #ef4444 55%, #dc2626 100%);
}
.hl-fill-allowed {
  position: absolute;
  inset-inline-start: 0;
  top: 0;
  bottom: 0;
  border-start-start-radius: 999px;
  border-end-start-radius: 999px;
  border-start-end-radius: 0;
  border-end-end-radius: 0;
  background: #94a3b8;
}
.hl-marker {
  position: absolute;
  top: -3px;
  width: 4px;
  height: 18px;
  transform: translateX(-50%);
  border-radius: 2px;
  background: var(--card-bg);
  border: 1.4px solid var(--title);
  box-sizing: border-box;
}
:global(html[dir='rtl']) .hl-marker {
  transform: translateX(50%);
}
.hl-labels {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.72rem;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  min-height: 16px;
}
.hl-max-label {
  position: absolute;
  transform: translateX(-50%);
  white-space: nowrap;
}
:global(html[dir='rtl']) .hl-max-label {
  transform: translateX(50%);
}
.hl-actual-label {
  color: var(--ap-red);
}
.hl-divider {
  height: 1px;
  background: var(--ap-border);
}
.hl-tips {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.hl-tip {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--text-secondary);
}
.hl-tip svg {
  width: 16px;
  height: 16px;
  color: var(--ap-red);
  flex: 0 0 auto;
  margin-top: 2px;
}
.hl-tip p {
  margin: 0;
}
.hl-tip strong {
  color: var(--title);
  font-weight: 650;
}

/* Design 1B: Limit Meter Card & Mopiq Plus Actions */
.meter-card {
  width: 100%;
  border-radius: 18px;
  background: var(--ap-sub-bg);
  border: 1px solid var(--ap-border);
  padding: 15px 16px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.meter-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.meter-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.meter-value {
  font-size: 0.88rem;
  font-weight: 750;
  color: var(--title);
  font-variant-numeric: tabular-nums;
}
.bar-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.bar-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.bar-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 600;
}
.bar-tier {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text);
}
.dot-free {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--text-secondary);
}
.dot-plus {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ap-indigo);
}
.bar-cap {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.bar-cap.plus {
  color: var(--ap-indigo);
  font-weight: 700;
}
.track {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--ap-track);
  overflow: hidden;
}
.fill-free {
  height: 100%;
  border-radius: inherit;
  background: #94a3b8;
}
.fill-plus {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(125deg, #0a7aff 0%, #5856d6 55%, #9333ea 100%);
}
.overflow-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--ap-indigo) 11%, transparent);
  color: var(--ap-indigo);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.4;
}
.overflow-badge svg {
  width: 15px;
  height: 15px;
  flex: 0 0 auto;
}
.plus-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}
.cta-plus {
  width: 100%;
  height: 48px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(125deg, #0a7aff 0%, #5856d6 55%, #9333ea 100%);
  color: #ffffff;
  font: inherit;
  font-size: 0.94rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 22px -6px rgba(88, 86, 214, 0.55);
  transition: filter 0.15s ease;
}
.cta-plus:hover { filter: brightness(1.05); }
.cta-secondary {
  width: 100%;
  height: 38px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 650;
  cursor: pointer;
}
.cta-secondary:hover { color: var(--title); }

:global(html[data-theme="dark"]) .bar-cap.plus { color: #a5b4fc; }
:global(html[data-theme="dark"]) .overflow-badge {
  background: rgba(129, 140, 248, 0.18);
  color: #c7d2fe;
}

@keyframes ap-float-y { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes ap-rise { 0% { transform: translateY(0) scale(0.7); opacity: 0; } 25% { opacity: 0.95; } 100% { transform: translateY(-27px) scale(1); opacity: 0; } }
@keyframes ap-halo-burst { 0% { opacity: 0.7; transform: scale(0.55); } 100% { opacity: 0; transform: scale(1.65); } }
@keyframes ap-box-pump { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.95) translateY(1.5px); } }
@keyframes ap-card-arc {
  0% { transform: translate(0, 6px) scale(0.62) rotate(-14deg); opacity: 0; }
  18% { opacity: 1; }
  52% { transform: translate(42px, -26px) scale(1) rotate(2deg); opacity: 1; }
  88% { transform: translate(82px, -2px) scale(0.92) rotate(8deg); opacity: 0.95; }
  100% { transform: translate(86px, 3px) scale(0.85) rotate(8deg); opacity: 0; }
}
@keyframes ap-deck-catch { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
@keyframes ap-shine { to { transform: translateX(120%); } }
@keyframes ap-indet { 0% { transform: translateX(-110%); } 100% { transform: translateX(340%); } }
@keyframes ap-gentle-spin { to { transform: rotate(360deg); } }
@keyframes ap-draw-check { from { stroke-dashoffset: 42; } to { stroke-dashoffset: 0; } }

@media (prefers-reduced-motion: reduce) {
  .up-dots span,
  .cube-body,
  .unpack-fly,
  .u-card.c3,
  .spin-slow,
  .s-fill.live::after,
  .s-track.indet .s-fill,
  .handoff-halo.burst,
  .c3-check.draw-now {
    animation: none !important;
  }
  .hero-cloud,
  .cube-slot,
  .deck-slot,
  .u-card,
  .badge-slot,
  .s-fill {
    transition: none !important;
  }
  .s-track.indet .s-fill {
    width: 100% !important;
    opacity: 0.5;
  }
}
</style>
