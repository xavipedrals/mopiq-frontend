/**
 * Web onboarding questionnaire state machine and payload mappers.
 * Matches iOS/Android OnboardingDraft + upsert_onboarding_stats + profile-sync contracts.
 */

export const GOAL_OPTIONS = [
  { id: 'goalLearnLanguages', icon: '🗣️', label: 'Learn a language', sub: 'Vocabulary, grammar, phrases & audio', circleBg: '#BAE6FD', circleBgDark: 'rgba(14, 165, 233, 0.22)' },
  { id: 'goalPassExam', icon: '🎓', label: 'Ace an exam or course', sub: 'Medicine, law, university, certifications', circleBg: '#BBF7D0', circleBgDark: 'rgba(34, 197, 94, 0.22)' },
  { id: 'goalOther', icon: '🌍', label: 'Learn something else', sub: 'Work skills, hobbies, general knowledge', circleBg: '#FDE68A', circleBgDark: 'rgba(245, 158, 11, 0.22)' },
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
  { id: 'beginner', icon: '🌱', label: 'Complete beginner', sub: 'Just starting from scratch' },
  { id: 'elementary', icon: '📖', label: 'Elementary', sub: 'Know basic words and phrases' },
  { id: 'intermediate', icon: '💬', label: 'Intermediate', sub: 'Can follow everyday conversations' },
  { id: 'upperIntermediate', icon: '🚀', label: 'Upper intermediate', sub: 'Comfortable, refining fluency' },
  { id: 'advanced', icon: '🏆', label: 'Advanced', sub: 'Polishing specialized vocabulary' },
];

export const EXAM_TOPIC_OPTIONS = [
  { id: 'medicalScience', icon: '🩺', label: 'Medicine & health', badgeBg: '#BAE6FD', badgeBgDark: 'rgba(14, 165, 233, 0.22)' },
  { id: 'engineering', icon: '⚙️', label: 'Engineering', badgeBg: '#BFDBFE', badgeBgDark: 'rgba(59, 130, 246, 0.22)' },
  { id: 'computerScience', icon: '💻', label: 'Computer science', badgeBg: '#99F6E4', badgeBgDark: 'rgba(20, 184, 166, 0.22)' },
  { id: 'maths', icon: '📐', label: 'Maths', badgeBg: '#A7F3D0', badgeBgDark: 'rgba(16, 185, 129, 0.22)' },
  { id: 'law', icon: '⚖️', label: 'Law', badgeBg: '#BBF7D0', badgeBgDark: 'rgba(34, 197, 94, 0.22)' },
  { id: 'history', icon: '🏛️', label: 'History', badgeBg: '#D9F99D', badgeBgDark: 'rgba(132, 204, 22, 0.22)' },
  { id: 'geography', icon: '🌍', label: 'Geography', badgeBg: '#FEF08A', badgeBgDark: 'rgba(234, 179, 8, 0.22)' },
  { id: 'physics', icon: '⚛️', label: 'Physics', badgeBg: '#FDE68A', badgeBgDark: 'rgba(245, 158, 11, 0.22)' },
  { id: 'music', icon: '🎵', label: 'Music', badgeBg: '#F5D0FE', badgeBgDark: 'rgba(217, 70, 239, 0.22)' },
  { id: 'chemistry', icon: '🧪', label: 'Chemistry', badgeBg: '#C7D2FE', badgeBgDark: 'rgba(99, 102, 241, 0.22)' },
  { id: 'biology', icon: '🧬', label: 'Biology', badgeBg: '#DDD6FE', badgeBgDark: 'rgba(139, 92, 246, 0.22)' },
  { id: 'religiousStudies', icon: '🕊️', label: 'Religious studies', badgeBg: '#E9D5FF', badgeBgDark: 'rgba(168, 85, 247, 0.22)' },
  { id: 'marketing', icon: '📈', label: 'Business & marketing', badgeBg: '#FED7AA', badgeBgDark: 'rgba(249, 115, 22, 0.22)' },
  { id: 'other', icon: '📚', label: 'Other subject', badgeBg: '#FECACA', badgeBgDark: 'rgba(239, 68, 68, 0.22)' },
];

export const WHO_ARE_YOU_OPTIONS = [
  { id: 'student', icon: '🎒', label: 'Student', sub: 'University, high school, or trade school', circleBg: '#BAE6FD', circleBgDark: 'rgba(14, 165, 233, 0.22)' },
  { id: 'workingProfessional', icon: '💼', label: 'Working professional', sub: 'Licensing, upskilling, or career exams', circleBg: '#C7D2FE', circleBgDark: 'rgba(99, 102, 241, 0.22)' },
  { id: 'teacher', icon: '🧑‍🏫', label: 'Teacher or educator', sub: 'Creating decks for yourself or students', circleBg: '#BBF7D0', circleBgDark: 'rgba(34, 197, 94, 0.22)' },
  { id: 'schoolAdministrator', icon: '🏫', label: 'School administrator', sub: 'Supporting classes and study programs', circleBg: '#FDE68A', circleBgDark: 'rgba(245, 158, 11, 0.22)' },
];

export const OTHER_ROLE_OPTIONS = [
  { id: 'student', icon: '🎒', label: 'Student', circleBg: '#BAE6FD', circleBgDark: 'rgba(14, 165, 233, 0.22)' },
  { id: 'professional', icon: '💼', label: 'Professional', circleBg: '#C7D2FE', circleBgDark: 'rgba(99, 102, 241, 0.22)' },
  { id: 'hobbyist', icon: '🎨', label: 'Lifelong learner / hobbyist', circleBg: '#F5D0FE', circleBgDark: 'rgba(217, 70, 239, 0.22)' },
  { id: 'teacher', icon: '🧑‍🏫', label: 'Teacher', circleBg: '#BBF7D0', circleBgDark: 'rgba(34, 197, 94, 0.22)' },
  { id: 'noneOfThese', icon: '✨', label: 'Something else', circleBg: '#FDE68A', circleBgDark: 'rgba(245, 158, 11, 0.22)' },
];

export const DAILY_TIME_OPTIONS = [
  { id: 'study10minutesPerDay', icon: '☕', label: '10 min / day', sub: 'Casual · ~25 new cards/day', circleBg: '#E0F2FE', circleBgDark: 'rgba(14, 165, 233, 0.22)' },
  { id: 'study15minutesPerDay', icon: '⚡', label: '15 min / day', sub: 'Regular · ~30 new cards/day', badge: 'Popular', circleBg: '#DCFCE7', circleBgDark: 'rgba(34, 197, 94, 0.22)' },
  { id: 'study20minutesPerDay', icon: '🔥', label: '20 min / day', sub: 'Serious · ~35 new cards/day', circleBg: '#FEF3C7', circleBgDark: 'rgba(245, 158, 11, 0.22)' },
  { id: 'study30minutesOrMorePerDay', icon: '🏆', label: '30+ min / day', sub: 'Intense · ~45 new cards/day', circleBg: '#EDE9FE', circleBgDark: 'rgba(139, 92, 246, 0.22)' },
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
    examTopics: [],
    whoAreYou: '',
    howMuchTimePerDay: '',
  };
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
      return VALID_GOALS.has(draft.whatsYourGoal);
    case 'languages':
      return VALID_LANGUAGES.has(draft.whatLanguage) && VALID_LANGUAGES.has(draft.nativeLanguage);
    case 'languageLevel':
      return VALID_LEVELS.has(draft.howGoodIsYourLanguage);
    case 'topics':
      return Array.isArray(draft.examTopics)
        && draft.examTopics.length > 0
        && draft.examTopics.every((t) => VALID_TOPICS.has(t));
    case 'role':
      return typeof draft.whoAreYou === 'string' && draft.whoAreYou.length > 0;
    case 'dailyTime':
      return VALID_DAILY_OBJECTIVES.has(draft.howMuchTimePerDay);
    default:
      return false;
  }
}

export function isDraftComplete(draft) {
  const steps = stepsForGoal(draft.whatsYourGoal);
  return steps.every((step) => isStepValid(step, draft));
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
  const legacyTopic = ordered
    .map((id) => LEGACY_TOPICS[id] || 'examTopicOther')
    .find((mapped) => mapped !== 'examTopicOther') || 'examTopicOther';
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
