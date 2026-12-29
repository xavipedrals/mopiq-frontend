import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectIosBrowser,
  parseAuthActionParams,
  resolveAuthActionVerifiedCta,
  runEmailVerificationFlow,
} from './emailAction.js';

test('parseAuthActionParams normalizes strings, arrays, and missing values', () => {
  assert.deepEqual(
    parseAuthActionParams({ mode: ' verifyEmail ', oobCode: [' CODE_1 ', 'CODE_2'], lang: 'es' }),
    { mode: 'verifyEmail', oobCode: 'CODE_1', lang: 'es' },
  );
  assert.deepEqual(
    parseAuthActionParams({}),
    { mode: '', oobCode: '', lang: '' },
  );
});

test('detectIosBrowser identifies iOS devices without matching desktop or Android', () => {
  assert.equal(detectIosBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), true);
  assert.equal(detectIosBrowser('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)'), true);
  assert.equal(detectIosBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9)'), false);
  assert.equal(detectIosBrowser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), false);
});

test('runEmailVerificationFlow returns invalid when oobCode is missing', async () => {
  const result = await runEmailVerificationFlow('   ', {
    checkActionCode: async () => { throw new Error('should not run'); },
    applyActionCode: async () => { throw new Error('should not run'); },
  });
  assert.deepEqual(result, {
    status: 'invalid',
    email: '',
    canResend: false,
    retryable: false,
  });
});

test('runEmailVerificationFlow auto-verifies on load and returns checked email', async () => {
  const calls = [];
  const result = await runEmailVerificationFlow('VALID_CODE', {
    checkActionCode: async (code) => {
      calls.push(`check:${code}`);
      return { data: { email: 'alex@hotmail.com' } };
    },
    applyActionCode: async (code) => {
      calls.push(`apply:${code}`);
    },
    reloadCurrentUser: async () => {
      calls.push('reload');
      return { signedIn: true, email: 'alex@hotmail.com', emailVerified: true };
    },
  });

  assert.deepEqual(calls, ['check:VALID_CODE', 'apply:VALID_CODE', 'reload']);
  assert.deepEqual(result, {
    status: 'verified',
    email: 'alex@hotmail.com',
    canResend: false,
    retryable: false,
  });
});

test('runEmailVerificationFlow treats invalid code as already_verified when signed-in user is verified', async () => {
  const err = Object.assign(new Error('Invalid code'), { code: 'auth/invalid-action-code' });
  let waited = false;
  const result = await runEmailVerificationFlow('CONSUMED_CODE', {
    checkActionCode: async () => { throw err; },
    applyActionCode: async () => { throw err; },
    waitForAuthReady: async () => { waited = true; },
    reloadCurrentUser: async () => ({
      signedIn: true,
      email: 'alex@hotmail.com',
      emailVerified: true,
    }),
  });

  assert.equal(waited, true);
  assert.deepEqual(result, {
    status: 'already_verified',
    email: 'alex@hotmail.com',
    canResend: false,
    retryable: false,
  });
});

test('runEmailVerificationFlow returns expired with canResend only when signed in and unverified', async () => {
  const err = Object.assign(new Error('Expired'), { code: 'auth/expired-action-code' });

  const signedOut = await runEmailVerificationFlow('OLD_CODE', {
    checkActionCode: async () => { throw err; },
    applyActionCode: async () => { throw err; },
    reloadCurrentUser: async () => ({ signedIn: false, email: '', emailVerified: false }),
  });
  assert.deepEqual(signedOut, {
    status: 'expired',
    email: '',
    canResend: false,
    retryable: false,
  });

  const signedInUnverified = await runEmailVerificationFlow('OLD_CODE', {
    checkActionCode: async () => { throw err; },
    applyActionCode: async () => { throw err; },
    reloadCurrentUser: async () => ({
      signedIn: true,
      email: 'alex@hotmail.com',
      emailVerified: false,
    }),
  });
  assert.deepEqual(signedInUnverified, {
    status: 'expired',
    email: 'alex@hotmail.com',
    canResend: true,
    retryable: false,
  });
});

test('runEmailVerificationFlow returns retryable error on network failure', async () => {
  const err = Object.assign(new Error('Offline'), { code: 'auth/network-request-failed' });
  const result = await runEmailVerificationFlow('CODE_NET', {
    checkActionCode: async () => { throw err; },
    applyActionCode: async () => { throw new Error('should not run after network error'); },
  });
  assert.deepEqual(result, {
    status: 'error',
    email: '',
    canResend: false,
    retryable: true,
  });
});

test('resolveAuthActionVerifiedCta adapts to iOS, signed-in onboarding, signed-in decks, and signed-out', () => {
  assert.deepEqual(
    resolveAuthActionVerifiedCta({ signedIn: true, needsOnboarding: false, isIos: false, webDestination: '/decks' }),
    {
      primary: { kind: 'route', to: '/decks', label: 'Go to your decks' },
      secondary: null,
      showCloseTabNote: true,
    },
  );

  assert.deepEqual(
    resolveAuthActionVerifiedCta({
      signedIn: true,
      needsOnboarding: true,
      isIos: false,
      webDestination: '/onboarding',
    }),
    {
      primary: {
        kind: 'route',
        to: '/onboarding',
        label: 'Personalize my study plan',
      },
      secondary: null,
      showCloseTabNote: true,
    },
  );

  assert.deepEqual(
    resolveAuthActionVerifiedCta({ signedIn: false, needsOnboarding: false, isIos: false, webDestination: '/decks' }),
    {
      primary: { kind: 'route', to: '/login', label: 'Log in to Mopiq' },
      secondary: null,
      showCloseTabNote: true,
    },
  );

  assert.deepEqual(
    resolveAuthActionVerifiedCta({ signedIn: false, needsOnboarding: false, isIos: true, webDestination: '/decks' }),
    {
      primary: { kind: 'app', href: 'ankicards://home', label: 'Open Mopiq App' },
      secondary: { kind: 'route', to: '/login', label: 'Log in on Mopiq Web' },
      showCloseTabNote: false,
    },
  );
});
