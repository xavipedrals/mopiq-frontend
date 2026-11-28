<template>
  <!-- Ported from iPad/iOS BOnboardingView.swift (BOnboardingTopBar, BIconOptionRow, BMultiSelectRow, BWhatLanguageView, BTimeOptionRow) -->
  <div class="ob" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="ob-topbar">
      <div class="ob-topbar-inner">
        <button
          v-if="stepIndex > 0"
          type="button"
          class="ob-back-btn"
          aria-label="Go back"
          :disabled="submitting"
          @click="goBack"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div v-else class="ob-brand-mark" aria-hidden="true">
          <img src="/logo-small.svg" alt="" width="28" height="21">
        </div>

        <div class="ob-progress-track" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100" aria-label="Onboarding progress">
          <div class="ob-progress-fill" :style="{ width: `${progressPercent}%` }"></div>
        </div>
      </div>
    </header>

    <main class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">{{ currentAccent }}</p>
        <h1 class="ob-title">{{ currentTitle }}</h1>
        <p v-if="currentSubtitle" class="ob-sub">{{ currentSubtitle }}</p>

        <p v-if="errorMessage" class="ob-error" role="alert">{{ errorMessage }}</p>

        <!-- Step 1: Goal (BWhatsYourGoalView / BIconOptionRow) -->
        <div v-if="currentStep === 'goal'" class="ob-stack" role="radiogroup" aria-label="Study goal">
          <button
            v-for="opt in goalOptions"
            :key="opt.id"
            type="button"
            role="radio"
            class="ob-row"
            :class="{ on: draft.whatsYourGoal === opt.id }"
            :aria-checked="draft.whatsYourGoal === opt.id"
            @click="selectGoal(opt.id)"
          >
            <span class="ob-circle" :style="{ background: currentTheme === 'dark' ? opt.circleBgDark : opt.circleBg }" aria-hidden="true">
              {{ opt.icon }}
            </span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
              <small>{{ opt.sub }}</small>
            </span>
            <span class="ob-radio-ic" aria-hidden="true">
              <svg v-if="draft.whatsYourGoal === opt.id" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-check-fg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
          </button>
        </div>

        <!-- Step 2a: Languages (BWhatLanguageView — I speak + I want to learn grouped cards) -->
        <div v-else-if="currentStep === 'languages'" class="ob-lang-sections">
          <div class="ob-lang-group">
            <label class="ob-group-label" for="ob-native-select">I speak</label>
            <div class="ob-grouped-card ob-select-wrap">
              <span class="ob-lang-flag" aria-hidden="true">{{ selectedNativeOption.icon }}</span>
              <select id="ob-native-select" v-model="draft.nativeLanguage" class="ob-select" aria-label="Your native language">
                <option v-for="lang in languageOptions" :key="`native-${lang.id}`" :value="lang.id">
                  {{ lang.label }}
                </option>
              </select>
              <svg class="ob-chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
          </div>

          <div class="ob-lang-group">
            <p class="ob-group-label">I want to learn</p>
            <div class="ob-grouped-card ob-grouped-list" role="radiogroup" aria-label="Language you are learning">
              <button
                v-for="lang in languageOptions"
                :key="`learn-${lang.id}`"
                type="button"
                role="radio"
                class="ob-lang-row"
                :class="{ on: draft.whatLanguage === lang.id }"
                :aria-checked="draft.whatLanguage === lang.id"
                @click="draft.whatLanguage = lang.id"
              >
                <span class="ob-lang-flag" aria-hidden="true">{{ lang.icon }}</span>
                <span class="ob-lang-name">{{ lang.label }}</span>
                <span class="ob-radio-ic" aria-hidden="true">
                  <svg v-if="draft.whatLanguage === lang.id" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="currentColor" />
                    <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-check-fg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <svg v-else class="ob-chevron" viewBox="0 0 24 24">
                    <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- Step 3a: Language level (BHowGoodIsYourLanguageView) -->
        <div v-else-if="currentStep === 'languageLevel'" class="ob-stack" role="radiogroup" aria-label="Language level">
          <button
            v-for="opt in languageLevelOptions"
            :key="opt.id"
            type="button"
            role="radio"
            class="ob-row"
            :class="{ on: draft.howGoodIsYourLanguage === opt.id }"
            :aria-checked="draft.howGoodIsYourLanguage === opt.id"
            @click="draft.howGoodIsYourLanguage = opt.id"
          >
            <span class="ob-circle ob-circle-neutral" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
              <small>{{ opt.sub }}</small>
            </span>
            <span class="ob-radio-ic" aria-hidden="true">
              <svg v-if="draft.howGoodIsYourLanguage === opt.id" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-check-fg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
          </button>
        </div>

        <!-- Step 2b: Exam / study topics (BWhatExamTopicView / BMultiSelectRow) -->
        <div v-else-if="currentStep === 'topics'" class="ob-multi-grid" role="group" aria-label="Study subjects">
          <button
            v-for="topic in examTopicOptions"
            :key="topic.id"
            type="button"
            class="ob-multi-row"
            :class="{ on: draft.examTopics.includes(topic.id) }"
            :aria-pressed="draft.examTopics.includes(topic.id)"
            @click="toggleTopic(topic.id)"
          >
            <span
              class="ob-multi-badge"
              :style="draft.examTopics.includes(topic.id)
                ? undefined
                : { background: currentTheme === 'dark' ? topic.badgeBgDark : topic.badgeBg }"
              aria-hidden="true"
            >
              <svg v-if="draft.examTopics.includes(topic.id)" viewBox="0 0 24 24">
                <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <template v-else>{{ topic.icon }}</template>
            </span>
            <span class="ob-multi-label">{{ topic.label }}</span>
          </button>
        </div>

        <!-- Step 3b: Role (BWhoAreYouView / BIconOptionRow) -->
        <div v-else-if="currentStep === 'role'" class="ob-stack" role="radiogroup" aria-label="About you">
          <button
            v-for="opt in activeRoleOptions"
            :key="opt.id"
            type="button"
            role="radio"
            class="ob-row"
            :class="{ on: draft.whoAreYou === opt.id }"
            :aria-checked="draft.whoAreYou === opt.id"
            @click="draft.whoAreYou = opt.id"
          >
            <span class="ob-circle" :style="{ background: currentTheme === 'dark' ? opt.circleBgDark : opt.circleBg }" aria-hidden="true">
              {{ opt.icon }}
            </span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
              <small v-if="opt.sub">{{ opt.sub }}</small>
            </span>
            <span class="ob-radio-ic" aria-hidden="true">
              <svg v-if="draft.whoAreYou === opt.id" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-check-fg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
          </button>
        </div>

        <!-- Step 4: Daily time objective (BHowMuchTimePerDayView / BTimeOptionRow) -->
        <div v-else-if="currentStep === 'dailyTime'" class="ob-stack" role="radiogroup" aria-label="Daily study goal">
          <button
            v-for="opt in dailyTimeOptions"
            :key="opt.id"
            type="button"
            role="radio"
            class="ob-row"
            :class="{ on: draft.howMuchTimePerDay === opt.id }"
            :aria-checked="draft.howMuchTimePerDay === opt.id"
            @click="draft.howMuchTimePerDay = opt.id"
          >
            <span class="ob-circle" :style="{ background: currentTheme === 'dark' ? opt.circleBgDark : opt.circleBg }" aria-hidden="true">
              {{ opt.icon }}
            </span>
            <span class="ob-row-copy">
              <strong>
                {{ opt.label }}
                <span v-if="opt.badge" class="ob-pop-tag">{{ opt.badge }}</span>
              </strong>
              <small>{{ opt.sub }}</small>
            </span>
            <span class="ob-radio-ic" aria-hidden="true">
              <svg v-if="draft.howMuchTimePerDay === opt.id" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-check-fg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- Fixed bottom Continue button (NewStandardButton .defaultRoundConfig, maxWidth: 700) -->
    <footer class="ob-footer">
      <div class="ob-footer-inner">
        <button
          type="button"
          class="ob-primary-btn"
          :disabled="!canContinue || submitting"
          @click="nextOrFinish"
        >
          <template v-if="submitting">Saving your study plan…</template>
          <template v-else-if="isLastStep">Finish &amp; start studying</template>
          <template v-else>Continue</template>
        </button>

        <p v-if="isLastStep && !fromCheckout && !alreadyPlus && pricingEnabled" class="ob-soft-link">
          Want unlimited daily cards?
          <router-link to="/pricing">Explore Mopiq Plus</router-link>
        </p>
      </div>
    </footer>
  </div>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { authReady, getOnboardingCompletion, isLoggedIn } from '../auth/session';
import { fetchUserProfile } from '../api/mopiq';
import { isProfilePremium } from '../pricing/entitlements';
import { loadWebPricingEnabled } from '../pricing/visibility';
import { getTheme, subscribeTheme } from '../theme/theme';
import {
  DAILY_TIME_OPTIONS,
  EXAM_TOPIC_OPTIONS,
  GOAL_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  LANGUAGE_OPTIONS,
  OTHER_ROLE_OPTIONS,
  WHO_ARE_YOU_OPTIONS,
  createOnboardingDraft,
  isStepValid,
  stepsForGoal,
} from '../onboarding/onboardingDraft';
import { completeWebOnboarding } from '../onboarding/onboardingApi';

const BROWSER_NATIVE_MAP = {
  es: 'languageSpanish',
  ja: 'languageJapanese',
  fr: 'languageFrench',
  pt: 'languagePortuguese',
  de: 'languageGerman',
  it: 'languageItalian',
  ko: 'languageKorean',
  ru: 'languageRussian',
  zh: 'languageChinese',
  ar: 'languageArabic',
  he: 'languageHebrew',
};

function detectBrowserNativeLanguage() {
  const raw = (typeof navigator !== 'undefined' && navigator.language) ? navigator.language.slice(0, 2).toLowerCase() : 'en';
  return BROWSER_NATIVE_MAP[raw] || 'languageEnglish';
}

export default {
  name: 'OnboardingPage',
  data() {
    const draft = createOnboardingDraft();
    draft.nativeLanguage = detectBrowserNativeLanguage();
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      draft,
      stepIndex: 0,
      submitting: false,
      errorMessage: '',
      alreadyPlus: false,
      pricingEnabled: false,
      goalOptions: GOAL_OPTIONS,
      languageOptions: LANGUAGE_OPTIONS,
      languageLevelOptions: LANGUAGE_LEVEL_OPTIONS,
      examTopicOptions: EXAM_TOPIC_OPTIONS,
      dailyTimeOptions: DAILY_TIME_OPTIONS,
    };
  },
  computed: {
    fromCheckout() {
      return this.$route.query.from === 'checkout';
    },
    steps() {
      return stepsForGoal(this.draft.whatsYourGoal);
    },
    currentStep() {
      return this.steps[this.stepIndex] || 'goal';
    },
    isLastStep() {
      return this.stepIndex === this.steps.length - 1;
    },
    progressPercent() {
      return Math.round(((this.stepIndex + 1) / this.steps.length) * 100);
    },
    canContinue() {
      return isStepValid(this.currentStep, this.draft);
    },
    activeRoleOptions() {
      return this.draft.whatsYourGoal === 'goalOther' ? OTHER_ROLE_OPTIONS : WHO_ARE_YOU_OPTIONS;
    },
    selectedNativeOption() {
      return this.languageOptions.find((l) => l.id === this.draft.nativeLanguage) || this.languageOptions[0];
    },
    currentAccent() {
      if (this.fromCheckout) return 'Personalizing your Plus account';
      return 'Personalizing your experience';
    },
    currentTitle() {
      switch (this.currentStep) {
        case 'goal':
          return 'What brings you to Mopiq?';
        case 'languages':
          return 'Which language do you want to learn?';
        case 'languageLevel':
          return 'What’s your current level?';
        case 'topics':
          return 'What are you studying?';
        case 'role':
          return 'Tell us a bit about you';
        case 'dailyTime':
          return 'Set your daily study goal';
        default:
          return 'Personalizing your experience';
      }
    },
    currentSubtitle() {
      switch (this.currentStep) {
        case 'topics':
          return 'Select one or more subjects.';
        case 'dailyTime':
          return 'You can change your daily goal anytime in Settings.';
        default:
          return '';
      }
    },
  },
  async mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });
    void loadWebPricingEnabled().then((enabled) => {
      this.pricingEnabled = enabled;
    });
    await authReady;
    if (!isLoggedIn()) return;
    const completion = await getOnboardingCompletion();
    if (completion === true) {
      await this.$router.replace('/decks');
      return;
    }
    try {
      const profile = await fetchUserProfile();
      this.alreadyPlus = isProfilePremium(profile);
    } catch {
      this.alreadyPlus = this.fromCheckout;
    }
  },
  beforeUnmount() {
    if (this.unsubscribeTheme) this.unsubscribeTheme();
  },
  methods: {
    selectGoal(goalId) {
      this.draft.whatsYourGoal = goalId;
      this.errorMessage = '';
    },
    toggleTopic(topicId) {
      const idx = this.draft.examTopics.indexOf(topicId);
      if (idx === -1) {
        this.draft.examTopics = [...this.draft.examTopics, topicId];
      } else {
        this.draft.examTopics = this.draft.examTopics.filter((id) => id !== topicId);
      }
      this.errorMessage = '';
    },
    goBack() {
      if (this.stepIndex > 0) {
        this.stepIndex -= 1;
        this.errorMessage = '';
      }
    },
    async nextOrFinish() {
      if (!this.canContinue || this.submitting) return;
      this.errorMessage = '';
      if (!this.isLastStep) {
        this.stepIndex += 1;
        return;
      }
      this.submitting = true;
      try {
        await completeWebOnboarding(this.draft, {
          isPremium: this.alreadyPlus || this.fromCheckout,
        });
        void trackProductEvent('onboarding_completed');
        await this.$router.replace('/decks');
      } catch (error) {
        this.errorMessage = error instanceof Error
          ? error.message
          : 'Could not save your preferences. Please try again.';
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style scoped>
/* Matches iPad/iOS BOnboardingView.swift palette (slate50900, whiteBackground, whiteSlate700, blueButton, blue50/cyan950) */
.ob {
  --ob-bg: #F8FAFC;
  --ob-card: #FFFFFF;
  --ob-title: #1E293D;
  --ob-text: #475569;
  --ob-muted: #64748B;
  --ob-blue: #0A7AFF;
  --ob-btn-fg: #FFFFFF;
  --ob-check-fg: #FFFFFF;
  --ob-selected-bg: #EFF6FF;
  --ob-selected-ring: rgba(10, 122, 255, 0.45);
  --ob-border: #E2E8F0;
  --ob-track: rgba(148, 163, 184, 0.25);
  --ob-neutral-circle: #F1F5F9;
  --ob-shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.03);
  --ob-shadow-on: 0 2px 8px rgba(0, 0, 0, 0.03), 0 1px 2px rgba(0, 0, 0, 0.03);

  min-height: 100vh;
  background: var(--ob-bg);
  color: var(--ob-title);
  font: 16px/1.45 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
}
.ob.is-dark {
  --ob-bg: #0F172A;
  --ob-card: #1E293B;
  --ob-title: #F1F5FA;
  --ob-text: #CBD5E1;
  --ob-muted: #94A3B8;
  --ob-blue: #67E8F9;
  --ob-btn-fg: #083344;
  --ob-check-fg: #083344;
  --ob-selected-bg: #083344;
  --ob-selected-ring: rgba(103, 232, 249, 0.5);
  --ob-border: #334155;
  --ob-track: rgba(148, 163, 184, 0.25);
  --ob-neutral-circle: #334155;
  --ob-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  --ob-shadow-on: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.ob * { box-sizing: border-box; }
.ob :where(h1, p) { margin: 0; }
.ob :where(button) { font: inherit; color: inherit; cursor: pointer; }
.ob :where(button):disabled { cursor: default; }
.ob :focus-visible { outline: 2.5px solid var(--ob-blue); outline-offset: 2px; border-radius: 14px; }

/* BOnboardingTopBar */
.ob-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--ob-bg);
}
.ob-topbar-inner {
  max-width: 700px;
  margin: 0 auto;
  padding: 14px 24px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.ob-back-btn {
  width: 34px;
  height: 34px;
  border: 0;
  background: transparent;
  color: var(--ob-blue);
  display: grid;
  place-items: center;
  padding: 0;
  border-radius: 10px;
  flex-shrink: 0;
}
.ob-back-btn:hover { background: color-mix(in srgb, var(--ob-blue) 10%, transparent); }
.ob-back-btn svg { width: 20px; height: 20px; }
.ob-brand-mark {
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.ob-progress-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: var(--ob-track);
  overflow: hidden;
}
.ob-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--ob-blue);
  transition: width 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Main iPad-width centered column (maxWidth: 700) */
.ob-scroll {
  flex: 1;
  padding: 20px 24px 32px;
}
.ob-col {
  max-width: 652px;
  margin: 0 auto;
}
.ob-accent {
  font-size: 15px;
  font-weight: 600;
  color: var(--ob-blue);
  margin-bottom: 8px;
}
.ob-title {
  font-size: 28px;
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ob-title);
  margin-bottom: 8px;
}
.ob-sub {
  font-size: 15px;
  color: var(--ob-muted);
  margin-bottom: 24px;
}
.ob-title:not(:has(+ .ob-sub)) {
  margin-bottom: 32px;
}
.ob-error {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #FEE2E2;
  color: #B91C1C;
  font-size: 14px;
  font-weight: 600;
}
.ob.is-dark .ob-error { background: rgba(239, 68, 68, 0.18); color: #FCA5A5; }

/* BIconOptionRow / BTimeOptionRow */
.ob-stack {
  display: grid;
  gap: 12px;
}
.ob-row {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px;
  border-radius: 20px;
  border: 1.5px solid transparent;
  background: var(--ob-card);
  box-shadow: var(--ob-shadow);
  text-align: left;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.ob-row:hover {
  border-color: color-mix(in srgb, var(--ob-blue) 28%, transparent);
}
.ob-row.on {
  background: var(--ob-selected-bg);
  border-color: var(--ob-selected-ring);
  box-shadow: var(--ob-shadow-on);
}
.ob-circle {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 25px;
  line-height: 1;
  flex-shrink: 0;
}
.ob-circle-neutral {
  background: var(--ob-neutral-circle);
}
.ob-row-copy {
  flex: 1;
  min-width: 0;
}
.ob-row-copy strong {
  display: block;
  font-size: 17px;
  font-weight: 600;
  color: var(--ob-title);
  line-height: 1.28;
}
.ob-row-copy small {
  display: block;
  font-size: 15px;
  color: var(--ob-muted);
  margin-top: 3px;
}
.ob-pop-tag {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ob-blue) 14%, transparent);
  color: var(--ob-blue);
  font-size: 12px;
  font-weight: 700;
  vertical-align: 1px;
}
.ob-radio-ic {
  width: 22px;
  height: 22px;
  color: color-mix(in srgb, var(--ob-muted) 45%, transparent);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.ob-row.on .ob-radio-ic,
.ob-lang-row.on .ob-radio-ic {
  color: var(--ob-blue);
}
.ob-radio-ic svg { width: 22px; height: 22px; }

/* BMultiSelectRow (BWhatExamTopicView) */
.ob-multi-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.ob-multi-row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 15px 16px;
  border-radius: 20px;
  border: 1.5px solid var(--ob-border);
  background: var(--ob-card);
  text-align: left;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.ob-multi-row:hover {
  border-color: color-mix(in srgb, var(--ob-blue) 45%, transparent);
}
.ob-multi-row.on {
  background: var(--ob-selected-bg);
  border-color: var(--ob-blue);
}
.ob-multi-badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 17px;
  line-height: 1;
  flex-shrink: 0;
}
.ob-multi-row.on .ob-multi-badge {
  background: var(--ob-blue);
  color: var(--ob-btn-fg);
}
.ob-multi-badge svg { width: 16px; height: 16px; }
.ob-multi-label {
  font-size: 16px;
  font-weight: 500;
  color: var(--ob-title);
}

/* BWhatLanguageView grouped iOS cards */
.ob-lang-sections {
  display: grid;
  gap: 24px;
}
.ob-group-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--ob-muted);
  padding: 0 4px 8px;
}
.ob-grouped-card {
  background: var(--ob-card);
  border-radius: 16px;
  box-shadow: var(--ob-shadow);
  overflow: hidden;
}
.ob-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 16px;
}
.ob-select {
  flex: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--ob-title);
  font: 500 17px/1.3 -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
  padding: 15px 28px 15px 12px;
  cursor: pointer;
}
.ob-grouped-list {
  display: flex;
  flex-direction: column;
}
.ob-lang-row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 13px 16px;
  border: 0;
  background: transparent;
  text-align: left;
  position: relative;
}
.ob-lang-row + .ob-lang-row::before {
  content: "";
  position: absolute;
  top: 0;
  left: 64px;
  right: 0;
  height: 1px;
  background: var(--ob-border);
}
.ob-lang-row.on {
  background: var(--ob-selected-bg);
}
.ob-lang-flag {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 24px;
  line-height: 1;
  flex-shrink: 0;
}
.ob-lang-name {
  flex: 1;
  font-size: 17px;
  font-weight: 500;
  color: var(--ob-title);
}
.ob-chevron {
  width: 16px;
  height: 16px;
  color: color-mix(in srgb, var(--ob-muted) 60%, transparent);
  flex-shrink: 0;
}

/* Fixed bottom NewStandardButton */
.ob-footer {
  position: sticky;
  bottom: 0;
  background: linear-gradient(to top, var(--ob-bg) 82%, transparent);
  padding: 16px 24px 24px;
}
.ob-footer-inner {
  max-width: 652px;
  margin: 0 auto;
}
.ob-primary-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 54px;
  border: 0;
  border-radius: 999px;
  background: var(--ob-blue);
  color: var(--ob-btn-fg);
  font-size: 17px;
  font-weight: 650;
  transition: opacity 0.15s ease, transform 0.12s ease;
}
.ob-primary-btn:hover:not(:disabled) { opacity: 0.92; }
.ob-primary-btn:active:not(:disabled) { transform: scale(0.99); }
.ob-primary-btn:disabled { opacity: 0.45; }
.ob-soft-link {
  margin-top: 12px;
  text-align: center;
  font-size: 14px;
  color: var(--ob-muted);
}
.ob-soft-link a {
  color: var(--ob-blue);
  font-weight: 600;
  text-decoration: none;
}
.ob-soft-link a:hover { text-decoration: underline; }

@media (max-width: 640px) {
  .ob-topbar-inner { padding: 12px 16px 10px; }
  .ob-scroll { padding: 16px 16px 28px; }
  .ob-footer { padding: 12px 16px 20px; }
  .ob-title { font-size: 25px; }
  .ob-multi-grid { grid-template-columns: 1fr; }
}
</style>
