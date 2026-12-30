<template>
  <div class="shell study-shell" :class="{ 'custom-results-shell': customMode && done }">
    <div class="container-xl">
      <div v-if="showTopBar" class="top">
        <button
          type="button"
          class="study-close glass-action glass-action--icon"
          :disabled="leaving"
          :aria-label="leaving ? $t('study.savingSession') : $t('study.closeStudy')"
          @click="requestLeave"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
        <div class="top-track">
          <div v-if="showCheckpoints" class="last10" :aria-label="$t('study.last10')">
            <div
              v-for="(answer, index) in last10"
              :key="index"
              class="slot"
              :class="[answer && answer.toLowerCase(), { current: index === currentSlot }]"
            >
            </div>
          </div>
          <div v-else class="mix-bar" aria-hidden="true">
            <div class="mix-seg mix-again" :style="{ width: mixPercents.again }"></div>
            <div class="mix-seg mix-hard" :style="{ width: mixPercents.hard }"></div>
            <div class="mix-seg mix-good" :style="{ width: mixPercents.good }"></div>
            <div class="mix-seg mix-easy" :style="{ width: mixPercents.easy }"></div>
          </div>
        </div>
        <StudyMenu
          :deck-id="deck?.id"
          :card-id="current?.id"
          :show-timer="showTimer"
          :show-keycaps="showKeycaps"
          :can-toggle-keyboard="keyboardAvailable"
          :appearance="appearancePreference"
          :toast-position="toastPosition"
          :can-report="canReport"
          :disabled="leaving || loading || !current"
          @flags-change="cardFlagState = $event"
          @toggle-timer="toggleTimer"
          @toggle-keycaps="toggleKeycaps"
          @set-appearance="setAppearance"
          @set-toast="setToastPosition"
          @edit="openEdit"
          @move-card="openFolderPicker"
          @move-to-deck="openDeckPicker"
          @report="openReport"
          @delete="openDelete"
          @open-change="menuOpen = $event"
        />
        <div v-if="showTimer" class="timer-pill" aria-live="polite">{{ timerLabel }}</div>
      </div>

      <StudyStreakReviewBanner
        v-if="streakCelebration"
        :key="streakCelebration.reviewedAt"
        :count="streakCelebration.count"
        :is-restart="streakCelebration.isRestart"
        @dismiss="streakCelebration = null"
      />

      <div v-if="saveError && !loading && !loadError" class="save-banner" role="alert">
        <span>{{ saveError }}</span>
        <button type="button" class="text-btn" @click="retrySaves">{{ $t('study.retrySave') }}</button>
      </div>
      <div v-if="studyMoreError && !loading && !loadError" class="save-banner" role="alert">
        <span>{{ studyMoreError }}</span>
        <button type="button" class="text-btn" @click="openStudyMore">{{ $t('studyResults.studyMore') }}</button>
      </div>

      <RobotLoader v-if="loading" :title="$t('study.preparing')" />
      <p v-else-if="loadError" class="error">{{ loadError }}</p>
      <CustomStudyResults
        v-else-if="done && customMode"
        :results="customResults"
        :deck="deck"
        :elapsed-seconds="elapsedSeconds"
        :skipped="skippedCustomCards"
        :retrying="retryingCustom"
        :leaving="leaving"
        :error="customRetryError"
        :flush-reviews="flushCustomReviews"
        @retry="retryCustomCards"
        @done="leave"
        @edit="onCustomResultEdited"
        @remove="customResults = customResults.filter(result => result.id !== $event)"
      />
      <div v-else-if="showEmptyDone" class="done">
        <h1>{{ $t('study.doneTitle') }}</h1>
        <p>{{ $t('study.doneBody') }}</p>
        <button type="button" class="mopiq-btn" :disabled="leaving" @click="requestLeave">{{ leaving ? $t('study.saving') : $t('study.backToDeck') }}</button>
      </div>
      <StudyResults
        v-else-if="done"
        :answers="sessionAnswers"
        :unique-studied="studiedUnique"
        :elapsed-seconds="elapsedSeconds"
        :deck-title="deck?.name || ''"
        :current-streak="currentStreak"
        :streak-milestone="streakMilestone"
        :can-study-more="Boolean(deck?.canStudy)"
        :show-keyboard-hints="keyboardAvailable"
        :leaving="leaving"
        @done="requestLeave"
        @study-more="openStudyMore"
      />
      <div v-else-if="current" class="board">
        <div class="card-stage" :class="{ 'is-new-card': isCurrentCardNew, 'has-new-card-banner': showNewCardBanner }">
          <StudyAnswerToast
            v-if="feedbackEase && toastPosition !== 'hide'"
            :ease="feedbackEase"
            :position="toastPosition"
          />
          <iframe
            ref="cardFrame"
            class="card-frame"
            sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            referrerpolicy="no-referrer"
            :srcdoc="shownHtml"
            @load="onQuestionLoaded"
            :style="{ colorScheme: studyScheme }"
            title="Flashcard"
          ></iframe>
          <Transition name="new-card-toast" mode="out-in">
            <div
              v-if="showNewCardBanner"
              :key="current.id"
              class="new-card-banner-slot"
              role="status"
              data-testid="study-new-card-banner"
            >
              <div class="new-card-banner">
                <svg class="new-card-seedling" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 20v-9m0 0c0-4.2 3-7 7-7 0 4.2-2.8 7-7 7Zm0 3c0-3.8-2.6-6.2-6.5-6.2 0 3.8 2.5 6.2 6.5 6.2Z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span class="new-card-text">{{ $t('study.newCardBanner') }}</span>
                <span class="new-card-badge">{{ $t('study.newCardBadge') }}</span>
              </div>
            </div>
          </Transition>
          <form v-if="writing" class="write-box" @submit.prevent="submitWrittenAnswer">
            <textarea
              ref="writeInput"
              v-model="draftAnswer"
              rows="1"
              :aria-label="$t('study.typeAnswer')"
              :placeholder="$t('study.writePlaceholder')"
              enterkeyhint="send"
              @keydown.enter.exact="onWriteEnter"
              @keydown.esc.exact="onWriteEscape"
            ></textarea>
            <button type="submit" class="write-send" :disabled="!draftAnswer.trim()" :aria-label="$t('askAi.send')">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </form>
          <div v-else-if="showAnswer && typedAnswer" class="typed-overlay">{{ $t('study.youWrote', { answer: typedAnswer }) }}</div>
        </div>
        <div class="controls">
          <template v-if="!showAnswer">
            <div class="front-row">
              <button
                type="button"
                class="tool-btn prev-btn"
                :disabled="!canGoPrevious"
                @click="goPrevious"
              >
                <span v-if="showsKeycaps && undoKeycap" class="keycap" aria-hidden="true">{{ undoKeycap }}</span>
                <svg class="tool-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 15 4 10l5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M20 20v-6a4 4 0 0 0-4-4H4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
                {{ $t('study.previous') }}
              </button>
              <button type="button" class="show-answer" @click="reveal">
                <span v-if="showsKeycaps && showAnswerKeycap" class="keycap">{{ showAnswerKeycap }}</span>
                <svg class="eye" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                  <circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.8"/>
                </svg>
                {{ $t('study.showAnswer') }}
              </button>
              <button ref="writeButton" type="button" class="tool-btn write-btn" :aria-keyshortcuts="typeKeycap || undefined"
                :aria-pressed="typeAnswerMode" @click="toggleWriting">
                <span v-if="showsKeycaps && typeKeycap" class="keycap" aria-hidden="true">{{ typeKeycap }}</span>
                <TablerIcon name="keyboard" />
                {{ $t('study.writeAnswer') }}
              </button>
            </div>
          </template>
          <template v-else>
            <div class="grades">
              <div v-for="grade in gradeButtons" :key="grade.ease" class="grade-col">
                <div class="interval">{{ formatInterval(estimates[grade.ease]) }}</div>
                <button
                  type="button"
                  class="grade"
                  :class="grade.className"
                  @click="answer(grade.ease)"
                >
                  <span v-if="showsKeycaps && grade.keycap" class="keycap">{{ grade.keycap }}</span>
                  <svg class="face" viewBox="0 0 20 20" aria-hidden="true">
                    <path fill-rule="evenodd" :d="grade.icon"/>
                  </svg>
                  {{ grade.label }}
                </button>
              </div>
            </div>
            <button type="button" class="ask-ai-btn" @click="askAiOpen = true">
              <span v-if="showsKeycaps && askAiKeycap" class="keycap" aria-hidden="true">{{ askAiKeycap }}</span>
              <svg class="sparkle" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3.2 13.4 8l4.8 1.4L13.4 10.8 12 15.6 10.6 10.8 5.8 9.4 10.6 8 12 3.2z"/>
                <path d="M18.6 13.2 19.3 15.4 21.5 16.1 19.3 16.8 18.6 19 17.9 16.8 15.7 16.1 17.9 15.4z"/>
              </svg>
              {{ $t('study.askAi') }}
            </button>
          </template>
        </div>
      </div>
      <AskAISheet
        :open="askAiOpen"
        :card-id="current && current.id"
        :card-question="cardQuestion"
        :card-answer="cardAnswer"
        @close="askAiOpen = false"
      />
      <StudyCheckpoint
        :open="checkpointOpen"
        :answers="sessionAnswers"
        :remaining="remaining"
        :unique-studied="studiedUnique"
        :unique-total="uniqueTotal"
        :elapsed-seconds="elapsedSeconds"
        @continue="continueAfterCheckpoint"
        @stats="leave"
      />
      <StudyLimitSheet
        :open="limitReached && !loading && !loadError"
        :limit="freeLimit"
        action-key="limit.deckStats"
        @dismiss="leave"
      />
      <GoalReachedModal
        :open="goalReachedOpen"
        :bonus-exp="goalReachedBonusExp"
        :experience="goalReachedExperience"
        :cards-studied="goalReachedCards"
        :busy="goalReachedClaiming"
        @claim="claimDailyBonus"
      />
      <CustomStudySetup
        v-if="deck"
        :open="studyMoreOpen"
        :deck="deck"
        @dismiss="studyMoreOpen = false"
        @start="startStudyMore"
      />
      <StudyPickerSheet
        :open="folderPickerOpen"
        :title="$t('study.moveToFolder')"
        :from-path="folderFromPath"
        :subtitle="folderSubtitle"
        :items="folderItems"
        :selected-id="folderSelectedId"
        :current-id="currentFolderId"
        :confirm-label="$t('study.moveCard')"
        :busy-label="$t('study.pickerMoving')"
        :busy="actionBusy"
        :error="actionError"
        :tree="true"
        @dismiss="folderPickerOpen = false"
        @select="folderSelectedId = $event.id"
        @confirm="confirmMoveToFolder"
      />
      <StudyPickerSheet
        :open="deckPickerOpen"
        :title="$t('study.moveToDeck')"
        :empty-text="$t('study.noOtherDecks')"
        :items="deckItems"
        :busy="actionBusy"
        :error="actionError"
        @dismiss="deckPickerOpen = false"
        @select="chooseTargetDeck"
      />
      <StudyPickerSheet
        :open="targetFolderOpen"
        :title="$t('study.moveToFolder')"
        :items="targetFolderItems"
        :selected-id="targetFolderSelectedId"
        :confirm-label="$t('study.moveCard')"
        :busy-label="$t('study.pickerMoving')"
        :busy="actionBusy"
        :error="actionError"
        :tree="true"
        @dismiss="targetFolderOpen = false"
        @select="targetFolderSelectedId = $event.id"
        @confirm="confirmMoveToDeck"
      />
      <StudyReportSheet
        :open="reportOpen"
        :busy="actionBusy"
        :error="actionError"
        @dismiss="reportOpen = false"
        @submit="submitReport"
      />
      <StudyConfirmSheet
        :open="deleteOpen"
        :title="$t('study.deleteTitle')"
        :message="$t('study.deleteMessage')"
        :confirm-label="$t('study.deleteCard')"
        :busy="actionBusy"
        :error="actionError"
        @dismiss="deleteOpen = false"
        @confirm="confirmDelete"
      />
      <StudyTutorial :open="tutorialOpen" @done="finishTutorial" />
      <EnjoyPrompt :open="enjoyOpen" @done="finishEnjoy" />
      <CardEditor
        v-if="editorOpen"
        :open="editorOpen"
        :deck="deck"
        :card="current"
        @dismiss="editorOpen = false"
        @saved="onCardEdited"
      />
      <div v-if="actionToast" class="action-toast" role="status">{{ actionToast }}</div>
    </div>
  </div>
</template>

<script>
import { captureException } from '@sentry/vue';
import { createStudyMilestones } from '../analytics';
import { claimDailyGoalBonus, fetchAllStudyCards, fetchDeck, fetchDeckList, fetchDeckNoteModelCss, fetchFreeStudyQuota, fetchMediaUrlsForFiles, fetchUserProfile, incrementFreeStudyQuota, deleteDeckCard, moveCardToAnotherDeck, moveCardToSubdeck, requestCardTts, submitReview, updateUserProfileAnswerFeedback } from '../api/mopiq';
import { dailyGoalBonusExp, isSameAnkiDay } from '../profile/dailyGoal';
import { fetchCustomStudyCards } from '../api/customStudy';
import { refreshStudyStreak, streakSnapshot } from '../api/studyStreak';
import { createCustomStudyQueue, readCustomStudySnapshot } from '../study/customStudy';
import { applyFilteredAnswer, filteredPreviewIntervals } from '../study/filteredScheduling';
import { tutorialCompleted, completeTutorial } from '../study/studyTips';
import StudyTutorial from './StudyTutorial.vue';
import EnjoyPrompt from './EnjoyPrompt.vue';
import { isDebugAlwaysShowFeedback, isDebugAlwaysShowStudyTutorial } from '../debug/flags';
import { reportStudyCard } from '../api/reportCard';
import { cachedDeckList } from '../api/deckCache';
import { onSessionChange, getCurrentUser } from '../auth/session';
import { desktopKeyboardLikely, isKeyboardEvidence, isTypingTarget,
  readShowStudyKeycaps, writeShowStudyKeycaps } from '../study/keyboardHints';
import {
  DECK_NAV_ACTIONS,
  STUDY_KEYBOARD_ACTIONS,
  actionContinuesCheckpoint,
  deckNavGamepadActionForButton,
  matchActionInBindings,
  readStudyControls,
  studyActionKeycap,
  studyActionToGrade,
  studyGamepadActionForButton,
  subscribeStudyControls,
} from '../study/studyControls';
import { registerGamepadHandler } from '../study/gamepadService';
import { ankiDayString } from '../study/ankiDay';
import { bindCardAudioPlayers } from '../study/cardAudioPlayers';
import { fixCardContrast } from '../study/cardContrast';
import { canRequestCardTts, createCardTtsCache } from '../study/cardTtsPlayer';
import {
  backHtml,
  cardDocument,
  cardPlainText,
  frontHtml,
  preloadCardImageUrls,
  revealIoEnhancedFrames,
} from '../study/cardHtml';
import { applyQuota, FREE_CARD_DAILY_LIMIT, isDailyLimitReached } from '../study/freeStudyQuota';
import { applyAnswer, formatInterval, previewIntervals, STATES } from '../study/scheduler';
import { buildStudyQueues, createStudyQueue } from '../study/queue';
import { deckReviewSync } from '../study/reviewSync';
import { getTheme, getThemePreference, setThemePreference, subscribeTheme } from '../theme/theme';
import {
  currentSlotIndex,
  emptyLast10,
  gradeCounts,
} from '../study/sessionProgress';
import {
  formatStudyTimer,
  hasLocalAnswerFeedbackPosition,
  normalizeAnswerFeedbackPosition,
  readAnswerFeedbackPosition,
  readShowStudyTimer,
  writeAnswerFeedbackPosition,
  writeShowStudyTimer,
} from '../study/answerFeedback';
import {
  folderById,
  folderHasChildren,
  parseDeckFolders,
  rootFolderId,
  visibleFolders,
} from '../study/deckFolders';
import { cardEditableOnWeb, extractMediaFilenames } from '../study/cardFields';
import { defineAsyncComponent } from 'vue';
import AskAISheet from './AskAISheet.vue';
const CardEditor = defineAsyncComponent(() => import('./CardEditor.vue'));
import RobotLoader from './RobotLoader.vue';
import StudyAnswerToast from './StudyAnswerToast.vue';
import StudyStreakReviewBanner from './StudyStreakReviewBanner.vue';
import StudyCheckpoint from './StudyCheckpoint.vue';
import StudyConfirmSheet from './StudyConfirmSheet.vue';
import StudyLimitSheet from './StudyLimitSheet.vue';
import GoalReachedModal from './GoalReachedModal.vue';
import StudyMenu from './StudyMenu.vue';
import StudyPickerSheet from './StudyPickerSheet.vue';
import StudyReportSheet from './StudyReportSheet.vue';
import TablerIcon from './TablerIcon.vue';

import { GRADE_BUTTONS } from '../study/gradeIcons';
import CustomStudyResults from './CustomStudyResults.vue';
import CustomStudySetup from './CustomStudySetup.vue';
import StudyResults from './StudyResults.vue';

const STREAK_MILESTONES = new Set([3, 7, 14, 30, 100]);
const sharedStudyTtsCache = createCardTtsCache(requestCardTts, {
  getAccountScope: () => getCurrentUser()?.supabaseUid || '',
});

export default {
  name: 'StudySessionPage',
  components: {
    CardEditor,
    CustomStudyResults,
    CustomStudySetup,
    StudyResults,
    StudyTutorial,
    EnjoyPrompt,
    AskAISheet,
    RobotLoader,
    StudyCheckpoint,
    StudyLimitSheet,
    GoalReachedModal,
    StudyMenu,
    StudyAnswerToast,
    StudyStreakReviewBanner,
    StudyPickerSheet,
    StudyReportSheet,
    StudyConfirmSheet,
    TablerIcon,
  },
  data() {
    return {
      customMode: false,
      customResults: [],
      skippedCustomCards: 0,
      retryingCustom: false,
      customRetryError: '',
      sessionOwner: null,
      studyViewActive: true,
      streakCelebration: null,
      streakMilestone: null,
      studyMoreOpen: false,
      openingStudyMore: false,
      startingStudyMore: false,
      studyMoreRequestId: 0,
      studyMoreError: '',
      tutorialOpen: false,
      enjoyOpen: false,
      enjoyHandled: false,
      keyboardAvailable: false,
      keyboardTyping: false,
      unsubKeyboardSession: null,
      loading: true,
      leaving: false,
      loadError: '',
      saveError: '',
      done: false,
      doneEnteredAt: 0,
      goalReachedOpen: false,
      goalReachedClaiming: false,
      goalReachedChecked: false,
      goalReachedBonusExp: 15,
      goalReachedExperience: 0,
      goalReachedCards: 0,
      goalReachedObjective: '',
      limitReached: false,
      quotaUsed: 0,
      quotaUnlimited: false,
      deck: null,
      queue: null,
      current: null,
      cardFlagState: { deckId: null, cardId: null, flags: [] },
      showAnswer: false,
      typeAnswerMode: false,
      draftAnswer: '',
      typedAnswer: '',
      inlineTypedAnswer: '',
      inlineInputFocused: false,
      cleanupCardTypeInput: null,
      cleanupFrameKey: null,
      askAiOpen: false,
      shownAt: 0,
      remaining: 0,
      mediaMap: {},
      noteModelCssMap: {},
      mediaLoading: false,
      mediaRequest: 0,
      last10: emptyLast10(),
      sessionAnswers: [],
      showCheckpoints: true,
      checkpointOpen: false,
      studiedUnique: 0,
      uniqueTotal: 0,
      sessionElapsedMs: 0,
      sessionStartedAt: 0,
      reviewSync: null,
      studyMilestones: createStudyMilestones(),
      questionLoaded: false,
      unsubReviewSync: null,
      unsubTheme: null,
      timerTick: 0,
      timerInterval: null,
      feedbackEase: '',
      feedbackTimer: null,
      showTimer: false,
      showKeycaps: true,
      appearancePreference: 'light',
      theme: 'light',
      toastPosition: 'top',
      menuOpen: false,
      folderPickerOpen: false,
      deckPickerOpen: false,
      targetFolderOpen: false,
      reportOpen: false,
      deleteOpen: false,
      editorOpen: false,
      actionBusy: false,
      actionError: '',
      actionToast: '',
      actionToastTimer: null,
      folders: [],
      folderSelectedId: null,
      otherDecks: [],
      targetDeck: null,
      targetFolders: [],
      targetFolderSelectedId: null,
      controls: readStudyControls(),
      lastGamepadActionAt: 0,
      gamepadScrollTimer: null,
      gamepadScrollDir: 0,
    };
  },
  computed: {
    gradeButtons() {
      const space = this.$t('study.keyboardSpace');
      const actionMap = { AGAIN: 'answerAgain', HARD: 'answerHard', GOOD: 'answerGood', EASY: 'answerEasy' };
      return GRADE_BUTTONS.map((grade) => ({
        ...grade,
        keycap: studyActionKeycap(this.controls.keyboard, actionMap[grade.ease], space),
        label: this.$t(`study.${grade.className}`),
      }));
    },
    showAnswerKeycap() {
      return studyActionKeycap(this.controls.keyboard, 'showAnswer', this.$t('study.keyboardSpace'));
    },
    undoKeycap() {
      return studyActionKeycap(this.controls.keyboard, 'undo', this.$t('study.keyboardSpace'));
    },
    typeKeycap() {
      return studyActionKeycap(this.controls.keyboard, 'typeAnswer', this.$t('study.keyboardSpace'));
    },
    askAiKeycap() {
      return studyActionKeycap(this.controls.keyboard, 'askAI', this.$t('study.keyboardSpace'));
    },
    studyScheme() {
      return this.theme;
    },
    currentSlot() {
      return currentSlotIndex(this.last10);
    },
    elapsedSeconds() {
      const running = this.sessionStartedAt ? Date.now() - this.sessionStartedAt : 0;
      return Math.floor((this.sessionElapsedMs + running) / 1000) + (this.timerTick * 0);
    },
    currentStreak() {
      return Number(this.streakCelebration?.count || streakSnapshot.value?.state?.current_streak || 0);
    },
    showEmptyDone() {
      return this.done && !this.customMode && this.studiedUnique === 0 && this.sessionAnswers.length === 0;
    },
    showTopBar() {
      return Boolean(this.loadError || !this.done || this.showEmptyDone);
    },
    timerLabel() {
      return formatStudyTimer(this.elapsedSeconds);
    },
    mixPercents() {
      const counts = gradeCounts(this.sessionAnswers);
      const total = this.customMode ? this.uniqueTotal : this.sessionAnswers.length + this.remaining;
      if (total <= 0) {
        return { again: '0%', hard: '0%', good: '0%', easy: '0%' };
      }
      return {
        again: `${(counts.AGAIN / total) * 100}%`,
        hard: `${(counts.HARD / total) * 100}%`,
        good: `${(counts.GOOD / total) * 100}%`,
        easy: `${(counts.EASY / total) * 100}%`,
      };
    },
    estimates() {
      if (!this.current || !this.deck) return { AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 };
      return this.customMode ? filteredPreviewIntervals(this.current, this.deck.config) : previewIntervals(this.current, this.deck.config);
    },
    currentFlags() {
      if (this.cardFlagState.deckId !== this.deck?.id || this.cardFlagState.cardId !== this.current?.id) return [];
      return this.cardFlagState.flags.map(flag => ({ ...flag, name: flag.labelKey ? this.$t(flag.labelKey) : flag.name }));
    },
    shownHtml() {
      if (!this.current) return '';
      const dark = this.theme === 'dark';
      const labels = {
        showAnswers: this.$t('study.occlusionShow'),
        hideAnswers: this.$t('study.occlusionHide'),
        mediaPending: this.mediaLoading,
        typeAnswerPlaceholder: this.$t('study.writePlaceholder'),
        typeAnswerCheckLabel: this.$t('study.showAnswer'),
      };
      const resolvedTypedAnswer = this.inlineTypedAnswer || this.typedAnswer;
      const html = this.showAnswer
        ? backHtml(this.current, this.mediaMap, { dark, typedAnswer: resolvedTypedAnswer, ...labels })
        : frontHtml(this.current, this.mediaMap, labels);
      const modelCss = this.noteModelCssMap[this.current?.noteModelId] || '';
      const cardFont = this.deck?.config?.cardFont || this.deck?.extraConfig?.cardFont || 'default';
      return cardDocument(html, { dark, flags: this.currentFlags, modelCss, cardFont });
    },
    ttsAutoplayEnabled() {
      return Boolean(this.deck?.config?.autoplayAudio);
    },
    fixTextContrastEnabled() {
      return this.deck?.config?.fixTextContrast !== false && this.deck?.extraConfig?.fixTextContrast !== false;
    },
    formatInterval() {
      return formatInterval;
    },
    canGoPrevious() {
      return Boolean(this.queue && this.current && this.queue.cardStudiedBefore(this.current.id) != null);
    },
    cardQuestion() {
      return this.current ? cardPlainText(this.current, 0) : '';
    },
    cardAnswer() {
      return this.current ? cardPlainText(this.current, 1) : '';
    },
    freeLimit() {
      return FREE_CARD_DAILY_LIMIT;
    },
    canReport() {
      return Boolean(this.deck?.sharedDeckId);
    },
    writing() {
      return this.typeAnswerMode && !this.showAnswer;
    },
    isCurrentCardNew() {
      return Boolean(this.current && (this.current.state || STATES.NEW) === STATES.NEW);
    },
    showNewCardBanner() {
      return this.isCurrentCardNew && !this.showAnswer && !this.writing;
    },
    showsKeycaps() {
      return this.showKeycaps && this.keyboardAvailable && !this.writing && !this.keyboardTyping && !this.inlineInputFocused;
    },
    sheetOpen() {
      return this.folderPickerOpen || this.deckPickerOpen || this.targetFolderOpen
        || this.reportOpen || this.deleteOpen || this.editorOpen || this.tutorialOpen;
    },
    folderItems() {
      return this.folders;
    },
    currentFolder() {
      return folderById(this.folders, this.current?.subdeckId);
    },
    currentFolderId() {
      return this.currentFolder?.id ?? null;
    },
    folderFromPath() {
      return this.currentFolder?.fullPath || '';
    },
    folderSubtitle() {
      if (this.folderFromPath) return '';
      const name = this.deck?.name || '';
      return name ? this.$t('study.moveCardSubtitle', { folder: name.replace(/::/g, ' → ') }) : '';
    },
    deckItems() {
      return this.otherDecks.map((deck) => ({
        id: deck.id,
        title: deck.name,
        detail: this.$t('decks.cards', { count: deck.cardCount || 0 }),
        icon: deck.topic?.imageName ? `/topics/${deck.topic.imageName}.svg` : '',
      }));
    },
    targetFolderItems() {
      return this.targetFolders;
    },
  },
  async created() {
    this.keyboardAvailable = desktopKeyboardLikely({
      maxTouchPoints: navigator.maxTouchPoints,
      mobile: navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent),
      finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    });
    this.updateKeyboardFocus();
    this.sessionOwner = getCurrentUser()?.supabaseUid;
    void refreshStudyStreak();
    this.customMode = typeof this.$route.query.custom === 'string';
    this.unsubKeyboardSession = onSessionChange(user => {
      if (user?.supabaseUid !== this.sessionOwner) {
        this.current = null; this.queue = null; this.tutorialOpen = false;
        this.streakCelebration = null;
        this.$router.replace('/decks');
      }
    });
    document.addEventListener('focusin', this.updateKeyboardFocus);
    document.addEventListener('focusout', this.onKeyboardFocusOut);
    document.addEventListener('visibilitychange', this.updateKeyboardFocus);
    window.addEventListener('focus', this.updateKeyboardFocus);
    window.addEventListener('blur', this.updateKeyboardFocus);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('beforeunload', this.onBeforeUnload);
    this.reviewSync = deckReviewSync({
      userId: getCurrentUser()?.supabaseUid,
      deckId: this.$route.params.deckId,
      submit: submitReview,
      currentUserId: () => getCurrentUser()?.supabaseUid,
    });
    this.unsubReviewSync = this.reviewSync.subscribe((state) => {
      this.saveError = state.error;
    });
    this.hydratePrefs();
    this.unsubTheme = subscribeTheme((theme) => {
      this.theme = theme;
    });
    this.unsubControls = subscribeStudyControls((next) => {
      this.controls = next;
    });
    this.unsubGamepad = registerGamepadHandler((buttonId, pressed) => {
      this.onGamepadButton(buttonId, pressed);
    });
    try {
      const deckId = this.$route.params.deckId;
      const studyDay = ankiDayString();
      const [deck, quota, noteModelCssMap] = await Promise.all([
        fetchDeck(deckId),
        fetchFreeStudyQuota(studyDay).catch(() => null),
        fetchDeckNoteModelCss(deckId).catch(() => ({})),
      ]);
      if (!deck.canStudy) {
        this.$router.replace(`/decks/${deckId}`);
        return;
      }
      this.deck = deck;
      this.noteModelCssMap = noteModelCssMap || {};
      const applied = applyQuota(0, quota, studyDay);
      this.quotaUsed = applied.used;
      this.quotaUnlimited = applied.unlimited;
      if (isDailyLimitReached(quota, studyDay, applied.used)) {
        this.limitReached = true;
        return;
      }
      const ids = this.customMode ? readCustomStudySnapshot(sessionStorage, this.$route.query.custom, this.sessionOwner, deckId) : null;
      if (this.customMode && !ids) throw new Error(this.$t('customStudy.expired'));
      const cards = this.customMode
        ? await fetchCustomStudyCards(deckId, ids)
        : await fetchAllStudyCards(deckId);
      if (this.sessionOwner !== getCurrentUser()?.supabaseUid) return;
      this.skippedCustomCards = this.customMode ? Math.max(0, ids.length - cards.length) : 0;
      const built = this.customMode ? { uniqueCount: cards.length } : buildStudyQueues(cards, deck.config);
      this.queue = this.customMode ? createCustomStudyQueue(cards) : createStudyQueue(built);
      for (const card of cards) this.queue.recordCard(card);
      this.uniqueTotal = built.uniqueCount || 0;
      this.showCheckpoints = !this.customMode && deck.config.showCheckpoints !== false;
      this.tutorialOpen = !this.customMode && (isDebugAlwaysShowStudyTutorial() || !tutorialCompleted(this.tipStorage(), this.sessionOwner));
      this.folders = parseDeckFolders(deck.decks, deck.name);
      this.nextCard();
      this.resumeTimer();
      this.syncTimerTick();
      void this.hydrateAnswerFeedbackFromProfile();
    } catch (error) {
      this.loadError = error.message || this.$t('study.startError');
    } finally {
      this.loading = false;
    }
  },
  beforeUnmount() {
    this.studyViewActive = false;
    this.unsubKeyboardSession?.();
    document.removeEventListener('focusin', this.updateKeyboardFocus);
    document.removeEventListener('focusout', this.onKeyboardFocusOut);
    document.removeEventListener('visibilitychange', this.updateKeyboardFocus);
    window.removeEventListener('focus', this.updateKeyboardFocus);
    window.removeEventListener('blur', this.updateKeyboardFocus);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    this.cleanupCardAudio?.();
    this.cleanupIoReveal?.();
    this.cleanupCardTypeInput?.();
    this.cleanupFrameKey?.();
    this.cleanupFrameKey = null;
    this.unsubReviewSync?.();
    this.unsubTheme?.();
    this.unsubControls?.();
    this.unsubGamepad?.();
    this.stopGamepadScroll();
    this.clearFeedback();
    this.clearActionToast();
    this.stopTimerTick();
    this.pauseTimer();
    if (this.reviewSync?.pendingCount()) {
      void this.reviewSync.flush();
    }
  },
  methods: {
    tipStorage() { try { return window.localStorage; } catch { return null; } },
    bindCardAudio() {
      this.cleanupCardAudio?.();
      this.cleanupCardAudio = null;
      this.cleanupIoReveal?.();
      this.cleanupIoReveal = null;
      this.cleanupCardTypeInput?.();
      this.cleanupCardTypeInput = null;
      this.cleanupFrameKey?.();
      this.cleanupFrameKey = null;
      this.inlineInputFocused = false;
      const doc = this.$refs.cardFrame?.contentDocument;
      if (!doc) return;
      try {
        doc.addEventListener('keydown', this.onKey);
        this.cleanupFrameKey = () => {
          try { doc.removeEventListener('keydown', this.onKey); } catch { /* frame navigated away */ }
        };
        this.cleanupIoReveal = revealIoEnhancedFrames(doc, { allowUnmaskedFallback: this.showAnswer });
        if (this.fixTextContrastEnabled) {
          fixCardContrast(doc, { dark: this.theme === 'dark' });
        }
        this.cleanupCardAudio = bindCardAudioPlayers(doc, {
          autoplay: this.ttsAutoplayEnabled,
          answerSideOnly: this.showAnswer,
          storage: this.tipStorage(),
          ttsLoader: (clip, opts) => sharedStudyTtsCache.resolveAudioUrl(clip, opts),
          canRequestTts: canRequestCardTts,
        });
        if (!this.showAnswer) {
          this.cleanupCardTypeInput = this.bindCardTypeInput(doc);
        }
      } catch {
        // Ignore opaque/cross-origin iframe access errors.
      }
    },
    bindCardTypeInput(doc) {
      const input = doc.querySelector('input.anki-type-input');
      if (!input) return null;
      const keycap = doc.querySelector('button.anki-type-keycap');
      if (this.inlineTypedAnswer && !input.value) {
        input.value = this.inlineTypedAnswer;
      }
      const syncKeycap = () => {
        if (keycap) keycap.classList.toggle('is-active', input.value.trim().length > 0);
      };
      syncKeycap();
      const onInput = () => {
        this.inlineTypedAnswer = input.value;
        syncKeycap();
      };
      const onKeydown = (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          this.inlineTypedAnswer = input.value;
          this.reveal();
        }
      };
      const onFocus = () => { this.inlineInputFocused = true; };
      const onBlur = () => { this.inlineInputFocused = false; };
      const onKeycapClick = (event) => {
        event.preventDefault();
        this.inlineTypedAnswer = input.value;
        this.reveal();
      };
      input.addEventListener('input', onInput);
      input.addEventListener('keydown', onKeydown);
      input.addEventListener('focus', onFocus);
      input.addEventListener('blur', onBlur);
      if (keycap) keycap.addEventListener('click', onKeycapClick);
      return () => {
        input.removeEventListener('input', onInput);
        input.removeEventListener('keydown', onKeydown);
        input.removeEventListener('focus', onFocus);
        input.removeEventListener('blur', onBlur);
        if (keycap) keycap.removeEventListener('click', onKeycapClick);
      };
    },
    onQuestionLoaded() {
      this.bindCardAudio();
      if (!this.current || this.showAnswer) return;
      this.questionLoaded = true;
      if (!this.tutorialOpen) this.studyMilestones.present();
    },
    finishTutorial() {
      this.tutorialOpen = false;
      if (this.questionLoaded && this.current) this.studyMilestones.present();
      completeTutorial(this.tipStorage(), this.sessionOwner);
    },
    async flushCustomReviews() {
      await this.reviewSync?.flush();
      if (this.reviewSync?.pendingCount()) throw new Error(this.$t('study.retrySave'));
    },
    onCustomResultEdited(card) {
      this.customResults = this.customResults.map(result => result.id === card.id ? { ...result, card: { ...result.card, ...card } } : result);
      this.queue?.recordCard?.(card);
    },
    async openStudyMore() {
      if (this.leaving || this.openingStudyMore || this.startingStudyMore || !this.deck?.canStudy) return;
      this.studyMoreError = '';
      if (this.reviewSync?.pendingCount()) {
        this.openingStudyMore = true;
        try {
          await Promise.race([
            this.reviewSync.flush(),
            new Promise((resolve) => setTimeout(resolve, 4000)),
          ]);
        } finally {
          this.openingStudyMore = false;
        }
        if (this.reviewSync?.pendingCount()) {
          this.studyMoreError = this.$t('study.retrySave');
          return;
        }
      }
      this.studyMoreOpen = true;
    },
    async startStudyMore(snapshotId) {
      this.studyMoreOpen = false;
      this.studyMoreError = '';
      if (this.leaving || this.startingStudyMore || !this.deck || !snapshotId) return;
      const requestId = ++this.studyMoreRequestId;
      this.startingStudyMore = true;
      try {
        const ids = readCustomStudySnapshot(sessionStorage, snapshotId, this.sessionOwner, this.deck.id);
        if (!ids?.length) return;
        const cards = await fetchCustomStudyCards(this.deck.id, ids);
        if (
          !this.studyViewActive
          || this.leaving
          || requestId !== this.studyMoreRequestId
          || this.sessionOwner !== getCurrentUser()?.supabaseUid
        ) {
          return;
        }
        this.customMode = true;
        this.customResults = [];
        this.sessionAnswers = [];
        this.studiedUnique = 0;
        this.streakMilestone = null;
        this.skippedCustomCards = Math.max(0, ids.length - cards.length);
        this.uniqueTotal = cards.length;
        this.sessionElapsedMs = 0;
        this.done = false;
        this.showCheckpoints = false;
        this.queue = createCustomStudyQueue(cards);
        this.nextCard();
        this.resumeTimer();
      } catch (error) {
        if (this.studyViewActive && requestId === this.studyMoreRequestId) {
          captureException(error);
          this.studyMoreError = this.$t('customStudy.error');
        }
      } finally {
        if (requestId === this.studyMoreRequestId) {
          this.startingStudyMore = false;
        }
      }
    },
    async retryCustomCards() {
      if (this.retryingCustom || this.leaving) return;
      this.retryingCustom = true;
      this.customRetryError = '';
      try {
        await this.reviewSync?.flush();
        if (this.reviewSync?.pendingCount()) {
          this.customRetryError = this.$t('study.retrySave');
          return;
        }
        const ids = this.customResults.filter(result => ['AGAIN','HARD'].includes(result.answer)).map(result => result.id);
        const cards = await fetchCustomStudyCards(this.deck.id, ids);
        this.customResults = []; this.sessionAnswers = []; this.studiedUnique = 0;
        this.skippedCustomCards = Math.max(0, ids.length - cards.length);
        this.uniqueTotal = cards.length; this.sessionElapsedMs = 0; this.done = false;
        this.queue = createCustomStudyQueue(cards); this.nextCard(); this.resumeTimer();
      } catch {
        this.customRetryError = this.$t('customStudy.error');
      } finally {
        this.retryingCustom = false;
      }
    },
    hydratePrefs() {
      let storage;
      try { storage = window.localStorage; } catch { /* Private browsing may disable storage. */ }
      this.showTimer = readShowStudyTimer(storage);
      this.showKeycaps = readShowStudyKeycaps(storage);
      this.toastPosition = readAnswerFeedbackPosition(storage);
      this.appearancePreference = getThemePreference();
      this.theme = getTheme();
    },
    async hydrateAnswerFeedbackFromProfile() {
      if (hasLocalAnswerFeedbackPosition(this.prefsStorage())) return;
      try {
        const profile = await fetchUserProfile();
        const remote = normalizeAnswerFeedbackPosition(profile.answerFeedbackPosition);
        if (profile.answerFeedbackPosition) this.setToastPosition(remote, { sync: false });
      } catch {
        // Keep the local default.
      }
    },
    prefsStorage() {
      try { return window.localStorage; } catch { return null; }
    },
    toggleTimer() {
      this.showTimer = writeShowStudyTimer(!this.showTimer, this.prefsStorage());
      this.syncTimerTick();
    },
    toggleKeycaps() {
      this.showKeycaps = writeShowStudyKeycaps(!this.showKeycaps, this.prefsStorage());
    },
    openEdit() {
      if (!this.current || !this.deck) return;
      if (!this.deck.canEdit || !cardEditableOnWeb(this.current)) {
        this.showActionToast(this.$t('study.editLocked'));
        return;
      }
      this.editorOpen = true;
    },
    async onCardEdited({ card, keepOpen }) {
      if (!card) return;
      this.current = { ...this.current, ...card };
      this.queue?.recordCard?.(this.current);
      if (this.deck?.id) {
        const editedNames = extractMediaFilenames(this.current);
        if (editedNames.length) {
          this.mediaMap = await fetchMediaUrlsForFiles(this.deck.id, editedNames, { force: true }).catch(() => this.mediaMap);
        }
      }
      if (!keepOpen) this.editorOpen = false;
    },
    async loadMediaForCurrentAndLookahead() {
      const deckId = this.deck?.id;
      const active = this.current;
      if (!deckId || !active) {
        this.mediaLoading = false;
        return;
      }
      const activeNames = extractMediaFilenames(active);
      const upcomingCards = this.queue?.peekUpcoming?.(8) || [];
      const upcomingNames = upcomingCards.flatMap((card) => extractMediaFilenames(card));
      const allNeeded = [...new Set([...activeNames, ...upcomingNames])];
      if (!allNeeded.length) {
        this.mediaLoading = false;
        return;
      }
      const preloadNames = [
        ...activeNames,
        ...upcomingCards.slice(0, 3).flatMap((card) => extractMediaFilenames(card)),
      ].filter((name) => /\.(?:svg|webp|png|jpe?g|gif|avif)$/i.test(name));
      const preloadNow = (map) => preloadCardImageUrls(preloadNames.map((name) => map?.[name]));
      const activeMissing = activeNames.filter((name) => !this.mediaMap[name]);
      const anyMissing = allNeeded.filter((name) => !this.mediaMap[name]);
      if (!anyMissing.length) {
        this.mediaLoading = false;
        preloadNow(this.mediaMap);
        return;
      }
      const request = this.mediaRequest = (this.mediaRequest || 0) + 1;
      this.mediaLoading = activeMissing.length > 0;
      try {
        const merged = await fetchMediaUrlsForFiles(deckId, allNeeded, {
          onUpdate: (partial) => {
            if (request !== this.mediaRequest || deckId !== this.deck?.id) return;
            this.mediaMap = { ...this.mediaMap, ...partial };
            preloadNow(this.mediaMap);
            if (activeNames.every((name) => Boolean(this.mediaMap[name]))) {
              this.mediaLoading = false;
            }
          },
        });
        if (request !== this.mediaRequest || deckId !== this.deck?.id) return;
        this.mediaMap = { ...this.mediaMap, ...merged };
        preloadNow(this.mediaMap);
      } catch {
        // Keep any already-resolved URLs in mediaMap.
      } finally {
        if (request === this.mediaRequest) this.mediaLoading = false;
      }
    },
    setAppearance(preference) {
      this.appearancePreference = preference;
      setThemePreference(preference);
      this.theme = getTheme();
    },
    setToastPosition(position, { sync = true } = {}) {
      this.toastPosition = writeAnswerFeedbackPosition(position, this.prefsStorage());
      if (sync) void updateUserProfileAnswerFeedback(this.toastPosition).catch(() => {});
    },
    syncTimerTick() {
      this.stopTimerTick();
      if (!this.showTimer) return;
      this.timerTick += 1;
      this.timerInterval = window.setInterval(() => {
        this.timerTick += 1;
      }, 1000);
    },
    stopTimerTick() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    },
    showFeedback(ease) {
      this.clearFeedback();
      if (this.toastPosition === 'hide') return;
      this.feedbackEase = ease;
      this.feedbackTimer = window.setTimeout(() => {
        this.feedbackEase = '';
        this.feedbackTimer = null;
      }, 900);
    },
    clearFeedback() {
      if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
      this.feedbackEase = '';
    },
    showActionToast(text) {
      this.clearActionToast();
      this.actionToast = text;
      this.actionToastTimer = window.setTimeout(() => {
        this.actionToast = '';
        this.actionToastTimer = null;
      }, 2200);
    },
    clearActionToast() {
      if (this.actionToastTimer) clearTimeout(this.actionToastTimer);
      this.actionToastTimer = null;
      this.actionToast = '';
    },
    closeActionSheets() {
      this.folderPickerOpen = false;
      this.deckPickerOpen = false;
      this.targetFolderOpen = false;
      this.reportOpen = false;
      this.deleteOpen = false;
      this.actionError = '';
      this.actionBusy = false;
    },
    openReport() {
      this.actionError = '';
      this.reportOpen = true;
    },
    openDelete() {
      this.actionError = '';
      this.deleteOpen = true;
    },
    openFolderPicker() {
      if (!this.current || !this.deck) return;
      this.actionError = '';
      this.folders = visibleFolders(
        parseDeckFolders(this.deck.decks, this.deck.name),
        null,
        this.current?.subdeckId ? [this.current.subdeckId] : [],
      );
      this.folderSelectedId = this.currentFolderId != null ? null : (rootFolderId(this.folders) ?? null);
      this.folderPickerOpen = true;
    },
    async confirmMoveToFolder() {
      if (!this.current || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await moveCardToSubdeck(this.deck, this.current, this.folderSelectedId);
        this.current = { ...this.current, subdeckId: Number(this.folderSelectedId) || 0 };
        this.folderPickerOpen = false;
        this.showActionToast(this.$t('study.moved'));
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
      } finally {
        this.actionBusy = false;
      }
    },
    async openDeckPicker() {
      if (!this.current || !this.deck) return;
      this.actionError = '';
      let decks = cachedDeckList();
      if (!decks) {
        try {
          decks = await fetchDeckList();
        } catch (error) {
          this.actionError = error.message || this.$t('study.actionError');
          this.deckPickerOpen = true;
          this.otherDecks = [];
          return;
        }
      }
      this.otherDecks = (decks || []).filter((deck) => (
        deck.id !== this.deck.id && deck.canStudy && deck.canEdit !== false
      ));
      this.deckPickerOpen = true;
    },
    async chooseTargetDeck(item) {
      const deck = this.otherDecks.find((row) => row.id === item.id);
      if (!deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        const full = await fetchDeck(deck.id);
        if (!full.canEdit) {
          this.actionError = this.$t('study.actionError');
          this.actionBusy = false;
          return;
        }
        const folders = visibleFolders(parseDeckFolders(full.decks, full.name));
        this.targetDeck = full;
        this.targetFolders = folders;
        this.targetFolderSelectedId = rootFolderId(folders);
        this.deckPickerOpen = false;
        this.actionBusy = false;
        if (folderHasChildren(folders)) {
          this.targetFolderOpen = true;
          return;
        }
        await this.performMoveToDeck(full, this.targetFolderSelectedId);
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
        this.actionBusy = false;
      }
    },
    async confirmMoveToDeck() {
      if (!this.targetDeck) return;
      await this.performMoveToDeck(this.targetDeck, this.targetFolderSelectedId);
    },
    async performMoveToDeck(targetDeck, subdeckId) {
      if (!this.current || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await moveCardToAnotherDeck(this.deck, this.current, targetDeck, subdeckId);
        this.closeActionSheets();
        this.showActionToast(this.$t('study.moved'));
        this.advanceAfterRemovingCurrent();
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
        if (!this.targetFolderOpen && !this.deckPickerOpen) {
          this.showActionToast(this.actionError);
        }
      } finally {
        this.actionBusy = false;
      }
    },
    async confirmDelete() {
      if (!this.current || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await deleteDeckCard(this.deck, this.current);
        this.deleteOpen = false;
        this.showActionToast(this.$t('study.deleted'));
        this.advanceAfterRemovingCurrent();
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
      } finally {
        this.actionBusy = false;
      }
    },
    async submitReport({ reason, details }) {
      if (!this.current || !this.deck?.sharedDeckId || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await reportStudyCard({
          sharedDeckId: this.deck.sharedDeckId,
          localDeckId: this.deck.firebaseId || this.deck.id,
          cardId: this.current.id,
          reason,
          details,
        });
        this.reportOpen = false;
        this.showActionToast(this.$t('study.reportSent'));
      } catch (error) {
        this.actionError = error.message || this.$t('study.reportError');
      } finally {
        this.actionBusy = false;
      }
    },
    advanceAfterRemovingCurrent() {
      this.resetCardUi();
      this.nextCard();
    },
    updateKeyboardFocus() {
      this.keyboardTyping = isTypingTarget(document.activeElement);
    },
    onKeyboardFocusOut() {
      // focusout runs before the next active element has been assigned.
      this.$nextTick(this.updateKeyboardFocus);
    },
    requestLeave() {
      if (this.leaving || this.enjoyOpen) return;
      if (!this.enjoyHandled && !this.loadError && this.deck && isDebugAlwaysShowFeedback()) {
        this.enjoyOpen = true;
        return;
      }
      void this.leave();
    },
    finishEnjoy() {
      this.enjoyOpen = false;
      this.enjoyHandled = true;
      void this.leave();
    },
    async leave() {
      if (this.leaving) return;
      this.leaving = true;
      if (this.reviewSync?.pendingCount()) {
        await Promise.race([
          this.reviewSync.flush(),
          new Promise((resolve) => setTimeout(resolve, 4000)),
        ]);
      }
      this.$router.push(`/decks/${this.$route.params.deckId}`);
    },
    retrySaves() {
      this.reviewSync?.retry();
    },
    onBeforeUnload(event) {
      if (!this.reviewSync?.pendingCount()) return;
      event.preventDefault();
      event.returnValue = '';
    },
    nextCard() {
      const card = this.queue.pop();
      this.remaining = this.queue.remaining();
      if (!card) {
        this.pauseTimer();
        this.done = true;
        this.doneEnteredAt = Date.now();
        this.current = null;
        if (!this.customMode && !this.limitReached && this.studiedUnique > 0) {
          void this.maybeOpenDailyGoalReached();
          if (!this.currentStreak) {
            void this.reviewSync?.flush?.().then(() => refreshStudyStreak()).catch(() => {});
          }
        }
        return;
      }
      this.current = card;
      this.resetCardUi();
      this.shownAt = Date.now();
      void this.loadMediaForCurrentAndLookahead();
    },
    async maybeOpenDailyGoalReached() {
      if (this.goalReachedChecked || this.customMode || this.limitReached) return;
      this.goalReachedChecked = true;
      try {
        const profile = await fetchUserProfile();
        if (!this.studyViewActive || !this.done || this.limitReached) return;
        if (isSameAnkiDay(profile?.lastDailyBonusClaimed)) return;
        const objective = profile?.dailyTimeObjective || 'study15minutesPerDay';
        this.goalReachedObjective = objective;
        this.goalReachedBonusExp = dailyGoalBonusExp(objective);
        this.goalReachedExperience = Number(profile?.experience) || 0;
        this.goalReachedCards = Math.max(1, this.studiedUnique);
        this.goalReachedOpen = true;
      } catch {
        // Non-blocking: fall through cleanly to the standard completion screen.
      }
    },
    async claimDailyBonus() {
      if (this.goalReachedClaiming) return;
      this.goalReachedClaiming = true;
      try {
        await claimDailyGoalBonus(this.goalReachedObjective);
      } catch {
        // Never trap the user on the modal if profile-sync transiently fails.
      } finally {
        this.goalReachedClaiming = false;
        this.goalReachedOpen = false;
      }
    },
    resetCardUi() {
      this.showAnswer = false;
      this.draftAnswer = '';
      this.typedAnswer = '';
      this.inlineTypedAnswer = '';
      this.inlineInputFocused = false;
      this.askAiOpen = false;
      this.focusWriteInput();
    },
    goPrevious() {
      if (!this.queue || !this.current || this.checkpointOpen) return;
      const previousId = this.queue.cardStudiedBefore(this.current.id);
      if (previousId == null) return;
      const previous = this.queue.cardById(previousId);
      if (!previous) return;
      this.queue.restoreLastPopped();
      if (this.customMode) {
        this.customResults = this.customResults.filter(result => result.id !== previous.id);
        this.sessionAnswers.pop();
        this.studiedUnique = this.queue.uniqueStudiedCount();
      }
      this.current = previous;
      this.resetCardUi();
      this.shownAt = Date.now();
      this.remaining = this.queue.remaining();
      this.done = false;
      void this.loadMediaForCurrentAndLookahead();
    },
    focusWriteInput() {
      if (!this.writing) return;
      this.$nextTick(() => {
        if (!this.checkpointOpen && !this.menuOpen && !this.sheetOpen) this.$refs.writeInput?.focus();
      });
    },
    toggleWriting() {
      this.typeAnswerMode = !this.typeAnswerMode;
      if (this.typeAnswerMode) {
        this.focusWriteInput();
      } else {
        this.draftAnswer = '';
        this.$refs.writeButton?.focus();
      }
    },
    onWriteEnter(event) {
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      if (!event.repeat) this.submitWrittenAnswer();
    },
    onWriteEscape(event) {
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      event.stopPropagation();
      this.toggleWriting();
    },
    submitWrittenAnswer() {
      const text = this.draftAnswer.trim();
      if (!text) return;
      this.typedAnswer = text;
      this.reveal();
    },
    reveal() {
      try {
        const frame = this.$refs.cardFrame;
        const doc = frame?.contentDocument;
        const input = doc?.querySelector('input.anki-type-input');
        if (input && input.value.trim()) {
          this.inlineTypedAnswer = input.value;
        } else if (this.typedAnswer) {
          this.inlineTypedAnswer = this.typedAnswer;
        } else if (input) {
          this.inlineTypedAnswer = input.value;
        }
        if (doc?.activeElement && typeof doc.activeElement.blur === 'function') {
          doc.activeElement.blur();
        }
        if (frame && document.activeElement === frame) {
          frame.blur();
        }
        window.focus?.();
      } catch {
        // Ignore cross-origin iframe access errors.
      }
      this.inlineInputFocused = false;
      this.showAnswer = true;
      this.draftAnswer = '';
      this.$nextTick(() => this.updateKeyboardFocus());
    },
    answer(ease) {
      if (!this.current || this.checkpointOpen || this.limitReached || !this.showAnswer) return;
      const previous = this.current;
      const durationMs = Date.now() - this.shownAt;
      const reviewedAt = new Date();
      const updated = this.customMode
        ? applyFilteredAnswer(previous, ease, this.deck.config, reviewedAt)
        : applyAnswer(previous, ease, this.deck.config, reviewedAt);
      if (this.customMode) {
        this.customResults = [...this.customResults.filter(result => result.id !== previous.id), {id: previous.id, answer: ease, card: updated}];
      }
      this.queue.afterAnswer(previous, updated);
      this.recordSessionAnswer(ease);
      this.showFeedback(ease);
      const acknowledge = this.studyMilestones.acknowledge;
      const owner = this.sessionOwner;
      this.reviewSync.enqueue({
        onSaved: () => {
          if (getCurrentUser()?.supabaseUid === owner) acknowledge(previous.id);
        },
        onStreakCelebration: (celebration) => {
          if (getCurrentUser()?.supabaseUid === owner && STREAK_MILESTONES.has(celebration.count)) {
            this.streakMilestone = celebration.count;
          }
          if (this.studyViewActive && !this.leaving && !this.sheetOpen &&
              !this.menuOpen && !this.checkpointOpen && getCurrentUser()?.supabaseUid === owner) {
            this.streakCelebration = { ...celebration, reviewedAt: reviewedAt.getTime() };
          }
        },
        deckId: this.deck.id,
        card: updated,
        previous,
        answer: ease,
        durationMs,
        reviewedAt,
      });
      if (this.consumeFreeQuota()) {
        this.limitReached = true;
        this.current = null;
        return;
      }
      this.nextCard();
      if (this.showCheckpoints && this.sessionAnswers.length % 10 === 0) {
        this.pauseTimer();
        this.checkpointOpen = true;
      }
    },
    consumeFreeQuota() {
      if (this.quotaUnlimited) return false;
      this.quotaUsed += 1;
      incrementFreeStudyQuota();
      return this.quotaUsed >= FREE_CARD_DAILY_LIMIT;
    },
    recordSessionAnswer(ease) {
      this.sessionAnswers.push(ease);
      const next = this.last10.slice();
      next[(this.sessionAnswers.length - 1) % 10] = ease;
      this.last10 = next;
      this.studiedUnique = this.queue.uniqueStudiedCount();
    },
    continueAfterCheckpoint() {
      this.last10 = emptyLast10();
      this.checkpointOpen = false;
      this.resumeTimer();
      this.focusWriteInput();
    },
    pauseTimer() {
      if (!this.sessionStartedAt) return;
      this.sessionElapsedMs += Date.now() - this.sessionStartedAt;
      this.sessionStartedAt = 0;
    },
    resumeTimer() {
      if (this.done || this.sessionStartedAt) return;
      this.sessionStartedAt = Date.now();
    },
    onKey(event) {
      if (isKeyboardEvidence(event)) this.keyboardAvailable = true;
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || isTypingTarget(event.target)) return;
      if (this.checkpointOpen) {
        if (this.leaving || this.limitReached || this.loading
            || this.askAiOpen || this.enjoyOpen || this.menuOpen || this.sheetOpen) return;
        const action = matchActionInBindings(event, this.controls.keyboard, STUDY_KEYBOARD_ACTIONS);
        if (action && !event.repeat && actionContinuesCheckpoint(action)) {
          event.preventDefault();
          this.continueAfterCheckpoint();
        }
        return;
      }
      if (this.done && !this.customMode && !this.leaving && !this.goalReachedOpen
          && !this.studyMoreOpen && !this.enjoyOpen) {
        const navAction = matchActionInBindings(event, this.controls.deckNavigationKeyboard, DECK_NAV_ACTIONS);
        const shouldDismiss = navAction === 'openOrStudy'
          || navAction === 'back'
          || event.key === 'Enter'
          || event.key === 'Escape';
        if (!event.repeat && shouldDismiss) {
          if (event.key === 'Enter' && event.target?.closest?.('button, a, [role="button"]')) return;
          if (this.doneEnteredAt && Date.now() - this.doneEnteredAt < 350) return;
          event.preventDefault();
          this.requestLeave();
        }
        return;
      }
      if (this.done || this.leaving || this.limitReached || this.loading || !this.current
          || this.askAiOpen || this.enjoyOpen || this.menuOpen || this.sheetOpen) return;
      const action = matchActionInBindings(event, this.controls.keyboard, STUDY_KEYBOARD_ACTIONS);
      if (!action) return;
      if (this.writing && action !== 'typeAnswer') return;
      if (action !== 'typeAnswer' && event.target?.closest?.('button, a, [role="button"]')) return;
      if (action === 'scrollUp' || action === 'scrollDown') {
        event.preventDefault();
        this.scrollCardSurface(action === 'scrollUp' ? -120 : 120);
        return;
      }
      if (event.repeat) return;
      if (this.dispatchStudyControlAction(action)) {
        event.preventDefault();
      }
    },
    onGamepadButton(buttonId, pressed) {
      if (this.done && !this.customMode) {
        if (!pressed || this.leaving || this.limitReached || this.loading
            || this.goalReachedOpen || this.studyMoreOpen || this.enjoyOpen
            || this.askAiOpen || this.menuOpen || this.sheetOpen) return;
        const navAction = deckNavGamepadActionForButton(
          this.controls.deckNavigationGamepad,
          this.controls.gamepad?.isEnabled,
          buttonId,
        );
        if (navAction !== 'openOrStudy' && navAction !== 'back') return;
        const now = Date.now();
        if (this.doneEnteredAt && now - this.doneEnteredAt < 350) return;
        if (now - this.lastGamepadActionAt < 200) return;
        this.lastGamepadActionAt = now;
        this.requestLeave();
        return;
      }
      const action = studyGamepadActionForButton(this.controls.gamepad, buttonId);
      if (!action) return;
      if (action === 'scrollUp' || action === 'scrollDown') {
        const dir = action === 'scrollUp' ? -1 : 1;
        if (pressed) this.startGamepadScroll(dir);
        else if (this.gamepadScrollDir === dir) this.stopGamepadScroll();
        return;
      }
      if (!pressed) return;
      if (this.checkpointOpen) {
        if (this.leaving || this.limitReached || this.loading
            || this.askAiOpen || this.enjoyOpen || this.menuOpen || this.sheetOpen || this.writing) return;
        const now = Date.now();
        if (now - this.lastGamepadActionAt < 200) return;
        if (actionContinuesCheckpoint(action)) {
          this.lastGamepadActionAt = now;
          this.continueAfterCheckpoint();
        }
        return;
      }
      if (this.done || this.leaving || this.limitReached || this.loading || !this.current
          || this.askAiOpen || this.enjoyOpen || this.menuOpen || this.sheetOpen || this.writing) return;
      const now = Date.now();
      if (now - this.lastGamepadActionAt < 200) return;
      if (this.dispatchStudyControlAction(action)) {
        this.lastGamepadActionAt = now;
      }
    },
    dispatchStudyControlAction(action) {
      if (action === 'showAnswer') {
        if (this.showAnswer) return false;
        this.reveal();
        return true;
      }
      if (action === 'showAnswerOrGood') {
        if (!this.showAnswer) this.reveal();
        else this.answer('GOOD');
        return true;
      }
      if (action === 'typeAnswer') {
        if (this.showAnswer) return false;
        this.toggleWriting();
        return true;
      }
      if (action === 'undo') {
        if (!this.canGoPrevious) return false;
        this.goPrevious();
        return true;
      }
      if (action === 'replayAudio') {
        return this.replayStudyAudio();
      }
      if (action === 'askAI') {
        if (!this.showAnswer) return false;
        this.askAiOpen = true;
        return true;
      }
      const grade = studyActionToGrade(action);
      if (grade) {
        if (!this.showAnswer) return false;
        this.answer(grade);
        return true;
      }
      return false;
    },
    replayStudyAudio() {
      const btn = this.$refs.cardFrame?.contentDocument?.querySelector?.('.play-pause-btn');
      if (!btn) return false;
      btn.click();
      return true;
    },
    scrollCardSurface(delta) {
      this.$refs.cardFrame?.contentWindow?.scrollBy?.({ top: delta, behavior: 'smooth' });
    },
    startGamepadScroll(dir) {
      this.stopGamepadScroll();
      if (this.done || this.leaving || this.loading || !this.current || this.checkpointOpen || this.menuOpen || this.sheetOpen) return;
      this.gamepadScrollDir = dir;
      this.scrollCardSurface(dir * 120);
      this.gamepadScrollTimer = setInterval(() => {
        if (this.done || this.leaving || this.checkpointOpen || this.menuOpen || this.sheetOpen) {
          this.stopGamepadScroll();
          return;
        }
        this.scrollCardSurface(dir * 120);
      }, 140);
    },
    stopGamepadScroll() {
      if (this.gamepadScrollTimer) {
        clearInterval(this.gamepadScrollTimer);
        this.gamepadScrollTimer = null;
      }
      this.gamepadScrollDir = 0;
    },
  },
};
</script>

<style scoped>
.study-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.study-shell > .container-xl {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding-bottom: 20px;
}
.top {
  --review-chrome-bg: #fff;
  --review-chrome-shadow: 0 1px 2px rgb(20 30 50 / 6%), 0 6px 20px rgb(20 30 50 / 7%);
  display: grid;
  grid-template-columns: minmax(92px, 1fr) minmax(0, 225px) minmax(92px, 1fr);
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  margin-bottom: 12px;
}
html[data-theme='dark'] .top {
  --review-chrome-bg: var(--card-bg);
  --slot-empty: color-mix(in srgb, var(--title) 30%, var(--review-chrome-bg));
  --review-chrome-shadow: 0 1px 2px rgb(0 0 0 / 20%), 0 6px 20px rgb(0 0 0 / 18%);
}
.top > .study-menu {
  justify-self: end;
}
.study-close {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--review-chrome-bg);
  box-shadow: var(--review-chrome-shadow);
  color: var(--title);
  cursor: pointer;
}
.study-close svg { width: 22px; height: 22px; }
.study-close:hover:not(:disabled) {
  background: var(--inset-bg);
}
.study-close:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 2px;
}
.study-close:disabled {
  opacity: 0.55;
  cursor: default;
}
.top-track {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 44px;
  padding: 0 clamp(8px, 4vw, 16px);
  border-radius: 999px;
  background: var(--review-chrome-bg);
  box-shadow: var(--review-chrome-shadow);
}
.timer-pill {
  grid-column: 1 / -1;
  justify-self: center;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--inset-bg);
  border: 1px solid var(--empty-bar);
  color: var(--title);
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  pointer-events: none;
}
.action-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 95;
  transform: translateX(-50%);
  padding: 10px 16px;
  border-radius: 12px;
  background: #0f172a;
  color: #fff;
  font-size: 0.92rem;
  font-weight: 650;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.28);
  pointer-events: none;
}
:global([data-theme='dark']) .action-toast {
  background: #f8fafc;
  color: #0f172a;
}
.last10 {
  display: flex;
  align-items: center;
  gap: clamp(2px, 1vw, 5px);
  width: 100%;
}
.slot {
  flex: 1;
  min-width: 0;
  height: 6px;
  border-radius: 999px;
  background: var(--slot-empty);
}
.slot.current {
  flex: 0 0 12%;
  height: 8px;
  background: var(--slot-current);
}
.slot.again { background: #F87171; }
.slot.hard { background: #FBBF24; }
.slot.good { background: #A3E635; }
.slot.easy { background: #38BDF8; }
.mix-bar {
  display: flex;
  width: 100%;
  max-width: 300px;
  height: 8px;
  min-width: 0;
  border-radius: 4px;
  overflow: hidden;
  background: var(--empty-bar);
}
.mix-seg { height: 100%; }
.mix-again { background: #F87171; }
.mix-hard { background: #FBBF24; }
.mix-good { background: #A3E635; }
.mix-easy { background: #38BDF8; }
.text-btn {
  flex: 0 0 auto;
  white-space: nowrap;
  background: none !important;
  color: var(--blue-button) !important;
  font-size: 1rem !important;
  padding: 0 !important;
  letter-spacing: 0 !important;
  font-weight: 600 !important;
}
.text-btn:hover { background: none !important; }
.text-btn:disabled { opacity: 0.55; cursor: default; }
.board {
  --write-field-bg: #e2e8f0;
  --write-active-bg: #0066d6;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
html[data-theme='dark'] .board {
  --write-field-bg: #334155;
  --write-active-bg: var(--blue-button);
}
.card-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--study-webview);
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
  border-radius: 24px;
  flex: 1 1 auto;
  min-height: 240px;
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.card-stage.is-new-card {
  border: 2px solid #5eead4;
  box-shadow: 0 6px 22px 0 rgba(13, 148, 136, 0.09), var(--card-shadow);
}
html[data-theme='dark'] .card-stage.is-new-card {
  border: 2px solid rgba(45, 212, 191, 0.48);
  box-shadow: 0 0 0 1px rgba(45, 212, 191, 0.08), var(--card-shadow);
}
.card-frame {
  flex: 1 1 auto;
  min-height: 0;
  margin: 16px 16px 24px;
  width: calc(100% - 32px);
  border: none;
  background: var(--study-webview);
  color-scheme: inherit;
}
.card-stage.has-new-card-banner .card-frame {
  margin-bottom: 10px;
}
.new-card-banner-slot {
  flex: 0 0 auto;
  display: flex;
  justify-content: center;
  padding: 0 16px 16px;
  max-height: 88px;
  overflow: hidden;
  pointer-events: none;
}
.new-card-banner {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  min-height: 46px;
  max-width: 100%;
  padding: 8px 12px 8px 15px;
  border-radius: 15px;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  color: #0f766e;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.new-card-seedling {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  color: #0d9488;
}
.new-card-text {
  line-height: 1.25;
}
.new-card-badge {
  flex: 0 0 auto;
  margin-left: 3px;
  padding: 4px 9px;
  border-radius: 999px;
  background: #ccfbf1;
  color: #115e59;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.045em;
  text-transform: uppercase;
}
html[data-theme='dark'] .new-card-banner {
  background: rgba(20, 184, 166, 0.12);
  border-color: rgba(45, 212, 191, 0.28);
  color: #5eead4;
}
html[data-theme='dark'] .new-card-seedling {
  color: #2dd4bf;
}
html[data-theme='dark'] .new-card-badge {
  background: rgba(20, 184, 166, 0.22);
  color: #99f6e4;
}
.new-card-toast-enter-active {
  transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    max-height 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    padding-bottom 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.new-card-toast-leave-active {
  transition: opacity 0.16s ease-in,
    transform 0.16s ease-in,
    max-height 0.16s ease-in,
    padding-bottom 0.16s ease-in;
}
.new-card-toast-enter-from,
.new-card-toast-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.985);
  max-height: 0;
  padding-bottom: 0;
}
.controls { flex: 0 0 auto; margin-top: 16px; }
.front-row {
  display: grid;
  grid-template-columns: minmax(6.5rem, auto) minmax(0, 1fr) minmax(6.5rem, auto);
  gap: 10px;
  align-items: stretch;
}
.tool-btn {
  position: relative;
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 64px;
  padding: 10px 8px !important;
  border-radius: 20px !important;
  border: 0 !important;
  background: color-mix(in srgb, var(--blue-button) 12%, transparent) !important;
  color: var(--blue-button) !important;
  font-size: 0.82rem !important;
  font-weight: 650 !important;
  letter-spacing: 0 !important;
  line-height: 1.15;
  text-align: center;
  cursor: pointer;
}
.tool-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--blue-button) 20%, transparent) !important;
}
.tool-btn:disabled {
  opacity: 0.38;
  cursor: default;
}
.tool-icon { width: 22px; height: 22px; }
.write-box {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 12px 12px;
  padding: 8px 8px 8px 16px;
  border-radius: 22px;
  background: var(--write-field-bg);
}
.write-box:focus-within {
  outline: 2px solid var(--blue-button);
  outline-offset: -2px;
}
.write-box textarea {
  flex: 1;
  width: 0;
  min-height: 24px;
  max-height: 120px;
  field-sizing: content;
  resize: none;
  border: 0;
  padding: 0;
  outline: none;
  background: transparent;
  color: var(--title);
  font-family: inherit;
  font-size: 1rem;
  line-height: 24px;
}
.write-box textarea::placeholder { color: var(--text); }
.write-send {
  flex: 0 0 34px;
  display: grid;
  place-items: center;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--blue-button);
  color: var(--button-text);
  cursor: pointer;
}
.write-send svg { width: 18px; height: 18px; }
.write-send:disabled { opacity: 0.35; cursor: default; }
.typed-overlay {
  max-height: 160px;
  overflow: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  padding: 12px 18px;
  border-radius: 0 0 24px 24px;
  background: var(--inset-bg);
  color: var(--title);
  font-size: 1.05rem;
  font-weight: 700;
  text-align: center;
}
.show-answer {
  position: relative;
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  background: var(--card-bg) !important;
  color: var(--title) !important;
  border: 1px solid var(--stat-icon) !important;
  border-radius: 999px !important;
  font-size: 1.05rem !important;
  font-weight: 600 !important;
  letter-spacing: 0 !important;
  padding: 14px 16px !important;
}
.show-answer:hover { background: var(--inset-bg) !important; }
.keycap {
  position: absolute;
  top: 8px;
  right: 10px;
  z-index: 1;
  padding: 0 9px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 2px 0 color-mix(in srgb, currentColor 16%, transparent);
  color: #202b3b;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 23px;
  pointer-events: none;
}
.write-btn[aria-pressed="true"] {
  background: var(--write-active-bg) !important;
  color: var(--button-text) !important;
}
.tool-btn .keycap,
.grade .keycap {
  top: 8px;
  right: 8px;
  padding: 0 7px;
}
.ask-ai-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 14px;
  min-height: 52px;
  background: var(--ask-ai-bg) !important;
  color: var(--ask-ai-text) !important;
  border: 1px solid var(--ask-ai-border) !important;
  border-radius: 20px !important;
  box-shadow: 0 4px 0 var(--ask-ai-border);
  font-size: 1.1rem !important;
  font-weight: 550 !important;
  letter-spacing: 0 !important;
  padding: 12px 20px !important;
  cursor: pointer;
  transform: translateY(0);
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.ask-ai-btn:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 var(--ask-ai-border);
}
.sparkle { width: 18px; height: 18px; fill: currentColor; }
.eye { width: 22px; height: 22px; }
.grades {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.grade-col {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 0;
}
.interval {
  height: 18px;
  margin-bottom: 6px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 18px;
}
.grade {
  position: relative;
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 68px;
  margin: 0 0 4px !important;
  padding: 10px 6px 12px !important;
  border-radius: 20px !important;
  border: 1px solid transparent !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  letter-spacing: 0 !important;
  transform: translateY(0);
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.grade:active {
  transform: translateY(4px);
}
.face {
  width: 20px;
  height: 20px;
  fill: currentColor;
  fill-rule: evenodd;
  stroke: none;
}
.grade.again {
  background: var(--grade-again-bg) !important;
  border-color: var(--grade-again-border) !important;
  color: var(--grade-again-text) !important;
  box-shadow: 0 4px 0 var(--grade-again-border);
}
.grade.again:active { box-shadow: 0 0 0 var(--grade-again-border); }
.grade.hard {
  background: var(--grade-hard-bg) !important;
  border-color: var(--grade-hard-border) !important;
  color: var(--grade-hard-text) !important;
  box-shadow: 0 4px 0 var(--grade-hard-border);
}
.grade.hard:active { box-shadow: 0 0 0 var(--grade-hard-border); }
.grade.good {
  background: var(--grade-good-bg) !important;
  border-color: var(--grade-good-border) !important;
  color: var(--grade-good-text) !important;
  box-shadow: 0 4px 0 var(--grade-good-border);
}
.grade.good:active { box-shadow: 0 0 0 var(--grade-good-border); }
.grade.easy {
  background: var(--grade-easy-bg) !important;
  border-color: var(--grade-easy-border) !important;
  color: var(--grade-easy-text) !important;
  box-shadow: 0 4px 0 var(--grade-easy-border);
}
.grade.easy:active { box-shadow: 0 0 0 var(--grade-easy-border); }
.done { text-align: center; padding: 64px 16px; }
.done h1 { margin-bottom: 12px; color: var(--title); }
.done p { color: var(--text); margin-bottom: 24px; }
.mopiq-btn {
  background: var(--blue-button) !important;
  color: var(--button-text) !important;
  border: none !important;
  border-radius: 50px !important;
  font-weight: 600 !important;
  padding: 12px 28px !important;
}
.error { color: var(--error); }
.save-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 12px;
  padding: 10px 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--error) 12%, var(--card-bg));
  color: var(--error);
  font-size: 0.92rem;
  font-weight: 600;
}
@media (max-width: 640px) {
  .top { grid-template-columns: minmax(44px, 1fr) minmax(0, 225px) minmax(44px, 1fr); }
  .new-card-banner {
    width: 100%;
  }
  .new-card-badge {
    margin-left: auto;
  }
  .front-row {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      "show show"
      "prev write";
  }
  .show-answer { grid-area: show; }
  .prev-btn { grid-area: prev; }
  .write-btn { grid-area: write; }
}
@media (max-width: 480px) {
  .grades { grid-template-columns: 1fr 1fr; gap: 12px 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .grade,
  .card-stage,
  .new-card-toast-enter-active,
  .new-card-toast-leave-active { transition: none; }
}
</style>

<style scoped>
.custom-results-shell { background:#e2e8f0; }
html[data-theme="dark"] .custom-results-shell { background:#1e293c; }
.custom-results-shell>.container-xl { padding:0; }
</style>
