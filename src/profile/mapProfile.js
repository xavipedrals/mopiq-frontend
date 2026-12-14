import { resolveHasPaidAccess } from '../pricing/entitlements.js';

export function statNumber(...values) {
  for (const value of values) {
    if (value == null || value === '') continue;
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

export function mapDisplayProfileRow(row = {}, extras = {}) {
  const sessionUser = extras.sessionUser || {};
  return {
    name: row.name || sessionUser.name || 'Mopiq user',
    email: extras.email || sessionUser.email || '',
    firebaseId: extras.firebaseId || row.firebaseId || sessionUser.firebaseUid || '',
    supabaseUserId: extras.supabaseUserId || sessionUser.supabaseUid || '',
    experience: statNumber(row.experience),
    secondsStudied: statNumber(row.seconds_studied, row.secondsStudied),
    daysUsingApp: statNumber(row.days_using_app, row.daysUsingApp),
    cardsStudied: statNumber(row.cards_studied, row.cardsStudied),
    avatarNumber: statNumber(row.avatar_number, row.avatarNumber),
    joinedDate: row.joined_date || row.joinedDate || null,
    imageStoragePath: row.image_storage_path || row.imageStoragePath || '',
    isPremium: resolveHasPaidAccess(row, extras),
    canManageSubscription: extras.canManageSubscription === true,
    locale: row.locale || extras.locale || '',
    answerFeedbackPosition: row.answer_feedback_position || row.answerFeedbackPosition || '',
    dailyTimeObjective: row.daily_time_objective || row.dailyTimeObjective || 'study15minutesPerDay',
    lastDailyBonusClaimed: row.last_daily_bonus_claimed || row.lastDailyBonusClaimed || null,
  };
}

export function mergeHighestStats(base, other) {
  if (!other) return base || null;
  if (!base) return other;
  return {
    ...base,
    name: other.name || base.name,
    email: other.email || base.email,
    firebaseId: other.firebaseId || base.firebaseId,
    supabaseUserId: other.supabaseUserId || base.supabaseUserId,
    experience: Math.max(base.experience || 0, other.experience || 0),
    secondsStudied: Math.max(base.secondsStudied || 0, other.secondsStudied || 0),
    daysUsingApp: Math.max(base.daysUsingApp || 0, other.daysUsingApp || 0),
    cardsStudied: Math.max(base.cardsStudied || 0, other.cardsStudied || 0),
    avatarNumber: other.avatarNumber || base.avatarNumber,
    joinedDate: base.joinedDate || other.joinedDate,
    imageStoragePath: other.imageStoragePath || base.imageStoragePath,
    isPremium: Boolean(other.isPremium || base.isPremium),
    canManageSubscription: Boolean(other.canManageSubscription || base.canManageSubscription),
    locale: base.locale || other.locale || '',
    answerFeedbackPosition: base.answerFeedbackPosition || other.answerFeedbackPosition || '',
    dailyTimeObjective: other.dailyTimeObjective || base.dailyTimeObjective || 'study15minutesPerDay',
    lastDailyBonusClaimed: other.lastDailyBonusClaimed || base.lastDailyBonusClaimed || null,
  };
}

// Keep the server snapshot separate from the syncable, merged display profile.
export function mapProfileStatisticsRow(row) {
  const fields = {
    todayCardsStudied: 'today_cards_studied',
    todayMilliseconds: 'today_milliseconds',
    todayEndsAtEpoch: 'today_ends_at_epoch',
    cardsStudied: 'cards_studied',
    secondsStudied: 'seconds_studied',
    daysUsingApp: 'days_using_app',
    experience: 'experience',
  };
  const stats = {};
  for (const [key, field] of Object.entries(fields)) {
    const value = row?.[field];
    if (value == null || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) {
      throw new Error(`Invalid profile statistic: ${field}`);
    }
    stats[key] = Number(value);
  }
  stats.todaySecondsStudied = Math.floor(stats.todayMilliseconds / 1000);
  return stats;
}
