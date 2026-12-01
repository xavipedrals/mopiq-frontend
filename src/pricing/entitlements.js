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

export const CHECKOUT_PENDING_MAX_AGE_MS = 15 * 60 * 1000;

/**
 * Returns true when the visitor appears to have just returned from Paddle Checkout,
 * either via URL query (`checkout=1` or Paddle `_ptxn`) or a recent sessionStorage timestamp.
 */
export function hasPostCheckoutSignal(
  query = {},
  checkoutMarkedAt = null,
  now = Date.now(),
  maxAgeMs = CHECKOUT_PENDING_MAX_AGE_MS,
) {
  if (query?.checkout === '1' || query?.checkout === 'true') return true;
  if (typeof query?._ptxn === 'string' && query._ptxn.trim().length > 0) return true;
  if (
    typeof checkoutMarkedAt === 'number'
    && Number.isFinite(checkoutMarkedAt)
    && checkoutMarkedAt > 0
    && now >= checkoutMarkedAt
    && now - checkoutMarkedAt <= maxAgeMs
  ) {
    return true;
  }
  return false;
}

/**
 * Decides what `/welcome` should show once auth and profile entitlement are loaded:
 * - `'ready'`: account already has paid Plus access -> show confirmation.
 * - `'activating'`: just returned from Paddle Checkout while webhook is in flight -> poll.
 * - `'redirect'`: non-Plus user visiting `/welcome` directly -> redirect away.
 */
export function resolveWelcomeAccess({ isPremium, hasCheckoutSignal }) {
  if (isPremium === true) return 'ready';
  if (hasCheckoutSignal === true) return 'activating';
  return 'redirect';
}
