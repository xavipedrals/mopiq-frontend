import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isRecentFirebaseLogin,
  isTransientBridgeError,
  sessionFirebaseUid,
  sessionMatchesFirebaseUser,
  tokenLooksExpired,
} from './sessionIdentity.js';

test('sessionMatchesFirebaseUser verifies app_metadata or user_metadata firebase_uid', () => {
  const appMetaSession = { user: { app_metadata: { firebase_uid: 'uid-a' }, user_metadata: { firebase_uid: 'stale' } } };
  assert.equal(sessionFirebaseUid(appMetaSession), 'uid-a');
  assert.equal(sessionMatchesFirebaseUser(appMetaSession, 'uid-a'), true);
  assert.equal(sessionMatchesFirebaseUser(appMetaSession, 'uid-b'), false);

  const userMetaSession = { user: { user_metadata: { firebase_uid: 'uid-b' } } };
  assert.equal(sessionMatchesFirebaseUser(userMetaSession, 'uid-b'), true);
  assert.equal(sessionMatchesFirebaseUser(userMetaSession, 'uid-a'), false);

  assert.equal(sessionMatchesFirebaseUser({ user: {} }, 'uid-a'), false);
  assert.equal(sessionMatchesFirebaseUser(null, 'uid-a'), false);
});

test('tokenLooksExpired checks 30s expiry buffer', () => {
  const now = 1_700_000_000_000;
  assert.equal(tokenLooksExpired({ expires_at: Math.floor((now + 20_000) / 1000) }, now), true);
  assert.equal(tokenLooksExpired({ expires_at: Math.floor((now + 60_000) / 1000) }, now), false);
});

test('isTransientBridgeError retries transient bridge/lease errors only', () => {
  assert.equal(isTransientBridgeError({ code: 'functions/unavailable' }), true);
  assert.equal(isTransientBridgeError({ code: 'unavailable', details: { reason: 'bridge_busy' } }), true);
  assert.equal(isTransientBridgeError({ code: 'functions/failed-precondition' }), false);
  assert.equal(isTransientBridgeError(new Error('nope')), false);
});

test('isRecentFirebaseLogin enforces recent sign-in window for account deletion', () => {
  const now = Date.parse('2026-11-20T09:00:00Z');
  assert.equal(isRecentFirebaseLogin('2026-11-20T08:57:00Z', now), true);
  assert.equal(isRecentFirebaseLogin('2026-11-20T08:55:00Z', now), false);
  assert.equal(isRecentFirebaseLogin(null, now), false);
});
