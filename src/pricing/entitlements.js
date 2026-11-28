/**
 * Single source of truth for resolving paid/premium access on Mopiq Web.
 * Server `hasPaidAccess` (`has_paid_access`) is authoritative when present;
 * legacy `is_premium` is only consulted when `hasPaidAccess` is omitted.
 * See docs/critical-systems/payments-entitlements.md.
 */
export function resolveHasPaidAccess(row = {}, extras = {}) {
  if (extras.hasPaidAccess === true) return true;
  if (extras.hasPaidAccess === false) return false;
  return row?.is_premium === true || row?.isPremium === true;
}

export function isProfilePremium(profile) {
  return profile?.isPremium === true;
}
