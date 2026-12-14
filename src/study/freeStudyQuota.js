import { isDebugUnlimitedStudy } from '../debug/flags.js';

export const FREE_CARD_DAILY_LIMIT = 30;

export function applyQuota(localUsed, quota, studyDay, debugUnlimited = isDebugUnlimitedStudy()) {
  const local = Math.max(0, Number(localUsed) || 0);
  if (quota?.unlimited || debugUnlimited) {
    return { used: local, unlimited: true, remaining: Infinity };
  }
  if (quota?.studyDay && quota.studyDay !== studyDay) {
    return {
      used: local,
      unlimited: false,
      remaining: Math.max(0, FREE_CARD_DAILY_LIMIT - local),
    };
  }
  const used = Math.max(local, Number(quota?.used) || 0);
  const limit = Number(quota?.limit) || FREE_CARD_DAILY_LIMIT;
  return {
    used,
    unlimited: false,
    remaining: Math.max(0, limit - used),
  };
}

export function isDailyLimitReached(quota, studyDay, localUsed = 0, debugUnlimited = isDebugUnlimitedStudy()) {
  const applied = applyQuota(localUsed, quota, studyDay, debugUnlimited);
  return !applied.unlimited && applied.remaining <= 0;
}

export function formatQuotaResetCountdown(now, resetAt) {
  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  const resetMs = resetAt instanceof Date ? resetAt.getTime() : Number(resetAt);
  if (!Number.isFinite(nowMs) || !Number.isFinite(resetMs)) return '';
  const totalMinutes = Math.max(1, Math.ceil((resetMs - nowMs) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}
