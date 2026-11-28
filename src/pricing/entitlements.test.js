import test from 'node:test';
import assert from 'node:assert/strict';
import { isProfilePremium, resolveHasPaidAccess } from './entitlements.js';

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
