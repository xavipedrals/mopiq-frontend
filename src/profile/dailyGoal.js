import { getLevelAndPercentage, toDate } from './experience.js';

export const ANKI_DAY_START_HOUR = 4;

export const DAILY_OBJECTIVE_BONUS_EXP = {
  study10minutesPerDay: 10,
  study15minutesPerDay: 15,
  study20minutesPerDay: 20,
  study30minutesOrMorePerDay: 30,
};

export function dailyGoalBonusExp(objectiveRaw) {
  return DAILY_OBJECTIVE_BONUS_EXP[objectiveRaw] ?? 15;
}

export function ankiStudyDayKey(value, dayStartHour = ANKI_DAY_START_HOUR) {
  const date = value instanceof Date ? value : toDate(value);
  if (!date) return '';
  const shifted = new Date(date.getTime());
  if (shifted.getHours() < dayStartHour) {
    shifted.setDate(shifted.getDate() - 1);
  }
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSameAnkiDay(a, b = new Date(), dayStartHour = ANKI_DAY_START_HOUR) {
  const keyA = ankiStudyDayKey(a, dayStartHour);
  if (!keyA) return false;
  return keyA === ankiStudyDayKey(b, dayStartHour);
}

/**
 * Builds a `/functions/v1/profile-sync` update payload preserving all existing
 * profile columns while incrementing experience, recalculating level, and setting
 * `lastDailyBonusClaimed`. Intentionally omits `isPremium` so server billing state
 * remains untouched and `src/pricing/entitlements.js` stays the sole entitlement owner.
 */
export function buildDailyBonusProfileSyncPayload(rawRow = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const nowIso = now.toISOString();
  const existingObjective =
    (typeof rawRow.daily_time_objective === 'string' && rawRow.daily_time_objective.trim())
    || (typeof rawRow.dailyTimeObjective === 'string' && rawRow.dailyTimeObjective.trim())
    || 'study15minutesPerDay';
  const objective = (typeof options.objectiveOverride === 'string' && options.objectiveOverride.trim())
    || existingObjective;
  const bonusExp = dailyGoalBonusExp(objective);

  const existingExp = Math.max(0, Number(rawRow.experience) || 0);
  const updatedExp = existingExp + bonusExp;
  const { level: updatedLevel } = getLevelAndPercentage(updatedExp);

  const name =
    (typeof rawRow.name === 'string' && rawRow.name.trim())
    || (typeof options.fallbackName === 'string' && options.fallbackName.trim())
    || 'Mopiq user';

  const payload = {
    name,
    imageStoragePath: rawRow.image_storage_path ?? rawRow.imageStoragePath ?? null,
    experience: updatedExp,
    level: updatedLevel,
    secondsStudied: Math.max(0, Number(rawRow.seconds_studied ?? rawRow.secondsStudied) || 0),
    daysUsingApp: Math.max(1, Number(rawRow.days_using_app ?? rawRow.daysUsingApp) || 1),
    cardsStudied: Math.max(0, Number(rawRow.cards_studied ?? rawRow.cardsStudied) || 0),
    avatarNumber: Math.max(0, Number(rawRow.avatar_number ?? rawRow.avatarNumber) || 0),
    dailyTimeObjective: objective,
    joinedDate: rawRow.joined_date || rawRow.joinedDate || nowIso,
    lastUsed: nowIso,
    lastDailyBonusClaimed: nowIso,
  };

  if (typeof rawRow.locale === 'string' && rawRow.locale.trim()) {
    payload.locale = rawRow.locale.trim();
  }
  if (typeof rawRow.native_language === 'string' && rawRow.native_language.trim()) {
    payload.nativeLanguage = rawRow.native_language.trim();
  }
  if (typeof rawRow.learning_language === 'string' && rawRow.learning_language.trim()) {
    payload.learningLanguage = rawRow.learning_language.trim();
  }
  if (typeof rawRow.answer_feedback_position === 'string' && rawRow.answer_feedback_position.trim()) {
    payload.answerFeedbackPosition = rawRow.answer_feedback_position.trim();
  }

  return { payload, bonusExp, updatedExp, updatedLevel, claimedAt: nowIso };
}
