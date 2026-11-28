import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInitialDisplayProfilePayload,
  buildOnboardingStatsPayload,
  createOnboardingDraft,
  isDraftComplete,
  requiresWebOnboarding,
  stepsForGoal,
} from './onboardingDraft.js';

test('requiresWebOnboarding requires onboarding only when remoteCompletion is strictly false', () => {
  assert.equal(requiresWebOnboarding(false), true);
  assert.equal(requiresWebOnboarding(true), false);
  assert.equal(requiresWebOnboarding(null), false);
  assert.equal(requiresWebOnboarding(undefined), false);
});

test('language path builds exact upsert_onboarding_stats and profile-sync payloads', () => {
  const draft = {
    ...createOnboardingDraft('11111111-1111-4111-8111-111111111111'),
    whatsYourGoal: 'goalLearnLanguages',
    whatLanguage: 'languageJapanese',
    nativeLanguage: 'languageEnglish',
    howGoodIsYourLanguage: 'upperIntermediate',
    howMuchTimePerDay: 'study20minutesPerDay',
  };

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

test('exam path maps multi-select exam_topics and legacy what_exam_topic identically to iOS/Android', () => {
  const draft = {
    ...createOnboardingDraft('22222222-2222-4222-8222-222222222222'),
    whatsYourGoal: 'goalPassExam',
    examTopics: ['biology', 'medicalScience'],
    whoAreYou: 'student',
    howMuchTimePerDay: 'study15minutesPerDay',
  };

  assert.deepEqual(stepsForGoal(draft.whatsYourGoal), ['goal', 'topics', 'role', 'dailyTime']);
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
