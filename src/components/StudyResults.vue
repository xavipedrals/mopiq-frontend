<template>
  <section class="results-screen" data-testid="study-results" aria-labelledby="study-results-title">
    <div class="results-topbar">
      <button
        type="button"
        class="study-close glass-action glass-action--icon"
        :disabled="leaving"
        :aria-label="leaving ? $t('study.savingSession') : $t('study.closeStudy')"
        @click="$emit('done')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <div v-if="deckTitle" class="deck-crumb">
        <span class="deck-dot" aria-hidden="true"></span>
        <span>{{ deckTitle }}</span>
      </div>
      <div class="topbar-spacer" aria-hidden="true"></div>
    </div>

    <div class="results-content">
      <header class="results-header">
        <div class="header-left">
          <span class="status-pill">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ $t('studyResults.badge') }}
          </span>
          <h1 id="study-results-title" ref="heading" tabindex="-1">{{ $t('studyResults.title') }}</h1>
        </div>
        <div v-if="showKeyboardHints" class="kbd-hint" aria-hidden="true">
          <span class="kbd">Enter</span> {{ $t('studyResults.keyFinish') }}
          <span>·</span>
          <span class="kbd">Esc</span> {{ $t('study.backToDeck') }}
        </div>
      </header>

      <div class="bento-row-1">
        <section class="grade-card" :aria-label="$t('checkpoint.gradePct')">
          <div>
            <div class="grade-top">
              <div>
                <div class="grade-row">
                  <div class="grade-big">{{ grade }}<span>%</span></div>
                  <span v-if="answers.length > 0" class="recall-badge" :class="recallTier.tone">
                    {{ $t(recallTier.key) }}
                  </span>
                </div>
                <p class="grade-caption">{{ $t('studyResults.gradeCaption', { count: answers.length }) }}</p>
              </div>
              <button
                type="button"
                class="help-btn"
                :aria-label="$t('checkpoint.gradeHelp')"
                :aria-expanded="showHelp"
                @click="showHelp = !showHelp"
              >
                ?
              </button>
            </div>

            <p v-if="showHelp" class="help-inline">{{ $t('checkpoint.gradeCopy') }}</p>
          </div>

          <div>
            <div class="seg-bar" aria-hidden="true">
              <template v-if="activeSegments.length">
                <span
                  v-for="seg in activeSegments"
                  :key="seg.ease"
                  class="seg-piece"
                  :style="{ flexGrow: seg.count, background: seg.color }"
                ></span>
              </template>
              <span v-else class="seg-empty"></span>
            </div>

            <dl class="legend-grid">
              <div v-for="item in countItems" :key="item.ease" class="leg-item">
                <dt>
                  <span class="leg-dot" :style="{ background: item.color }" aria-hidden="true"></span>
                  <span>{{ item.label }}</span>
                </dt>
                <dd>{{ item.count }}</dd>
              </div>
            </dl>
          </div>
        </section>

        <div class="metrics-col">
          <div class="stat-tile">
            <div class="tile-top">
              <div class="tile-icon tile-icon--time" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
                  <circle cx="12" cy="13" r="8"/>
                  <path d="M12 9v4l2.5 1.5M9.5 2h5"/>
                </svg>
              </div>
              <span v-if="paceLabel" class="pace-chip">{{ paceLabel }}</span>
            </div>
            <div>
              <div class="tile-val">{{ timeLabel }}</div>
              <div class="tile-sub">{{ $t('checkpoint.timeStudied') }}</div>
            </div>
          </div>

          <div class="stat-tile">
            <div class="tile-top">
              <div class="tile-icon tile-icon--cards" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="7" width="14" height="14" rx="3"/>
                  <path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/>
                </svg>
              </div>
            </div>
            <div>
              <div class="tile-val">{{ uniqueStudied }}</div>
              <div class="tile-sub">{{ $t('checkpoint.uniqueStudied') }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="bento-row-2" :class="{ 'single-col': !displayedStreakCount }">
        <div v-if="displayedStreakCount" class="streak-card" data-testid="study-results-streak">
          <div class="streak-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2c.7 3.2-1.5 5-1.5 7.5 0 1.4 1 2.5 2.2 2.5 1.5 0 2.5-1.4 2.3-3.5 2.6 1.8 4 4.4 4 7.2A7 7 0 0 1 5 15.7C5 11 8.2 7.5 12 2z"/>
            </svg>
          </div>
          <div>
            <div class="info-title">{{ streakTitle }}</div>
            <div v-if="nextMilestone" class="info-sub">{{ $t('streak.milestone', { count: nextMilestone }) }}</div>
          </div>
        </div>

        <div class="next-card">
          <div class="next-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
              <rect x="3" y="4" width="18" height="18" rx="3"/>
              <path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
          </div>
          <div>
            <div class="info-title">{{ $t('studyResults.nextTitle') }}</div>
            <div class="info-sub">
              {{ canStudyMore ? $t('studyResults.nextBody') : $t('studyResults.nextBodyDone') }}
            </div>
          </div>
        </div>
      </div>

      <div class="results-actions">
        <button
          type="button"
          class="mopiq-btn results-primary"
          :disabled="leaving"
          @click="$emit('done')"
        >
          {{ leaving ? $t('study.saving') : $t('studyResults.done') }}
        </button>
        <button
          v-if="canStudyMore"
          type="button"
          class="results-ghost"
          :disabled="leaving"
          @click="$emit('study-more')"
        >
          {{ $t('studyResults.studyMore') }}
        </button>
      </div>
    </div>
  </section>
</template>

<script>
import {
  GRADE_COLORS,
  formatStudyDuration,
  gradeCounts,
  sessionGrade,
} from '../study/sessionProgress';

const STREAK_MILESTONES = [3, 7, 14, 30, 100];

export default {
  name: 'StudyResults',
  props: {
    answers: { type: Array, default: () => [] },
    uniqueStudied: { type: Number, default: 0 },
    elapsedSeconds: { type: Number, default: 0 },
    deckTitle: { type: String, default: '' },
    currentStreak: { type: Number, default: 0 },
    streakMilestone: { type: Number, default: null },
    canStudyMore: { type: Boolean, default: true },
    showKeyboardHints: { type: Boolean, default: false },
    leaving: { type: Boolean, default: false },
  },
  emits: ['done', 'study-more'],
  data() {
    return {
      showHelp: false,
    };
  },
  computed: {
    grade() {
      return sessionGrade(this.answers);
    },
    counts() {
      return gradeCounts(this.answers);
    },
    countItems() {
      return [
        { ease: 'AGAIN', label: this.$t('study.again'), color: GRADE_COLORS.AGAIN, count: this.counts.AGAIN },
        { ease: 'HARD', label: this.$t('study.hard'), color: GRADE_COLORS.HARD, count: this.counts.HARD },
        { ease: 'GOOD', label: this.$t('study.good'), color: GRADE_COLORS.GOOD, count: this.counts.GOOD },
        { ease: 'EASY', label: this.$t('study.easy'), color: GRADE_COLORS.EASY, count: this.counts.EASY },
      ];
    },
    activeSegments() {
      return this.countItems.filter((item) => item.count > 0);
    },
    recallTier() {
      if (this.grade >= 80) return { key: 'studyResults.recallGreat', tone: 'tone-green' };
      if (this.grade >= 60) return { key: 'studyResults.recallStrong', tone: 'tone-green' };
      if (this.grade >= 40) return { key: 'studyResults.recallBuilding', tone: 'tone-amber' };
      return { key: 'studyResults.recallTough', tone: 'tone-red' };
    },
    timeLabel() {
      return formatStudyDuration(this.elapsedSeconds);
    },
    paceLabel() {
      if (this.uniqueStudied <= 0 || this.elapsedSeconds <= 0) return '';
      const perCard = Math.max(1, Math.round(this.elapsedSeconds / this.uniqueStudied));
      return this.$t('studyResults.paceAvg', { pace: formatStudyDuration(perCard) });
    },
    displayedStreakCount() {
      if (this.streakMilestone) return this.streakMilestone;
      return this.currentStreak > 0 ? this.currentStreak : null;
    },
    isMilestoneStreak() {
      if (!this.displayedStreakCount) return false;
      return Boolean(this.streakMilestone) || STREAK_MILESTONES.includes(this.displayedStreakCount);
    },
    streakTitle() {
      if (!this.displayedStreakCount) return '';
      if (this.isMilestoneStreak) {
        return this.$t('studyResults.streakReached', { count: this.displayedStreakCount });
      }
      return this.$t('streak.count', { count: this.displayedStreakCount });
    },
    nextMilestone() {
      if (!this.displayedStreakCount) return null;
      return STREAK_MILESTONES.find((milestone) => milestone > this.displayedStreakCount) || null;
    },
  },
  mounted() {
    this.$refs.heading?.focus?.();
  },
};
</script>

<style scoped>
.results-screen {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding-bottom: 24px;
}

.results-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.topbar-spacer {
  width: 44px;
  flex-shrink: 0;
}

.deck-crumb {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--card-bg);
  border: 1px solid var(--quiz-hairline);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--title);
  max-width: min(360px, 65vw);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.deck-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--blue-button);
  flex-shrink: 0;
}

.results-content {
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.results-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.header-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: #dcfce7;
  color: #16a34a;
  font-size: 0.78rem;
  font-weight: 700;
}

.results-header h1 {
  margin: 0;
  font-size: clamp(1.75rem, 3.2vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--title);
  line-height: 1.06;
  outline: none;
}

.kbd-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--text-secondary);
  padding-bottom: 4px;
}

.kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--card-bg);
  border: 1px solid var(--quiz-hairline);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text);
}

.bento-row-1 {
  display: grid;
  grid-template-columns: 1.52fr 1fr;
  gap: 14px;
  align-items: stretch;
}

.grade-card {
  background: var(--card-bg);
  border: 1px solid var(--quiz-hairline);
  border-radius: 22px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.grade-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.grade-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.grade-big {
  font-family: ui-rounded, "SF Pro Rounded", Inter, -apple-system, sans-serif;
  font-size: 3.15rem;
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.035em;
  color: var(--blue-button);
  font-variant-numeric: tabular-nums;
}

.grade-big span {
  font-size: 1.6rem;
}

.recall-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.recall-badge.tone-green { background: #dcfce7; color: #16a34a; }
.recall-badge.tone-amber { background: #fef3c7; color: #a16207; }
.recall-badge.tone-red { background: #fee2e2; color: #b91c1c; }

.grade-caption {
  margin: 6px 0 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.help-btn {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 50%;
  background: var(--inset-bg) !important;
  color: var(--text-secondary) !important;
  font-size: 0.82rem !important;
  font-weight: 700 !important;
  padding: 0 !important;
  cursor: pointer;
  flex-shrink: 0;
}

.help-btn:hover {
  color: var(--title) !important;
}

.help-inline {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--page-bg);
  border: 1px solid var(--quiz-hairline);
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--text);
}

.seg-bar {
  display: flex;
  gap: 5px;
  height: 18px;
  margin-bottom: 14px;
}

.seg-piece {
  min-width: 8px;
  height: 100%;
  border-radius: 6px;
}

.seg-empty {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  background: var(--empty-bar);
}

.legend-grid {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.leg-item {
  margin: 0;
  padding: 10px 11px;
  border-radius: 13px;
  background: var(--page-bg);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.leg-item dt {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.leg-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.leg-item dd {
  margin: 0;
  font-family: ui-rounded, "SF Pro Rounded", Inter, -apple-system, sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.08;
  color: var(--title);
  font-variant-numeric: tabular-nums;
}

.metrics-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.stat-tile {
  flex: 1;
  background: var(--card-bg);
  border: 1px solid var(--quiz-hairline);
  border-radius: 22px;
  padding: 14px 18px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

.tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tile-icon {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tile-icon--time {
  background: #e0f2fe;
  color: var(--blue-button);
}

.tile-icon--cards {
  background: #ecfccb;
  color: #4d7c0f;
}

.pace-chip {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-secondary);
  background: var(--page-bg);
  padding: 3px 9px;
  border-radius: 999px;
}

.tile-val {
  font-family: ui-rounded, "SF Pro Rounded", Inter, -apple-system, sans-serif;
  font-size: 1.65rem;
  font-weight: 800;
  line-height: 1.05;
  color: var(--title);
  font-variant-numeric: tabular-nums;
}

.tile-sub {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin-top: 3px;
}

.bento-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.bento-row-2.single-col {
  grid-template-columns: 1fr;
}

.streak-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-radius: 18px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.streak-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fef3c7;
  color: #92400e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.next-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-radius: 18px;
  background: var(--card-bg);
  border: 1px solid var(--quiz-hairline);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.next-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #e0f2fe;
  color: var(--blue-button);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--title);
  line-height: 1.25;
}

.info-sub {
  font-size: 0.82rem;
  color: var(--text);
  margin-top: 2px;
}

.results-actions {
  width: 100%;
  max-width: 340px;
  margin: 8px auto 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.results-primary {
  width: 100%;
  height: 50px;
  font-size: 1rem !important;
  box-shadow: 0 6px 18px color-mix(in srgb, var(--blue-button) 28%, transparent);
}

.results-ghost {
  width: 100%;
  height: 42px;
  border: none !important;
  border-radius: 999px !important;
  background: transparent !important;
  color: var(--text) !important;
  font-size: 0.95rem !important;
  font-weight: 600 !important;
  cursor: pointer;
}

.results-ghost:hover:not(:disabled) {
  color: var(--title) !important;
  background: var(--inset-bg) !important;
}

.results-ghost:disabled {
  opacity: 0.55;
  cursor: default;
}

@media (max-width: 680px) {
  .bento-row-1 {
    grid-template-columns: 1fr;
  }

  .metrics-col {
    flex-direction: row;
  }

  .bento-row-2 {
    grid-template-columns: 1fr;
  }

  .kbd-hint {
    display: none;
  }

  .results-actions {
    max-width: 100%;
  }

  .legend-grid {
    gap: 7px;
  }

  .leg-item {
    padding: 8px 8px;
  }
}

html[data-theme="dark"] .deck-crumb,
html[data-theme="dark"] .grade-card,
html[data-theme="dark"] .stat-tile,
html[data-theme="dark"] .next-card,
html[data-theme="dark"] .kbd,
html[data-theme="dark"] .help-inline {
  border-color: #334155;
}

html[data-theme="dark"] .grade-card,
html[data-theme="dark"] .stat-tile,
html[data-theme="dark"] .next-card {
  background: #29364b;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

html[data-theme="dark"] .status-pill,
html[data-theme="dark"] .recall-badge.tone-green {
  background: rgba(34, 197, 94, 0.18);
  color: #4ade80;
}

html[data-theme="dark"] .recall-badge.tone-amber {
  background: rgba(113, 63, 18, 0.55);
  color: #fde68a;
}

html[data-theme="dark"] .recall-badge.tone-red {
  background: rgba(127, 29, 29, 0.55);
  color: #fecaca;
}

html[data-theme="dark"] .tile-icon--time,
html[data-theme="dark"] .next-icon {
  background: #0c4a6e;
}

html[data-theme="dark"] .tile-icon--cards {
  background: rgba(54, 83, 20, 0.65);
  color: #d9f99d;
}

html[data-theme="dark"] .streak-card {
  background: rgba(69, 26, 3, 0.55);
  border-color: rgba(251, 191, 36, 0.25);
}

html[data-theme="dark"] .streak-icon {
  background: #451a03;
  color: #fde68a;
}
</style>
