<template>
  <!-- 1:1 Web port of iOS BOnboardingView.swift + PersonalizingLoading.swift (skipping iOS-only dailyNotifs) -->
  <div
    class="ob"
    :class="{
      'is-dark': currentTheme === 'dark',
      'is-reviews': currentPage === 'rateApp',
    }"
  >
    <!-- BOnboardingTopBar (shown once past letsGo and hidden on personalizedLoading) -->
    <header v-if="showsTopBar" class="ob-topbar">
      <div class="ob-topbar-inner">
        <button
          type="button"
          class="ob-back-btn"
          aria-label="Go back"
          @click="popPage"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div
          class="ob-progress-track"
          role="progressbar"
          :aria-valuenow="progressPercent"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Onboarding progress"
        >
          <div class="ob-progress-fill" :style="{ width: `${progressPercent}%` }"></div>
        </div>
      </div>
    </header>

    <!-- 1. letsGo (BOnboarding2View) -->
    <section v-if="currentPage === 'letsGo'" class="ob-hero-step">
      <div class="ob-hero-col">
        <h1 class="ob-giant-title">Let’s customize your learning experience</h1>
      </div>
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button type="button" class="ob-primary-btn" @click="pushNext">
            Let’s go
          </button>
        </div>
      </footer>
    </section>

    <!-- 2. whatsYourGoal (BWhatsYourGoalView — tap to advance) -->
    <main v-else-if="currentPage === 'whatsYourGoal'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap">What is your goal?</h1>

        <div class="ob-stack" role="list" aria-label="Study goal">
          <button
            v-for="opt in goalOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseGoal(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg, color: opt.iconColor }" aria-hidden="true">
              <TablerIcon class="ob-circle-tabler" :name="opt.iconKey" />
            </span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 3a. whatLanguage (BWhatLanguageView — I speak + I want to learn tap to advance) -->
    <main v-else-if="currentPage === 'whatLanguage'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap-sm">Pick your languages</h1>

        <div class="ob-lang-sections">
          <div class="ob-lang-group">
            <label class="ob-group-label" for="ob-native-select">I speak...</label>
            <div class="ob-grouped-card ob-select-wrap">
              <span class="ob-lang-flag" aria-hidden="true">{{ selectedNativeOption.icon }}</span>
              <select id="ob-native-select" v-model="draft.nativeLanguage" class="ob-select" aria-label="Native language">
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
            <p class="ob-group-label">I want to learn...</p>
            <div class="ob-grouped-card ob-grouped-list" role="list" aria-label="Language you want to learn">
              <button
                v-for="lang in languageOptions"
                :key="`learn-${lang.id}`"
                type="button"
                class="ob-lang-row"
                @click="chooseTargetLanguage(lang.id)"
              >
                <span class="ob-lang-flag" aria-hidden="true">{{ lang.icon }}</span>
                <span class="ob-lang-name">{{ lang.label }}</span>
                <svg class="ob-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 4a. howGoodIsYourLanguage (BHowGoodIsYourLanguageView — tap to advance) -->
    <main v-else-if="currentPage === 'howGoodIsYourLanguage'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap">How good is your target language?</h1>

        <div class="ob-stack" role="list" aria-label="Language proficiency">
          <button
            v-for="opt in languageLevelOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseLanguageLevel(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 5a. whyLearnLanguage (BWhyLearnLanguageView — multi-select + Continue) -->
    <section v-else-if="currentPage === 'whyLearnLanguage'" class="ob-step-shell">
      <main class="ob-scroll">
        <div class="ob-col">
          <p class="ob-accent">Personalising your Mopiq...</p>
          <h1 class="ob-title ob-title-gap-sm">Why do you want to learn it?</h1>

          <div class="ob-stack" role="group" aria-label="Language learning reasons">
            <button
              v-for="opt in whyLearnLanguageOptions"
              :key="opt.id"
              type="button"
              class="ob-row"
              :class="{ on: draft.whyLearnLanguage.includes(opt.id) }"
              :aria-pressed="draft.whyLearnLanguage.includes(opt.id)"
              @click="toggleArrayItem('whyLearnLanguage', opt.id)"
            >
              <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
              <span class="ob-row-copy">
                <strong>{{ opt.label }}</strong>
              </span>
              <span class="ob-radio-ic" aria-hidden="true">
                <svg v-if="draft.whyLearnLanguage.includes(opt.id)" viewBox="0 0 24 24">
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
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button
            type="button"
            class="ob-primary-btn"
            :disabled="draft.whyLearnLanguage.length === 0"
            @click="pushNext"
          >
            Continue
          </button>
        </div>
      </footer>
    </section>

    <!-- 3c. whatDoYouStudy (BWhatDoYouStudyView — tap to advance, Other branch) -->
    <main v-else-if="currentPage === 'whatDoYouStudy'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap">Which of these describe you best?</h1>

        <div class="ob-stack" role="list" aria-label="Study purpose">
          <button
            v-for="opt in studyPurposeOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseStudyPurpose(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 3b / 4c. whatExamTopic (BWhatExamTopicView — multi-select + Continue) -->
    <section v-else-if="currentPage === 'whatExamTopic'" class="ob-step-shell">
      <main class="ob-scroll">
        <div class="ob-col">
          <p class="ob-accent">Personalising your Mopiq...</p>
          <h1 class="ob-title ob-title-gap-sm">What do you want to study?</h1>

          <div class="ob-multi-stack" role="group" aria-label="Study subjects">
            <button
              v-for="topic in examTopicOptions"
              :key="topic.id"
              type="button"
              class="ob-multi-row"
              :class="{ on: draft.examTopics.includes(topic.id) }"
              :aria-pressed="draft.examTopics.includes(topic.id)"
              @click="toggleArrayItem('examTopics', topic.id)"
            >
              <span
                class="ob-multi-badge"
                :style="draft.examTopics.includes(topic.id)
                  ? undefined
                  : { background: topic.badgeBg, color: topic.iconColor }"
                aria-hidden="true"
              >
                <TablerIcon v-if="draft.examTopics.includes(topic.id)" class="ob-multi-check" name="check" />
                <TablerIcon v-else class="ob-multi-tabler" :name="topic.iconKey" />
              </span>
              <span class="ob-multi-label">{{ topic.label }}</span>
            </button>
          </div>
        </div>
      </main>
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button
            type="button"
            class="ob-primary-btn"
            :disabled="draft.examTopics.length === 0"
            @click="pushNext"
          >
            Continue
          </button>
        </div>
      </footer>
    </section>

    <!-- 4b / 3c. whereDoNotesComeFrom (BWhereDoNotesComeFromView — multi-select + Continue) -->
    <section v-else-if="currentPage === 'whereDoNotesComeFrom'" class="ob-step-shell">
      <main class="ob-scroll">
        <div class="ob-col">
          <p class="ob-accent">Personalising your Mopiq...</p>
          <h1 class="ob-title ob-title-gap-sm">Where do your notes come from?</h1>

          <div class="ob-multi-stack" role="group" aria-label="Note sources">
            <button
              v-for="src in noteSourceOptions"
              :key="src.id"
              type="button"
              class="ob-multi-row"
              :class="{ on: draft.noteSources.includes(src.id) }"
              :aria-pressed="draft.noteSources.includes(src.id)"
              @click="toggleArrayItem('noteSources', src.id)"
            >
              <span
                class="ob-multi-badge"
                :style="draft.noteSources.includes(src.id)
                  ? undefined
                  : { background: src.badgeBg, color: src.iconColor }"
                aria-hidden="true"
              >
                <TablerIcon v-if="draft.noteSources.includes(src.id)" class="ob-multi-check" name="check" />
                <TablerIcon v-else class="ob-multi-tabler" :name="src.iconKey" />
              </span>
              <span class="ob-multi-label">{{ src.label }}</span>
            </button>
          </div>
        </div>
      </main>
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button
            type="button"
            class="ob-primary-btn"
            :disabled="draft.noteSources.length === 0"
            @click="pushNext"
          >
            Continue
          </button>
        </div>
      </footer>
    </section>

    <!-- 5b. studyMaterialsToFlashcards (BStudyMaterialsToFlashcardsView) -->
    <OnboardingStudyMaterialsStep
      v-else-if="currentPage === 'studyMaterialsToFlashcards'"
      @continue="pushNext"
    />

    <!-- 6b. whoAreYou (BWhoAreYouView — tap to advance) -->
    <main v-else-if="currentPage === 'whoAreYou'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap">Which best describes you?</h1>

        <div class="ob-stack" role="list" aria-label="About you">
          <button
            v-for="opt in whoAreYouOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseWhoAreYou(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 6b-student. whereInSchool (BWhereInSchoolView — tap to advance) -->
    <main v-else-if="currentPage === 'whereInSchool'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap">Where are you in school?</h1>

        <div class="ob-stack" role="list" aria-label="School level">
          <button
            v-for="opt in whereInSchoolOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseWhereInSchool(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 7b. whatMotivatesYou (BMotivationView — multi-select + Continue) -->
    <section v-else-if="currentPage === 'whatMotivatesYou'" class="ob-step-shell">
      <main class="ob-scroll">
        <div class="ob-col">
          <p class="ob-accent">Personalising your Mopiq...</p>
          <h1 class="ob-title ob-title-gap-sm">What brings you to Mopiq?</h1>

          <div class="ob-multi-stack" role="group" aria-label="Study motivations">
            <button
              v-for="opt in motivationOptions"
              :key="opt.id"
              type="button"
              class="ob-multi-row"
              :class="{ on: draft.motivations.includes(opt.id) }"
              :aria-pressed="draft.motivations.includes(opt.id)"
              @click="toggleArrayItem('motivations', opt.id)"
            >
              <span
                class="ob-multi-badge"
                :style="draft.motivations.includes(opt.id)
                  ? undefined
                  : { background: opt.badgeBg, color: opt.iconColor }"
                aria-hidden="true"
              >
                <TablerIcon v-if="draft.motivations.includes(opt.id)" class="ob-multi-check" name="check" />
                <TablerIcon v-else class="ob-multi-tabler" :name="opt.iconKey" />
              </span>
              <span class="ob-multi-label">{{ opt.label }}</span>
            </button>
          </div>
        </div>
      </main>
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button
            type="button"
            class="ob-primary-btn"
            :disabled="draft.motivations.length === 0"
            @click="pushNext"
          >
            Continue
          </button>
        </div>
      </footer>
    </section>

    <!-- 8. resultsOverview (BResultsOverviewView) -->
    <OnboardingResultsStep
      v-else-if="currentPage === 'resultsOverview'"
      @continue="pushNext"
    />

    <!-- 9. goodCompany (BGoodCompanyView) -->
    <OnboardingGoodCompanyStep
      v-else-if="currentPage === 'goodCompany'"
      :user-count="formattedUserCount"
      :student-label="studentLabel"
      :is-language-path="isLanguagePath"
      @continue="pushNext"
    />

    <!-- 10. howMuchTimePerDay (BHowMuchTimePerDayView — tap to advance) -->
    <main v-else-if="currentPage === 'howMuchTimePerDay'" class="ob-scroll">
      <div class="ob-col">
        <p class="ob-accent">Personalising your Mopiq...</p>
        <h1 class="ob-title ob-title-gap-sm">How much time do you want to study per day?</h1>

        <div class="ob-stack" role="list" aria-label="Daily study goal">
          <button
            v-for="opt in dailyTimeOptions"
            :key="opt.id"
            type="button"
            class="ob-row"
            @click="chooseDailyTime(opt.id)"
          >
            <span class="ob-circle" :style="{ background: opt.circleBg }" aria-hidden="true">{{ opt.icon }}</span>
            <span class="ob-row-copy">
              <strong>{{ opt.label }}</strong>
              <small>{{ opt.sub }}</small>
            </span>
          </button>
        </div>
      </div>
    </main>

    <!-- 11. thanksForSharing (BThanksForSharingView — 2-tap reveal) -->
    <section v-else-if="currentPage === 'thanksForSharing'" class="ob-hero-step">
      <div class="ob-hero-col">
        <h1 class="ob-giant-title" :class="{ dimmed: showThanksSecondLine }">
          Noted, thanks for sharing!
        </h1>
        <p v-if="showThanksSecondLine" class="ob-giant-title ob-giant-second">
          We’ll adjust the app to suit you
        </p>
      </div>
      <footer class="ob-footer">
        <div class="ob-footer-inner">
          <button type="button" class="ob-primary-btn" @click="advanceThanks">
            Continue
          </button>
        </div>
      </footer>
    </section>

    <!-- 12. rateApp (BRateAppView — social proof reviews) -->
    <OnboardingReviewsStep
      v-else-if="currentPage === 'rateApp'"
      :student-label="studentLabel"
      :is-language-path="isLanguagePath"
      @continue="startPersonalizedLoading"
    />

    <!-- 13. personalizedLoading (PersonalizingLoading.swift) -->
    <OnboardingLoadingStep
      v-else-if="currentPage === 'personalizedLoading'"
      :save-done="saveDone"
      :error-message="errorMessage"
      @done="finishOnboarding"
      @retry="saveOnboardingToBackend"
    />
  </div>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { authReady, isLoggedIn } from '../auth/session';
import {
  getOnboardingCompletion,
  resolveOnboardingPageEntryRedirect,
} from '../onboarding/onboardingState';
import { fetchUserProfile } from '../api/mopiq';
import { isProfilePremium } from '../pricing/entitlements';
import { getTheme, subscribeTheme } from '../theme/theme';
import {
  DAILY_TIME_OPTIONS,
  EXAM_TOPIC_OPTIONS,
  GOAL_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  LANGUAGE_OPTIONS,
  MOTIVATION_OPTIONS,
  NOTE_SOURCE_OPTIONS,
  STUDY_PURPOSE_OPTIONS,
  WHERE_IN_SCHOOL_OPTIONS,
  WHO_ARE_YOU_OPTIONS,
  WHY_LEARN_LANGUAGE_OPTIONS,
  createOnboardingDraft,
  getFormattedUserCount,
  getStudentLabel,
  nextOnboardingPage,
  progressForOnboardingPage,
} from '../onboarding/onboardingDraft';
import { completeWebOnboarding } from '../onboarding/onboardingApi';
import TablerIcon from './TablerIcon.vue';
import OnboardingStudyMaterialsStep from './onboarding/OnboardingStudyMaterialsStep.vue';
import OnboardingResultsStep from './onboarding/OnboardingResultsStep.vue';
import OnboardingGoodCompanyStep from './onboarding/OnboardingGoodCompanyStep.vue';
import OnboardingReviewsStep from './onboarding/OnboardingReviewsStep.vue';
import OnboardingLoadingStep from './onboarding/OnboardingLoadingStep.vue';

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
  components: {
    TablerIcon,
    OnboardingStudyMaterialsStep,
    OnboardingResultsStep,
    OnboardingGoodCompanyStep,
    OnboardingReviewsStep,
    OnboardingLoadingStep,
  },
  data() {
    const draft = createOnboardingDraft();
    draft.nativeLanguage = detectBrowserNativeLanguage();
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      draft,
      currentPage: 'letsGo',
      pageStack: [],
      showThanksSecondLine: false,
      saveDone: false,
      saving: false,
      errorMessage: '',
      alreadyPlus: false,
      goalOptions: GOAL_OPTIONS,
      languageOptions: LANGUAGE_OPTIONS,
      languageLevelOptions: LANGUAGE_LEVEL_OPTIONS,
      whyLearnLanguageOptions: WHY_LEARN_LANGUAGE_OPTIONS,
      examTopicOptions: EXAM_TOPIC_OPTIONS,
      noteSourceOptions: NOTE_SOURCE_OPTIONS,
      studyPurposeOptions: STUDY_PURPOSE_OPTIONS,
      whoAreYouOptions: WHO_ARE_YOU_OPTIONS,
      whereInSchoolOptions: WHERE_IN_SCHOOL_OPTIONS,
      motivationOptions: MOTIVATION_OPTIONS,
      dailyTimeOptions: DAILY_TIME_OPTIONS,
    };
  },
  computed: {
    fromCheckout() {
      return this.$route.query.from === 'checkout';
    },
    showsTopBar() {
      return this.pageStack.length > 0 && this.currentPage !== 'personalizedLoading';
    },
    progressPercent() {
      return progressForOnboardingPage(this.currentPage);
    },
    isLanguagePath() {
      return this.draft.whatsYourGoal === 'goalLearnLanguages';
    },
    studentLabel() {
      return getStudentLabel(this.draft);
    },
    formattedUserCount() {
      const locale = typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-US';
      return getFormattedUserCount(this.draft, locale);
    },
    selectedNativeOption() {
      return this.languageOptions.find((l) => l.id === this.draft.nativeLanguage) || this.languageOptions[0];
    },
  },
  async mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });
    await authReady;
    if (!isLoggedIn()) return;
    const completion = await getOnboardingCompletion();
    const redirect = resolveOnboardingPageEntryRedirect(completion);
    if (redirect) {
      await this.$router.replace(redirect);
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
    scrollToTop() {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    },
    pushPage(page) {
      this.pageStack.push(this.currentPage);
      this.currentPage = page;
      if (page === 'thanksForSharing') {
        this.showThanksSecondLine = false;
      }
      this.scrollToTop();
    },
    pushNext() {
      const next = nextOnboardingPage(this.currentPage, this.draft, this.pageStack);
      this.pushPage(next);
    },
    popPage() {
      if (this.pageStack.length === 0) return;
      this.currentPage = this.pageStack.pop();
      this.errorMessage = '';
      this.scrollToTop();
    },
    chooseGoal(goalId) {
      this.draft.whatsYourGoal = goalId;
      this.pushNext();
    },
    chooseTargetLanguage(langId) {
      this.draft.whatLanguage = langId;
      this.pushNext();
    },
    chooseLanguageLevel(levelId) {
      this.draft.howGoodIsYourLanguage = levelId;
      this.pushNext();
    },
    chooseStudyPurpose(purposeId) {
      this.draft.studyPurpose = purposeId;
      this.pushNext();
    },
    chooseWhoAreYou(roleId) {
      this.draft.whoAreYou = roleId;
      this.pushNext();
    },
    chooseWhereInSchool(schoolId) {
      this.draft.whereInSchool = schoolId;
      this.pushNext();
    },
    chooseDailyTime(timeId) {
      this.draft.howMuchTimePerDay = timeId;
      this.pushNext();
    },
    toggleArrayItem(field, value) {
      const list = this.draft[field] || [];
      if (list.includes(value)) {
        this.draft[field] = list.filter((item) => item !== value);
      } else {
        this.draft[field] = [...list, value];
      }
    },
    advanceThanks() {
      if (!this.showThanksSecondLine) {
        this.showThanksSecondLine = true;
        return;
      }
      this.pushNext();
    },
    startPersonalizedLoading() {
      this.pushPage('personalizedLoading');
      void this.saveOnboardingToBackend();
    },
    async saveOnboardingToBackend() {
      if (this.saving || this.saveDone) return;
      this.saving = true;
      this.errorMessage = '';
      try {
        await completeWebOnboarding(this.draft, {
          isPremium: this.alreadyPlus || this.fromCheckout,
        });
        void trackProductEvent('onboarding_completed');
        this.saveDone = true;
      } catch (error) {
        this.errorMessage = error instanceof Error
          ? error.message
          : 'Could not save your preferences. Please try again.';
      } finally {
        this.saving = false;
      }
    },
    async finishOnboarding() {
      await this.$router.replace('/decks');
    },
  },
};
</script>

<style scoped>
/* Matches iOS BOnboardingView.swift palette (slate50900, whiteBackground, whiteSlate700, blueButton, blue50/cyan950, light-blue-slate-900) */
.ob {
  --ob-bg: #F8FAFC;
  --ob-reviews-bg: #CCE5F6;
  --ob-card: #FFFFFF;
  --ob-multi-card: #FFFFFF;
  --ob-title: #1E293D;
  --ob-text: #475569;
  --ob-muted: #64748B;
  --ob-blue: #0A7AFF;
  --ob-btn-fg: #FFFFFF;
  --ob-check-fg: #FFFFFF;
  --ob-selected-bg: #EFF6FF;
  --ob-selected-ring: rgba(10, 122, 255, 0.45);
  --ob-border: #E2E8F0;
  --ob-multi-border: #E2E8F0;
  --ob-track: rgba(148, 163, 184, 0.25);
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
.ob.is-reviews {
  background: var(--ob-reviews-bg);
}
.ob.is-dark,
:global(html[data-theme="dark"]) .ob {
  --ob-bg: #0F172A;
  --ob-reviews-bg: #0F172A;
  --ob-card: #1E293B;
  --ob-multi-card: #334155;
  --ob-title: #F1F5FA;
  --ob-text: #CBD5E1;
  --ob-muted: #94A3B8;
  --ob-blue: #67E8F9;
  --ob-btn-fg: #083344;
  --ob-check-fg: #083344;
  --ob-selected-bg: #083344;
  --ob-selected-ring: rgba(103, 232, 249, 0.5);
  --ob-border: #334155;
  --ob-multi-border: #64748B;
  --ob-track: rgba(148, 163, 184, 0.25);
  --ob-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  --ob-shadow-on: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.ob * { box-sizing: border-box; }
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
.ob.is-reviews .ob-topbar {
  background: var(--ob-reviews-bg);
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
  transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Shared step shell & column */
.ob-step-shell {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ob-scroll {
  flex: 1;
  padding: 20px 24px 32px;
}
.ob-col {
  max-width: 652px;
  margin: 0 auto;
}
.ob-accent {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ob-blue);
}
.ob :deep(.ob-title),
.ob-title {
  font-size: 28px;
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ob-title);
}
.ob-title { margin: 0; }
.ob-title-gap { margin: 0 0 36px; }
.ob-title-gap-sm { margin: 0 0 24px; }

/* letsGo & thanksForSharing giant text screens */
.ob-hero-step {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ob-hero-col {
  flex: 1;
  width: 100%;
  max-width: 652px;
  margin: 0 auto;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.ob-giant-title {
  font-size: clamp(38px, 6vw, 60px);
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ob-title);
  transition: color 0.3s ease;
}
.ob-giant-title.dimmed {
  color: #94A3B8;
}
.ob-giant-second {
  margin-top: 36px;
  animation: ob-reveal 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes ob-reveal {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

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
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease;
}
.ob-row:hover {
  border-color: color-mix(in srgb, var(--ob-blue) 28%, transparent);
}
.ob-row:active {
  transform: scale(0.995);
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
  font-size: 26px;
  line-height: 1;
  flex-shrink: 0;
}
.ob-circle :deep(.ob-circle-tabler) {
  width: 26px;
  height: 26px;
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
.ob-radio-ic {
  width: 22px;
  height: 22px;
  color: color-mix(in srgb, var(--ob-muted) 45%, transparent);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.ob-row.on .ob-radio-ic {
  color: var(--ob-blue);
}
.ob-radio-ic svg { width: 22px; height: 22px; }

/* BMultiSelectRow (single-column iOS stack matching BWhatExamTopicView / BWhereDoNotesComeFromView / BMotivationView) */
.ob-multi-stack {
  display: grid;
  gap: 12px;
}
.ob-multi-row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px;
  border-radius: 20px;
  border: 1.5px solid var(--ob-multi-border);
  background: var(--ob-multi-card);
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
  flex-shrink: 0;
}
.ob-multi-row.on .ob-multi-badge {
  background: var(--ob-blue);
  color: var(--ob-btn-fg);
}
.ob-multi-badge :deep(.ob-multi-check) {
  width: 17px;
  height: 17px;
  stroke-width: 2.6;
}
.ob-multi-badge :deep(.ob-multi-tabler) {
  width: 19px;
  height: 19px;
}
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
  padding: 14px 16px;
  border: 0;
  background: transparent;
  text-align: left;
  position: relative;
  transition: background-color 0.12s ease;
}
.ob-lang-row:hover {
  background: color-mix(in srgb, var(--ob-blue) 8%, transparent);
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

/* Fixed bottom NewStandardButton (shared with child step components via :deep) */
.ob :deep(.ob-footer),
.ob-footer {
  position: sticky;
  bottom: 0;
  background: linear-gradient(to top, var(--ob-bg) 82%, transparent);
  padding: 14px 24px 24px;
}
.ob.is-reviews :deep(.ob-footer) {
  background: linear-gradient(to top, var(--ob-reviews-bg) 82%, transparent);
}
.ob :deep(.ob-footer-inner),
.ob-footer-inner {
  max-width: 652px;
  margin: 0 auto;
}
.ob :deep(.ob-primary-btn),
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
.ob :deep(.ob-primary-btn:hover:not(:disabled)),
.ob-primary-btn:hover:not(:disabled) { opacity: 0.92; }
.ob :deep(.ob-primary-btn:active:not(:disabled)),
.ob-primary-btn:active:not(:disabled) { transform: scale(0.99); }
.ob :deep(.ob-primary-btn:disabled),
.ob-primary-btn:disabled { opacity: 0.45; }

@media (max-width: 640px) {
  .ob-topbar-inner { padding: 12px 16px 10px; }
  .ob-scroll { padding: 16px 16px 28px; }
  .ob :deep(.ob-footer),
  .ob-footer { padding: 12px 16px 20px; }
  .ob :deep(.ob-title),
  .ob-title { font-size: 25px; }
}
</style>
