/**
 * Full Web onboarding questionnaire state machine, copy, and payload mappers.
 * 1:1 port of iOS BOnboardingView.swift + PersonalizingLoading.swift (skipping iOS-only dailyNotifs).
 * Preserves exact upsert_onboarding_stats + profile-sync backend contracts.
 */

export const GOAL_OPTIONS = [
  { id: 'goalLearnLanguages', iconKey: 'language', label: 'Learn languages', circleBg: '#BAE6FD', iconColor: '#0EA5E9' },
  { id: 'goalPassExam', iconKey: 'school', label: 'Pass an exam', circleBg: '#BBF7D0', iconColor: '#22C55E' },
  { id: 'goalOther', iconKey: 'world', label: 'Other', circleBg: '#FDE68A', iconColor: '#F59E0B' },
];

export const LANGUAGE_OPTIONS = [
  { id: 'languageEnglish', icon: '🇬🇧', label: 'English' },
  { id: 'languageSpanish', icon: '🇪🇸', label: 'Spanish' },
  { id: 'languageJapanese', icon: '🇯🇵', label: 'Japanese' },
  { id: 'languageFrench', icon: '🇫🇷', label: 'French' },
  { id: 'languagePortuguese', icon: '🇧🇷', label: 'Portuguese' },
  { id: 'languageGerman', icon: '🇩🇪', label: 'German' },
  { id: 'languageItalian', icon: '🇮🇹', label: 'Italian' },
  { id: 'languageKorean', icon: '🇰🇷', label: 'Korean' },
  { id: 'languageRussian', icon: '🇷🇺', label: 'Russian' },
  { id: 'languageChinese', icon: '🇨🇳', label: 'Chinese' },
  { id: 'languageArabic', icon: '🇸🇦', label: 'Arabic' },
  { id: 'languageHebrew', icon: '🇮🇱', label: 'Hebrew' },
  { id: 'languageOther', icon: '🌍', label: 'Other' },
];

export const LANGUAGE_LEVEL_OPTIONS = [
  { id: 'beginner', icon: '🌱', label: 'Total beginner', circleBg: '#FECACA' },
  { id: 'elementary', icon: '📖', label: 'I know some basics', circleBg: '#FED7AA' },
  { id: 'intermediate', icon: '💬', label: 'I can hold simple conversations', circleBg: '#FEF08A' },
  { id: 'upperIntermediate', icon: '🗣️', label: "I'm fairly comfortable", circleBg: '#D9F99D' },
  { id: 'advanced', icon: '🏆', label: 'Very fluent / Near-native', circleBg: '#BBF7D0' },
];

export const WHY_LEARN_LANGUAGE_OPTIONS = [
  { id: 'travel', icon: '✈️', label: 'Travel and exploration', circleBg: '#DBEAFE' },
  { id: 'career', icon: '💼', label: 'Career and work', circleBg: '#DBEAFE' },
  { id: 'connect', icon: '💬', label: 'Connect with people', circleBg: '#DBEAFE' },
  { id: 'school', icon: '📚', label: 'School or university', circleBg: '#DBEAFE' },
  { id: 'culture', icon: '🎬', label: 'Culture and entertainment', circleBg: '#DBEAFE' },
  { id: 'challenge', icon: '🧠', label: 'Personal challenge', circleBg: '#DBEAFE' },
];

export const EXAM_TOPIC_OPTIONS = [
  { id: 'medicalScience', iconKey: 'stethoscope', label: 'Medical Science', badgeBg: '#BAE6FD', iconColor: '#0EA5E9' },
  { id: 'engineering', iconKey: 'settings', label: 'Engineering', badgeBg: '#BFDBFE', iconColor: '#3B82F6' },
  { id: 'computerScience', iconKey: 'deviceLaptop', label: 'Computer Science', badgeBg: '#99F6E4', iconColor: '#14B8A6' },
  { id: 'maths', iconKey: 'mathFunction', label: 'Maths', badgeBg: '#A7F3D0', iconColor: '#10B981' },
  { id: 'law', iconKey: 'buildingBank', label: 'Law', badgeBg: '#BBF7D0', iconColor: '#22C55E' },
  { id: 'history', iconKey: 'script', label: 'History', badgeBg: '#D9F99D', iconColor: '#84CC16' },
  { id: 'geography', iconKey: 'world', label: 'Geography', badgeBg: '#FEF08A', iconColor: '#EAB308' },
  { id: 'physics', iconKey: 'atom', label: 'Physics', badgeBg: '#FDE68A', iconColor: '#F59E0B' },
  { id: 'music', iconKey: 'music', label: 'Music', badgeBg: '#F5D0FE', iconColor: '#D946EF' },
  { id: 'chemistry', iconKey: 'flask2', label: 'Chemistry', badgeBg: '#C7D2FE', iconColor: '#6366F1' },
  { id: 'biology', iconKey: 'leaf', label: 'Biology', badgeBg: '#DDD6FE', iconColor: '#8B5CF6' },
  { id: 'religiousStudies', iconKey: 'sparkles', label: 'Religious Studies', badgeBg: '#E9D5FF', iconColor: '#A855F7' },
  { id: 'marketing', iconKey: 'chartBar', label: 'Marketing', badgeBg: '#FED7AA', iconColor: '#F97316' },
  { id: 'other', iconKey: 'dotsCircleHorizontal', label: 'Other subjects', badgeBg: '#FECACA', iconColor: '#EF4444' },
];

// PantoneImportColors from MagicImportView.swift (200 bg / 600 icon — fixed across light & dark)
export const NOTE_SOURCE_OPTIONS = [
  { id: 'pdfWord', iconKey: 'fileText', label: 'PDF, Word, etc.', badgeBg: '#BBF7D0', iconColor: '#16A34A' },
  { id: 'handwritten', iconKey: 'pencil', label: 'Handwritten notes', badgeBg: '#A7F3D0', iconColor: '#059669' },
  { id: 'booksPrinted', iconKey: 'book', label: 'Books / printed notes', badgeBg: '#99F6E4', iconColor: '#0D9488' },
  { id: 'audioNotes', iconKey: 'microphone', label: 'Audio notes', badgeBg: '#A5F3FC', iconColor: '#0891B2' },
  { id: 'videocalls', iconKey: 'video', label: 'Videocalls', badgeBg: '#BAE6FD', iconColor: '#0284C7' },
  { id: 'other', iconKey: 'dotsCircleHorizontal', label: 'Others', badgeBg: '#BFDBFE', iconColor: '#2563EB' },
];

export const STUDY_PURPOSE_OPTIONS = [
  { id: 'student', icon: '🎓', label: 'A student', circleBg: '#DBEAFE' },
  { id: 'professional', icon: '💼', label: 'A professional', circleBg: '#DBEAFE' },
  { id: 'hobbyist', icon: '🌱', label: 'A hobbyist or enthusiast', circleBg: '#DBEAFE' },
  { id: 'teacher', icon: '📚', label: 'A teacher', circleBg: '#DBEAFE' },
  { id: 'noneOfThese', icon: '💡', label: 'None of these', circleBg: '#DBEAFE' },
];

export const WHO_ARE_YOU_OPTIONS = [
  { id: 'student', icon: '📚', label: 'Student', circleBg: '#FECDD3' },
  { id: 'workingProfessional', icon: '💼', label: 'Working professional', circleBg: '#FED7AA' },
  { id: 'teacher', icon: '👩‍🏫', label: 'Teacher', circleBg: '#FDE68A' },
  { id: 'schoolAdministrator', icon: '🏫', label: 'School administrator', circleBg: '#FEF08A' },
];

export const OTHER_ROLE_OPTIONS = STUDY_PURPOSE_OPTIONS;

export const WHERE_IN_SCHOOL_OPTIONS = [
  { id: 'university', icon: '📚', label: 'College / University', circleBg: '#DBEAFE' },
  { id: 'highSchool', icon: '📘', label: 'High school', circleBg: '#DBEAFE' },
  { id: 'tradeSchool', icon: '🧰', label: 'Trade or professional school', circleBg: '#DBEAFE' },
  { id: 'somethingElse', icon: '✍️', label: 'Something else', circleBg: '#DBEAFE' },
];

export const MOTIVATION_OPTIONS = [
  { id: 'improveGrades', iconKey: 'trendingUp', label: 'Improve my marks', badgeBg: '#BBF7D0', iconColor: '#16A34A' },
  { id: 'memorizeFaster', iconKey: 'books', label: 'Learn 10x faster', badgeBg: '#A7F3D0', iconColor: '#059669' },
  { id: 'studyEfficiently', iconKey: 'target', label: 'Focus better in lectures', badgeBg: '#99F6E4', iconColor: '#0D9488' },
  { id: 'aceExams', iconKey: 'clipboardList', label: 'Never miss a detail in a lecture', badgeBg: '#A5F3FC', iconColor: '#0891B2' },
  { id: 'other', iconKey: 'pencil', label: 'Something else', badgeBg: '#BAE6FD', iconColor: '#0284C7' },
];

export const DAILY_TIME_OPTIONS = [
  { id: 'study10minutesPerDay', icon: '😎', label: '10 minutes', sub: 'Relaxed', circleBg: '#FECDD3' },
  { id: 'study15minutesPerDay', icon: '🤠', label: '15 minutes', sub: 'Relaxed but effective', circleBg: '#FED7AA' },
  { id: 'study20minutesPerDay', icon: '🧑🏻‍🎓', label: '20 minutes', sub: 'Accelerated', circleBg: '#FDE68A' },
  { id: 'study30minutesOrMorePerDay', icon: '🚀', label: '30 minutes or more', sub: 'Super accelerated', circleBg: '#FEF08A' },
];

export const GOOD_COMPANY_BULLETS = {
  language: [
    'Learn useful vocabulary for real conversations',
    'Remember words faster with smart spaced repetition',
    'Practice listening and pronunciation with audio cards',
    'Gain confidence before conversations or trips',
    'See real progress every week',
  ],
  exam: [
    'Create flashcards from PDFs, notes, and audio',
    'Memorize faster with spaced repetition',
    'Save hours creating flashcards',
    'Review the right concepts at the right time',
    'Make AI practise exams',
  ],
};

export const SOCIAL_REVIEWS = {
  jcr: {
    id: 'jcr',
    name: 'Jordan C.',
    quote: 'I’ve tried many ways to learn Spanish. Duolingo was gonna work — but not nearly at this speed. I’m advancing so fast it’s unreal. And I’m retaining everything.',
  },
  erina: {
    id: 'erina',
    name: 'Erina',
    quote: 'The methods they use for flashcards is just amazing. I nailed my Japanese exams by this app.',
  },
  swobat: {
    id: 'swobat',
    name: 'Sofia',
    quote: 'It makes me want to study more. When I don’t know something I click Again, and it organises everything so what I already know shows up less — and what I don’t know at all keeps coming back until it’s easy.',
  },
  tootrey: {
    id: 'tootrey',
    name: 'Tyler R.',
    quote: 'I’ve been using this app for a couple weeks, practicing and preparing for my BCSP CSP exam. Of all the apps I tried this is the only one that’s doing exactly what I needed.',
  },
};

export const LOADING_CHECKLIST_ITEMS = [
  'Adjusting algorithm to your preferences',
  'Optimizing deck settings',
  'Adapting daily objectives for you',
  'Customizing app features to meet your goals',
];

const LEGACY_TOPICS = {
  medicalScience: 'examTopicMedicine',
  maths: 'examTopicMaths',
  law: 'examTopicLaw',
  history: 'examTopicHistory',
  geography: 'examTopicGeography',
  physics: 'examTopicPhysics',
  music: 'examTopicMusic',
  chemistry: 'examTopicChemistry',
  biology: 'examTopicBiology',
};

const LANGUAGE_LABELS = {
  languageEnglish: 'English learners',
  languageSpanish: 'Spanish learners',
  languageJapanese: 'Japanese learners',
  languageFrench: 'French learners',
  languagePortuguese: 'Portuguese learners',
  languageGerman: 'German learners',
  languageItalian: 'Italian learners',
  languageKorean: 'Korean learners',
  languageRussian: 'Russian learners',
  languageChinese: 'Chinese learners',
  languageArabic: 'Arabic learners',
  languageHebrew: 'Hebrew learners',
};

const LANGUAGE_COUNTS = {
  languageEnglish: 287_412,
  languageSpanish: 243_891,
  languageJapanese: 156_204,
  languageFrench: 218_763,
  languagePortuguese: 134_557,
  languageGerman: 179_340,
  languageItalian: 201_486,
  languageKorean: 147_829,
  languageRussian: 123_674,
  languageChinese: 168_915,
  languageArabic: 112_438,
  languageHebrew: 108_293,
};

const EXAM_LABELS = {
  examTopicMedicine: 'medicine students',
  examTopicAnatomy: 'anatomy students',
  examTopicBiology: 'biology students',
  examTopicMaths: 'maths students',
  examTopicLaw: 'law students',
  examTopicChemistry: 'chemistry students',
  examTopicHistory: 'history students',
  examTopicGeography: 'geography students',
  examTopicMusic: 'music students',
  examTopicPhysics: 'physics students',
};

const EXAM_COUNTS = {
  examTopicMedicine: 234_519,
  examTopicBiology: 189_647,
  examTopicMaths: 267_831,
  examTopicLaw: 198_452,
  examTopicChemistry: 156_783,
  examTopicHistory: 221_349,
  examTopicGeography: 143_876,
  examTopicMusic: 117_654,
  examTopicPhysics: 178_293,
};

const PAGE_PROGRESS = {
  letsGo: 0.06,
  whatsYourGoal: 0.10,
  whatLanguage: 0.14,
  howGoodIsYourLanguage: 0.18,
  whyLearnLanguage: 0.28,
  whatDoYouStudy: 0.16,
  whatExamTopic: 0.20,
  whereDoNotesComeFrom: 0.28,
  studyMaterialsToFlashcards: 0.38,
  whoAreYou: 0.46,
  whereInSchool: 0.50,
  whatMotivatesYou: 0.54,
  resultsOverview: 0.66,
  goodCompany: 0.78,
  howMuchTimePerDay: 0.84,
  thanksForSharing: 0.88,
  rateApp: 0.92,
  personalizedLoading: 1.0,
};

const VALID_DAILY_OBJECTIVES = new Set(DAILY_TIME_OPTIONS.map((o) => o.id));
const VALID_GOALS = new Set(GOAL_OPTIONS.map((o) => o.id));
const VALID_LANGUAGES = new Set(LANGUAGE_OPTIONS.map((o) => o.id));
const VALID_LEVELS = new Set(LANGUAGE_LEVEL_OPTIONS.map((o) => o.id));
const VALID_TOPICS = new Set(EXAM_TOPIC_OPTIONS.map((o) => o.id));

/**
 * Pure policy mirroring iOS AccountOnboardingPolicy / Android requiresAccountOnboarding:
 * - true  -> already completed on iOS, Android, or Web -> skip
 * - false -> newly registered account still needing onboarding -> require
 * - null  -> legacy account without marker -> preserve existing login flow (skip)
 */
export function requiresWebOnboarding(remoteCompletion) {
  return remoteCompletion === false;
}

export function createOnboardingDraft(id = crypto.randomUUID()) {
  return {
    id,
    whatsYourGoal: '',
    whatLanguage: '',
    nativeLanguage: '',
    howGoodIsYourLanguage: '',
    whyLearnLanguage: [],
    examTopics: [],
    noteSources: [],
    studyPurpose: '',
    whoAreYou: '',
    whereInSchool: '',
    motivations: [],
    howMuchTimePerDay: '',
  };
}

export function progressForOnboardingPage(page) {
  return Math.round((PAGE_PROGRESS[page] ?? 0.10) * 100);
}

/**
 * Exact transition graph from iOS BOnboardingView.swift (lines 281-404), skipping iOS-only dailyNotifs.
 */
export function nextOnboardingPage(currentPage, draft, pageStack = []) {
  const isOtherPath = draft.whatsYourGoal === 'goalOther' || pageStack.includes('whatDoYouStudy');
  switch (currentPage) {
    case 'letsGo':
      return 'whatsYourGoal';
    case 'whatsYourGoal':
      if (draft.whatsYourGoal === 'goalLearnLanguages') return 'whatLanguage';
      if (draft.whatsYourGoal === 'goalOther') return 'whatDoYouStudy';
      return 'whatExamTopic';
    case 'whatLanguage':
      return 'howGoodIsYourLanguage';
    case 'howGoodIsYourLanguage':
      return 'whyLearnLanguage';
    case 'whyLearnLanguage':
      return 'resultsOverview';
    case 'whatDoYouStudy':
      return 'whereDoNotesComeFrom';
    case 'whatExamTopic':
      return isOtherPath ? 'studyMaterialsToFlashcards' : 'whereDoNotesComeFrom';
    case 'whereDoNotesComeFrom':
      return isOtherPath ? 'whatExamTopic' : 'studyMaterialsToFlashcards';
    case 'studyMaterialsToFlashcards':
      return isOtherPath ? 'whatMotivatesYou' : 'whoAreYou';
    case 'whoAreYou':
      return draft.whoAreYou === 'student' ? 'whereInSchool' : 'whatMotivatesYou';
    case 'whereInSchool':
      return 'whatMotivatesYou';
    case 'whatMotivatesYou':
      return 'resultsOverview';
    case 'resultsOverview':
      return 'goodCompany';
    case 'goodCompany':
      return 'howMuchTimePerDay';
    case 'howMuchTimePerDay':
      return 'thanksForSharing';
    case 'thanksForSharing':
      return 'rateApp';
    case 'rateApp':
      return 'personalizedLoading';
    default:
      return 'personalizedLoading';
  }
}

export function getPrimaryLegacyTopic(examTopics = []) {
  const ordered = EXAM_TOPIC_OPTIONS
    .map((o) => o.id)
    .filter((id) => examTopics.includes(id));
  return ordered
    .map((id) => LEGACY_TOPICS[id] || 'examTopicOther')
    .find((mapped) => mapped !== 'examTopicOther') || 'examTopicOther';
}

export function getStudentLabel(draft) {
  if (draft.whatsYourGoal === 'goalLearnLanguages') {
    return LANGUAGE_LABELS[draft.whatLanguage] || 'language learners';
  }
  const legacy = getPrimaryLegacyTopic(draft.examTopics);
  return EXAM_LABELS[legacy] || 'students';
}

export function getFormattedUserCount(draft, locale = 'en-US') {
  const count = draft.whatsYourGoal === 'goalLearnLanguages'
    ? (LANGUAGE_COUNTS[draft.whatLanguage] ?? 143_762)
    : (EXAM_COUNTS[getPrimaryLegacyTopic(draft.examTopics)] ?? 189_543);
  try {
    return new Intl.NumberFormat(locale).format(count);
  } catch {
    return String(count);
  }
}

export function getSocialReviews(isLanguagePath) {
  const keys = isLanguagePath ? ['jcr', 'erina', 'swobat'] : ['swobat', 'tootrey', 'erina'];
  return keys.map((k) => SOCIAL_REVIEWS[k]);
}

export function stepsForGoal(goal) {
  if (goal === 'goalLearnLanguages') {
    return ['goal', 'languages', 'languageLevel', 'dailyTime'];
  }
  return ['goal', 'topics', 'role', 'dailyTime'];
}

export function isStepValid(step, draft) {
  switch (step) {
    case 'goal':
    case 'whatsYourGoal':
      return VALID_GOALS.has(draft.whatsYourGoal);
    case 'languages':
    case 'whatLanguage':
      return VALID_LANGUAGES.has(draft.whatLanguage) && VALID_LANGUAGES.has(draft.nativeLanguage);
    case 'languageLevel':
    case 'howGoodIsYourLanguage':
      return VALID_LEVELS.has(draft.howGoodIsYourLanguage);
    case 'whyLearnLanguage':
      return Array.isArray(draft.whyLearnLanguage) && draft.whyLearnLanguage.length > 0;
    case 'topics':
    case 'whatExamTopic':
      return Array.isArray(draft.examTopics)
        && draft.examTopics.length > 0
        && draft.examTopics.every((t) => VALID_TOPICS.has(t));
    case 'whereDoNotesComeFrom':
      return Array.isArray(draft.noteSources) && draft.noteSources.length > 0;
    case 'whatDoYouStudy':
      return typeof draft.studyPurpose === 'string' && draft.studyPurpose.length > 0;
    case 'role':
    case 'whoAreYou':
      return typeof draft.whoAreYou === 'string' && draft.whoAreYou.length > 0;
    case 'whereInSchool':
      return typeof draft.whereInSchool === 'string' && draft.whereInSchool.length > 0;
    case 'whatMotivatesYou':
      return Array.isArray(draft.motivations) && draft.motivations.length > 0;
    case 'dailyTime':
    case 'howMuchTimePerDay':
      return VALID_DAILY_OBJECTIVES.has(draft.howMuchTimePerDay);
    default:
      return true;
  }
}

export function isDraftComplete(draft) {
  if (!VALID_GOALS.has(draft.whatsYourGoal) || !VALID_DAILY_OBJECTIVES.has(draft.howMuchTimePerDay)) {
    return false;
  }
  if (draft.whatsYourGoal === 'goalLearnLanguages') {
    return isStepValid('whatLanguage', draft) && isStepValid('howGoodIsYourLanguage', draft);
  }
  return isStepValid('whatExamTopic', draft);
}

function mapLanguageLevel(level) {
  if (level === 'beginner' || level === 'elementary') return 'howGoodBeginner';
  if (level === 'intermediate' || level === 'upperIntermediate') return 'howGoodMedium';
  return 'howGoodAdvanced';
}

export function buildOnboardingStatsPayload(draft) {
  if (!isDraftComplete(draft)) {
    throw new Error('Onboarding draft is incomplete.');
  }
  const base = {
    id: draft.id,
    whats_your_goal: draft.whatsYourGoal,
    how_much_time_per_day: draft.howMuchTimePerDay,
    did_activate_trial: false,
    did_drop_before_main: false,
    did_drop_at_purchase: false,
  };
  if (draft.whatsYourGoal === 'goalLearnLanguages') {
    return {
      ...base,
      what_language: draft.whatLanguage,
      native_language: draft.nativeLanguage,
      how_good_is_your_language: mapLanguageLevel(draft.howGoodIsYourLanguage),
    };
  }
  const ordered = EXAM_TOPIC_OPTIONS
    .map((o) => o.id)
    .filter((id) => draft.examTopics.includes(id));
  const legacyTopic = getPrimaryLegacyTopic(draft.examTopics);
  return {
    ...base,
    exam_topics: ordered,
    what_exam_topic: legacyTopic,
  };
}

export function buildInitialDisplayProfilePayload(draft, { user, isPremium = false, locale = 'en', now = new Date() } = {}) {
  const nowIso = now instanceof Date ? now.toISOString() : String(now);
  const dailyTimeObjective = VALID_DAILY_OBJECTIVES.has(draft.howMuchTimePerDay)
    ? draft.howMuchTimePerDay
    : 'study15minutesPerDay';
  const fallbackName = user?.email ? user.email.split('@')[0] : 'Mopiq user';
  const name = (user?.name || '').trim() || fallbackName;
  const payload = {
    name,
    imageStoragePath: null,
    experience: 0,
    level: 1,
    secondsStudied: 0,
    daysUsingApp: 1,
    cardsStudied: 0,
    avatarNumber: 0,
    dailyTimeObjective,
    joinedDate: nowIso,
    lastUsed: nowIso,
    isPremium: Boolean(isPremium),
    lastDailyBonusClaimed: null,
    locale: locale || 'en',
  };
  if (draft.whatsYourGoal === 'goalLearnLanguages') {
    if (draft.nativeLanguage) payload.nativeLanguage = draft.nativeLanguage;
    if (draft.whatLanguage) payload.learningLanguage = draft.whatLanguage;
  }
  return payload;
}
