const INVALID_OR_EXPIRED_CODES = new Set([
  'auth/invalid-action-code',
  'auth/expired-action-code',
  'auth/user-disabled',
  'auth/user-not-found',
]);

function firstQueryValue(value) {
  if (Array.isArray(value)) return firstQueryValue(value[0]);
  return typeof value === 'string' ? value.trim() : '';
}

export function parseAuthActionParams(query) {
  return {
    mode: firstQueryValue(query?.mode),
    oobCode: firstQueryValue(query?.oobCode),
    lang: firstQueryValue(query?.lang),
  };
}

export function isInvalidOrExpiredActionError(error) {
  return Boolean(error && typeof error.code === 'string' && INVALID_OR_EXPIRED_CODES.has(error.code));
}

export function isNetworkActionError(error) {
  return error?.code === 'auth/network-request-failed';
}

export function detectIosBrowser(userAgent = '') {
  return /iPhone|iPad|iPod/i.test(String(userAgent || ''));
}

/**
 * Pure, unit-tested email verification flow orchestrator.
 * Automatically verifies an `oobCode` on load and handles Safe Links / page
 * refresh gracefully when the signed-in account is already verified.
 */
export async function runEmailVerificationFlow(oobCode, {
  checkActionCode,
  applyActionCode,
  waitForAuthReady = async () => {},
  reloadCurrentUser = async () => ({ signedIn: false, email: '', emailVerified: false }),
}) {
  const code = String(oobCode || '').trim();
  if (!code) {
    return { status: 'invalid', email: '', canResend: false, retryable: false };
  }

  let verifiedEmail = '';
  let precheckError = null;
  try {
    const info = await checkActionCode(code);
    if (typeof info?.data?.email === 'string') {
      verifiedEmail = info.data.email.trim();
    }
  } catch (error) {
    precheckError = error;
  }

  if (precheckError && !isInvalidOrExpiredActionError(precheckError)) {
    // Only short-circuit on non-invalid errors if it's a clear network failure;
    // otherwise let applyActionCode remain authoritative.
    if (isNetworkActionError(precheckError)) {
      return { status: 'error', email: '', canResend: false, retryable: true };
    }
  }

  try {
    await applyActionCode(code);
    let snapshot = { signedIn: false, email: '', emailVerified: false };
    try {
      snapshot = await reloadCurrentUser();
    } catch {
      // Do not fail a completed verification if reloading local user metadata blips.
    }
    return {
      status: 'verified',
      email: verifiedEmail || snapshot.email || '',
      canResend: false,
      retryable: false,
    };
  } catch (error) {
    if (isInvalidOrExpiredActionError(error)) {
      let snapshot = { signedIn: false, email: '', emailVerified: false };
      try {
        await waitForAuthReady();
        snapshot = await reloadCurrentUser();
      } catch {
        // Fall through to expired state if we cannot confirm current session state.
      }
      if (snapshot.signedIn && snapshot.emailVerified) {
        return {
          status: 'already_verified',
          email: verifiedEmail || snapshot.email || '',
          canResend: false,
          retryable: false,
        };
      }
      return {
        status: 'expired',
        email: verifiedEmail || snapshot.email || '',
        canResend: Boolean(snapshot.signedIn && !snapshot.emailVerified),
        retryable: false,
      };
    }

    return {
      status: 'error',
      email: verifiedEmail,
      canResend: false,
      retryable: true,
    };
  }
}

/**
 * Resolves the primary and optional secondary CTAs once email verification succeeds.
 */
export function resolveAuthActionVerifiedCta({
  signedIn,
  needsOnboarding,
  isIos,
  webDestination = '/decks',
  appDeepLinkScheme = 'ankicards://',
}) {
  if (isIos) {
    return {
      primary: { kind: 'app', href: `${appDeepLinkScheme}home`, label: 'Open Mopiq App' },
      secondary: signedIn
        ? {
            kind: 'route',
            to: webDestination,
            label: needsOnboarding ? 'Personalize on Mopiq Web' : 'Continue on Mopiq Web',
          }
        : { kind: 'route', to: '/login', label: 'Log in on Mopiq Web' },
      showCloseTabNote: false,
    };
  }

  if (signedIn) {
    return {
      primary: {
        kind: 'route',
        to: webDestination,
        label: needsOnboarding ? 'Personalize my study plan' : 'Go to your decks',
      },
      secondary: null,
      showCloseTabNote: true,
    };
  }

  return {
    primary: { kind: 'route', to: '/login', label: 'Log in to Mopiq' },
    secondary: null,
    showCloseTabNote: true,
  };
}
