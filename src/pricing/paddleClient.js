import { initializePaddle } from '@paddle/paddle-js';
import { readPaddleConfig } from './paddleConfig.js';

const MAX_OBSERVED_TRANSACTIONS = 100;
const CHECKOUT_MARKER_KEY = 'mopiq:paddleCheckoutStartedAt';

export function markCheckoutStarted(storage = typeof sessionStorage !== 'undefined' ? sessionStorage : null, now = Date.now()) {
  try {
    storage?.setItem(CHECKOUT_MARKER_KEY, String(now));
  } catch {
    // ignore storage errors in restricted browsing contexts
  }
}

export function readCheckoutStartedAt(storage = typeof sessionStorage !== 'undefined' ? sessionStorage : null) {
  try {
    const raw = storage?.getItem(CHECKOUT_MARKER_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function clearCheckoutStarted(storage = typeof sessionStorage !== 'undefined' ? sessionStorage : null) {
  try {
    storage?.removeItem(CHECKOUT_MARKER_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Pure helper creating a bounded deduplicator for Paddle `checkout.completed`
 * events so duplicate SDK callbacks never emit duplicate purchase analytics.
 */
export function createCheckoutTracker(onConfirmed, maxEntries = MAX_OBSERVED_TRANSACTIONS) {
  const observed = new Set();
  return function handlePaddleEvent(event) {
    const id = event?.data?.transaction_id;
    if (event?.name !== 'checkout.completed' || !id || observed.has(id)) return false;
    if (observed.size >= maxEntries) {
      observed.delete(observed.values().next().value);
    }
    observed.add(id);
    if (typeof onConfirmed === 'function') {
      void onConfirmed(id);
    }
    return true;
  };
}

/**
 * Single owner for initializing Paddle.js on Mopiq Web.
 * See docs/critical-systems/payments-entitlements.md.
 */
export async function loadPaddleClient({ onPurchaseConfirmed } = {}) {
  const { environment, token } = readPaddleConfig();
  const trackCheckoutEvent = createCheckoutTracker(onPurchaseConfirmed);
  const paddle = await initializePaddle({
    environment,
    token,
    ...(environment === 'production' ? { eventCallback: trackCheckoutEvent } : {}),
  });
  if (!paddle) {
    throw new Error('Paddle.js did not initialize.');
  }
  return paddle;
}

export async function previewPlanQuotes(paddle, priceIds, countryCode = '') {
  const address = countryCode ? { countryCode } : undefined;
  const preview = await paddle.PricePreview({
    items: [
      { priceId: priceIds.month, quantity: 1 },
      { priceId: priceIds.year, quantity: 1 },
    ],
    ...(address ? { address } : {}),
  });
  const quotes = {};
  for (const item of preview.data.details.lineItems) {
    quotes[item.price.id] = {
      formatted: item.formattedTotals.total,
      lowest: item.totals.total,
      trialPeriod: item.price.trialPeriod,
    };
  }
  return {
    quotes,
    currency: preview.data.currencyCode,
  };
}

export function openPlusCheckout(paddle, { priceId, user, origin }) {
  markCheckoutStarted();
  paddle.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    ...(user?.email ? { customer: { email: user.email } } : {}),
    ...(user?.supabaseUid ? { customData: { user_id: user.supabaseUid } } : {}),
    settings: {
      displayMode: 'overlay',
      variant: 'one-page',
      successUrl: `${origin}/welcome?checkout=1`,
    },
  });
}
