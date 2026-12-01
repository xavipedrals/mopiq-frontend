import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHECKOUT_PENDING_MAX_AGE_MS,
  hasPostCheckoutSignal,
  isProfilePremium,
  resolveHasPaidAccess,
  resolveWelcomeAccess,
} from './entitlements.js';

test('resolveHasPaidAccess treats explicit extras.hasPaidAccess as authoritative over legacy is_premium', () => {
  assert.equal(resolveHasPaidAccess({ is_premium: true }, { hasPaidAccess: false }), false);
  assert.equal(resolveHasPaidAccess({ is_premium: false }, { hasPaidAccess: true }), true);
  assert.equal(resolveHasPaidAccess({ isPremium: true }, { hasPaidAccess: false }), false);
});

test('resolveHasPaidAccess falls back to row.is_premium / row.isPremium only when hasPaidAccess is omitted', () => {
  assert.equal(resolveHasPaidAccess({ is_premium: true }, {}), true);
  assert.equal(resolveHasPaidAccess({ isPremium: true }, {}), true);
  assert.equal(resolveHasPaidAccess({ is_premium: false }, {}), false);
  assert.equal(resolveHasPaidAccess({}, {}), false);
});

test('isProfilePremium returns strictly true only when profile.isPremium === true', () => {
  assert.equal(isProfilePremium({ isPremium: true }), true);
  assert.equal(isProfilePremium({ isPremium: false }), false);
  assert.equal(isProfilePremium({ isPremium: 'true' }), false);
  assert.equal(isProfilePremium(null), false);
});

test('hasPostCheckoutSignal recognizes checkout query params, _ptxn, and recent checkout timestamps', () => {
  const now = 1_700_000_000_000;
  assert.equal(hasPostCheckoutSignal({ checkout: '1' }, null, now), true);
  assert.equal(hasPostCheckoutSignal({ _ptxn: 'txn_01abc' }, null, now), true);
  assert.equal(hasPostCheckoutSignal({}, now - 60_000, now), true);
  assert.equal(hasPostCheckoutSignal({}, now - CHECKOUT_PENDING_MAX_AGE_MS - 1, now), false);
  assert.equal(hasPostCheckoutSignal({}, now + 1000, now), false);
  assert.equal(hasPostCheckoutSignal({}, null, now), false);
});

test('resolveWelcomeAccess gates /welcome to Plus users or active post-checkout returns', () => {
  assert.equal(resolveWelcomeAccess({ isPremium: true, hasCheckoutSignal: false }), 'ready');
  assert.equal(resolveWelcomeAccess({ isPremium: true, hasCheckoutSignal: true }), 'ready');
  assert.equal(resolveWelcomeAccess({ isPremium: false, hasCheckoutSignal: true }), 'activating');
  assert.equal(resolveWelcomeAccess({ isPremium: false, hasCheckoutSignal: false }), 'redirect');
});
