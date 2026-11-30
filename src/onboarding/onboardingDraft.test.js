import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_TIME_OPTIONS,
  EXAM_TOPIC_OPTIONS,
  GOAL_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  MOTIVATION_OPTIONS,
  NOTE_SOURCE_OPTIONS,
  OTHER_ROLE_OPTIONS,
  STUDY_PURPOSE_OPTIONS,
  WHERE_IN_SCHOOL_OPTIONS,
  WHO_ARE_YOU_OPTIONS,
  WHY_LEARN_LANGUAGE_OPTIONS,
  buildInitialDisplayProfilePayload,
  buildOnboardingStatsPayload,
  createOnboardingDraft,
  getFormattedUserCount,
  getSocialReviews,
  getStudentLabel,
  isDraftComplete,
  nextOnboardingPage,
  progressForOnboardingPage,
  requiresWebOnboarding,
  stepsForGoal,
} from './onboardingDraft.js';

test('requiresWebOnboarding requires onboarding only when remoteCompletion is strictly false', () => {
  assert.equal(requiresWebOnboarding(false), true);
  assert.equal(requiresWebOnboarding(true), false);
  assert.equal(requiresWebOnboarding(null), false);
  assert.equal(requiresWebOnboarding(undefined), false);
});

test('language path walks exact iOS BOnboardingView sequence and builds stats + profile payloads', () => {
  const draft = {
    ...createOnboardingDraft('11111111-1111-4111-8111-111111111111'),
    whatsYourGoal: 'goalLearnLanguages',
    whatLanguage: 'languageJapanese',
    nativeLanguage: 'languageEnglish',
    howGoodIsYourLanguage: 'upperIntermediate',
    whyLearnLanguage: ['travel', 'culture'],
    howMuchTimePerDay: 'study20minutesPerDay',
  };

  const walked = [];
  let page = 'letsGo';
  const stack = [];
  while (page !== 'personalizedLoading') {
    walked.push(page);
    const next = nextOnboardingPage(page, draft, stack);
    stack.push(page);
    page = next;
  }
  walked.push(page);

  assert.deepEqual(walked, [
    'letsGo',
    'whatsYourGoal',
    'whatLanguage',
    'howGoodIsYourLanguage',
    'whyLearnLanguage',
    'resultsOverview',
    'goodCompany',
    'howMuchTimePerDay',
    'thanksForSharing',
    'rateApp',
    'personalizedLoading',
  ]);
  assert.equal(getStudentLabel(draft), 'Japanese learners');
  assert.equal(getFormattedUserCount(draft, 'en-US'), '156,204');
  assert.deepEqual(getSocialReviews(true).map((r) => r.id), ['jcr', 'erina', 'swobat']);

  assert.deepEqual(stepsForGoal(draft.whatsYourGoal), ['goal', 'languages', 'languageLevel', 'dailyTime']);
  assert.equal(isDraftComplete(draft), true);

  assert.deepEqual(buildOnboardingStatsPayload(draft), {
    id: '11111111-1111-4111-8111-111111111111',
    whats_your_goal: 'goalLearnLanguages',
    what_language: 'languageJapanese',
    native_language: 'languageEnglish',
    how_good_is_your_language: 'howGoodMedium',
    how_much_time_per_day: 'study20minutesPerDay',
    did_activate_trial: false,
    did_drop_before_main: false,
    did_drop_at_purchase: false,
  });

  const profile = buildInitialDisplayProfilePayload(draft, {
    user: { name: 'Ana', email: 'ana@mopiq.app' },
    isPremium: true,
    locale: 'en-US',
    now: new Date('2026-11-28T08:00:00.000Z'),
  });
  assert.equal(profile.name, 'Ana');
  assert.equal(profile.dailyTimeObjective, 'study20minutesPerDay');
  assert.equal(profile.nativeLanguage, 'languageEnglish');
  assert.equal(profile.learningLanguage, 'languageJapanese');
  assert.equal(profile.isPremium, true);
  assert.equal(profile.locale, 'en-US');
  assert.equal(profile.experience, 0);
  assert.equal(profile.level, 1);
});

test('exam path walks exact iOS sequence (including whereInSchool for students) and maps topics identically', () => {
  const draft = {
    ...createOnboardingDraft('22222222-2222-4222-8222-222222222222'),
    whatsYourGoal: 'goalPassExam',
    examTopics: ['biology', 'medicalScience'],
    noteSources: ['pdfWord'],
    whoAreYou: 'student',
    whereInSchool: 'university',
    motivations: ['improveGrades'],
    howMuchTimePerDay: 'study15minutesPerDay',
  };

  const walked = [];
  let page = 'letsGo';
  const stack = [];
  while (page !== 'personalizedLoading') {
    walked.push(page);
    const next = nextOnboardingPage(page, draft, stack);
    stack.push(page);
    page = next;
  }
  walked.push(page);

  assert.deepEqual(walked, [
    'letsGo',
    'whatsYourGoal',
    'whatExamTopic',
    'whereDoNotesComeFrom',
    'studyMaterialsToFlashcards',
    'whoAreYou',
    'whereInSchool',
    'whatMotivatesYou',
    'resultsOverview',
    'goodCompany',
    'howMuchTimePerDay',
    'thanksForSharing',
    'rateApp',
    'personalizedLoading',
  ]);
  assert.equal(getStudentLabel(draft), 'medicine students');
  assert.equal(getFormattedUserCount(draft, 'en-US'), '234,519');
  assert.deepEqual(getSocialReviews(false).map((r) => r.id), ['swobat', 'tootrey', 'erina']);
  assert.equal(progressForOnboardingPage('personalizedLoading'), 100);

  // Non-student skips whereInSchool
  assert.equal(
    nextOnboardingPage('whoAreYou', { ...draft, whoAreYou: 'workingProfessional' }, ['letsGo', 'whatsYourGoal']),
    'whatMotivatesYou',
  );

  assert.equal(isDraftComplete(draft), true);
  assert.deepEqual(buildOnboardingStatsPayload(draft), {
    id: '22222222-2222-4222-8222-222222222222',
    whats_your_goal: 'goalPassExam',
    exam_topics: ['medicalScience', 'biology'],
    what_exam_topic: 'examTopicMedicine',
    how_much_time_per_day: 'study15minutesPerDay',
    did_activate_trial: false,
    did_drop_before_main: false,
    did_drop_at_purchase: false,
  });
});

test('other goal path follows exact iOS order (whatDoYouStudy -> whereDoNotesComeFrom -> whatExamTopic -> studyMaterials -> motivations)', () => {
  const draft = {
    ...createOnboardingDraft('33333333-3333-4333-8333-333333333333'),
    whatsYourGoal: 'goalOther',
    studyPurpose: 'hobbyist',
    noteSources: ['booksPrinted'],
    examTopics: ['history'],
    motivations: ['memorizeFaster'],
    howMuchTimePerDay: 'study10minutesPerDay',
  };

  const walked = [];
  let page = 'letsGo';
  const stack = [];
  while (page !== 'personalizedLoading') {
    walked.push(page);
    const next = nextOnboardingPage(page, draft, stack);
    stack.push(page);
    page = next;
  }
  walked.push(page);

  assert.deepEqual(walked, [
    'letsGo',
    'whatsYourGoal',
    'whatDoYouStudy',
    'whereDoNotesComeFrom',
    'whatExamTopic',
    'studyMaterialsToFlashcards',
    'whatMotivatesYou',
    'resultsOverview',
    'goodCompany',
    'howMuchTimePerDay',
    'thanksForSharing',
    'rateApp',
    'personalizedLoading',
  ]);
});

test('onboarding icon backgrounds and icon colors stay identical across light and dark mode (matching iOS)', () => {
  for (const list of [
    GOAL_OPTIONS,
    LANGUAGE_LEVEL_OPTIONS,
    WHY_LEARN_LANGUAGE_OPTIONS,
    STUDY_PURPOSE_OPTIONS,
    WHO_ARE_YOU_OPTIONS,
    OTHER_ROLE_OPTIONS,
    WHERE_IN_SCHOOL_OPTIONS,
    DAILY_TIME_OPTIONS,
  ]) {
    for (const opt of list) {
      assert.match(opt.circleBg, /^#[0-9A-F]{6}$/i);
      assert.equal('circleBgDark' in opt, false);
    }
  }
  for (const opt of GOAL_OPTIONS) {
    assert.match(opt.iconColor, /^#[0-9A-F]{6}$/i);
    assert.ok(opt.iconKey);
  }
  for (const list of [EXAM_TOPIC_OPTIONS, NOTE_SOURCE_OPTIONS, MOTIVATION_OPTIONS]) {
    for (const item of list) {
      assert.match(item.badgeBg, /^#[0-9A-F]{6}$/i);
      assert.match(item.iconColor, /^#[0-9A-F]{6}$/i);
      assert.ok(item.iconKey);
      assert.equal('badgeBgDark' in item, false);
    }
  }
});
