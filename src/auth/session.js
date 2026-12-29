import { httpsCallable } from 'firebase/functions';
import {
  GoogleAuthProvider,
  OAuthProvider,
  applyActionCode,
  checkActionCode,
  createUserWithEmailAndPassword,
  deleteUser,
  getAdditionalUserInfo,
  onAuthStateChanged,
  reload,
  sendPasswordResetEmail,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, functions } from '../firebaseInit';
import { supabase } from '../supabaseInit';
import { registerWebDevice } from '../api/userDevice';
import { clearDeckCache } from '../api/deckCache';
import { clearCardTtsCache } from '../study/cardTtsPlayer';
import { trackWebLogin } from '../analytics';
import { isLocalDebugHost } from '../debug/flags';
import {
  isRecentFirebaseLogin,
  isTransientBridgeError,
  sessionMatchesFirebaseUser,
  tokenLooksExpired,
} from './sessionIdentity';
import { runEmailVerificationFlow } from './emailAction';

const getSupabaseTokens = httpsCallable(functions, 'getSupabaseTokensV1');
const sendSignupVerificationEmail = httpsCallable(functions, 'sendSignupVerificationEmailV1');
const sendVerificationEmailCallable = httpsCallable(functions, 'sendVerificationEmailV1');

let readyResolve;
export const authReady = new Promise((resolve) => {
  readyResolve = resolve;
});

const listeners = new Set();
const newAccountListeners = new Set();
let currentUser = null;
let accessTokenInFlight = null;
let accessTokenInFlightUid = null;
let deletingAccount = false;

function notify() {
  for (const fn of listeners) fn(currentUser);
}

function sessionUserFrom(firebaseUser, supabaseUid) {
  return {
    firebaseUid: firebaseUser.uid,
    email: firebaseUser.email,
    name: firebaseUser.displayName || '',
    supabaseUid,
  };
}

function trackWebSession() {
  if (!currentUser) return;
  void getAccessToken()
    .then((token) => (token ? registerWebDevice(token) : null))
    .catch((error) => {
      console.warn('Could not register web device', error);
    });
}

async function syncCurrentUserFromSupabaseSession(firebaseUser) {
  if (!firebaseUser || auth.currentUser?.uid !== firebaseUser.uid) {
    currentUser = null;
    return null;
  }
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id || !sessionMatchesFirebaseUser(session, firebaseUser.uid)) {
    currentUser = null;
    return null;
  }
  currentUser = sessionUserFrom(firebaseUser, session.user.id);
  return currentUser;
}

export async function getAccessToken() {
  const uid = auth.currentUser?.uid || null;
  if (!uid) return null;
  if (accessTokenInFlight && accessTokenInFlightUid === uid) return accessTokenInFlight;
  const pending = loadAccessToken(uid).finally(() => {
    if (accessTokenInFlight === pending) {
      accessTokenInFlight = null;
      accessTokenInFlightUid = null;
    }
  });
  accessTokenInFlight = pending;
  accessTokenInFlightUid = uid;
  return pending;
}

async function loadAccessToken(expectedUid) {
  if (deletingAccount || auth.currentUser?.uid !== expectedUid) return null;
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token && sessionMatchesFirebaseUser(session, expectedUid)) {
    if (!tokenLooksExpired(session)) {
      return session.access_token;
    }
    const refreshed = await supabase.auth.refreshSession();
    if (
      !refreshed.error &&
      refreshed.data.session?.access_token &&
      sessionMatchesFirebaseUser(refreshed.data.session, expectedUid)
    ) {
      return refreshed.data.session.access_token;
    }
  } else if (session) {
    // Cached Supabase session belongs to a different Firebase user; clear locally
    // before re-bridging so sibling devices are never signed out.
    await clearCardTtsCache();
    await supabase.auth.signOut({ scope: 'local' });
  }
  await bridgeSupabaseSession(expectedUid);
  if (auth.currentUser?.uid !== expectedUid) return null;
  const { data: { session: bridgedSession } } = await supabase.auth.getSession();
  if (!bridgedSession?.access_token || !sessionMatchesFirebaseUser(bridgedSession, expectedUid)) {
    return null;
  }
  return bridgedSession.access_token;
}

export function onSessionChange(fn) {
  listeners.add(fn);
  fn(currentUser);
  return () => listeners.delete(fn);
}

export function onNewAccountSignIn(fn) {
  newAccountListeners.add(fn);
  return () => newAccountListeners.delete(fn);
}

async function notifyNewAccountSignIn() {
  for (const fn of newAccountListeners) {
    try {
      await fn(currentUser);
    } catch (error) {
      console.warn('New-account hook failed', error);
    }
  }
}

export function getCurrentUser() {
  return currentUser;
}

export function isLoggedIn() {
  return Boolean(currentUser);
}

/** True when Firebase holds a restored user even if the Supabase bridge has not completed yet. */
export function hasPendingFirebaseUser() {
  return Boolean(auth.currentUser);
}

/**
 * Ensures the Supabase session is valid and identity-bound to the current
 * Firebase user, then returns the verified Supabase user ID (or null).
 */
export async function getAuthenticatedSupabaseUserId() {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser || deletingAccount) return null;
  const token = await getAccessToken();
  if (!token) return null;
  if (currentUser?.firebaseUid === firebaseUser.uid && currentUser?.supabaseUid) {
    return currentUser.supabaseUid;
  }
  const synced = await syncCurrentUserFromSupabaseSession(firebaseUser);
  return synced?.supabaseUid || null;
}

async function callTokenBridgeWithRetry(firebaseUser, attempts = 3) {
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (auth.currentUser?.uid !== firebaseUser.uid) {
      return null;
    }
    try {
      if (attempt > 0) {
        await firebaseUser.getIdToken(true);
      }
      return await getSupabaseTokens();
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1 || !isTransientBridgeError(error)) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function bridgeSupabaseSession(expectedUid) {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser || (expectedUid && firebaseUser.uid !== expectedUid)) {
    await supabase.auth.signOut({ scope: 'local' });
    currentUser = null;
    return;
  }
  const result = await callTokenBridgeWithRetry(firebaseUser);
  if (!result || auth.currentUser?.uid !== firebaseUser.uid) {
    return;
  }
  const data = result.data || {};
  if (!data.access_token || !data.refresh_token) {
    throw new Error('Could not create a study session. Please try again.');
  }
  const { error } = await supabase.auth.setSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
  });
  if (error) throw error;
  if (auth.currentUser?.uid !== firebaseUser.uid) {
    await supabase.auth.signOut({ scope: 'local' });
    currentUser = null;
    return;
  }
  currentUser = sessionUserFrom(firebaseUser, data.supabase_uid);
}

onAuthStateChanged(auth, async (user) => {
  if (deletingAccount) {
    readyResolve();
    return;
  }
  try {
    if (user) {
      const token = await getAccessToken();
      if (!token) {
        currentUser = null;
      } else {
        await syncCurrentUserFromSupabaseSession(user);
      }
    } else {
      await clearCardTtsCache();
      await supabase.auth.signOut({ scope: 'local' });
      currentUser = null;
    }
  } catch (error) {
    console.error('Auth bridge failed', error);
    currentUser = null;
  } finally {
    notify();
    trackWebSession();
    readyResolve();
  }
});

async function completeSignIn(trackLogin = true) {
  const firebaseUser = auth.currentUser;
  const token = await getAccessToken();
  if (token && firebaseUser) {
    await syncCurrentUserFromSupabaseSession(firebaseUser);
  }
  notify();
  trackWebSession();
  if (trackLogin) void trackWebLogin();
  return Boolean(token && currentUser);
}

/**
 * Reads the identity-verified Supabase user_metadata for `expectedSupabaseUid`.
 * Kept in `src/auth/session.js` so `supabase.auth.*` remains single-owned by `src/auth/`.
 */
export async function readAuthenticatedUserMetadata(expectedSupabaseUid) {
  if (!expectedSupabaseUid || currentUser?.supabaseUid !== expectedSupabaseUid) {
    return { metadata: null, error: null };
  }
  const token = await getAccessToken();
  if (!token || currentUser?.supabaseUid !== expectedSupabaseUid) {
    return { metadata: null, error: null };
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || data?.user?.id !== expectedSupabaseUid) {
    return { metadata: null, error: error || null };
  }
  return { metadata: data.user.user_metadata || {}, error: null };
}

/**
 * Updates the identity-verified Supabase user_metadata for `expectedSupabaseUid`.
 * Kept in `src/auth/session.js` so `supabase.auth.*` remains single-owned by `src/auth/`.
 */
export async function updateAuthenticatedUserMetadata(expectedSupabaseUid, patch) {
  if (!expectedSupabaseUid || currentUser?.supabaseUid !== expectedSupabaseUid) {
    return { metadata: null, error: new Error('Session changed while updating user metadata.') };
  }
  const token = await getAccessToken();
  if (!token || currentUser?.supabaseUid !== expectedSupabaseUid) {
    return { metadata: null, error: new Error('Session changed while updating user metadata.') };
  }
  const { data, error } = await supabase.auth.updateUser({ data: patch });
  if (error || data?.user?.id !== expectedSupabaseUid) {
    return { metadata: null, error: error || new Error('User metadata update was not confirmed.') };
  }
  return { metadata: data.user.user_metadata || {}, error: null };
}

export async function loginWithEmail(email, password) {
  await signInWithEmailAndPassword(auth, email, password);
  return completeSignIn(true);
}

export async function registerWithEmail(name, email, password) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (name) {
    await updateProfile(result.user, { displayName: name });
  }
  try {
    await sendSignupVerificationEmail();
  } catch (error) {
    console.warn('Could not confirm signup verification email', error?.code);
  }
  const ready = await completeSignIn(false);
  if (ready) await notifyNewAccountSignIn();
  return ready;
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const isNew = Boolean(getAdditionalUserInfo(result)?.isNewUser);
  const ready = await completeSignIn(true);
  if (ready && isNew) await notifyNewAccountSignIn();
  return ready;
}

export async function loginWithApple() {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const result = await signInWithPopup(auth, provider);
  const isNew = Boolean(getAdditionalUserInfo(result)?.isNewUser);
  const ready = await completeSignIn(true);
  if (ready && isNew) await notifyNewAccountSignIn();
  return ready;
}

export async function updateAccountDisplayName(name) {
  const user = auth.currentUser;
  const trimmed = String(name || '').trim();
  if (!user || !trimmed) return;
  await updateProfile(user, { displayName: trimmed });
  if (currentUser) {
    currentUser = { ...currentUser, name: trimmed };
    notify();
  }
}

export async function signInWithImpersonationToken(token) {
  if (!isLocalDebugHost()) {
    throw new Error('Impersonation is only available on localhost.');
  }
  const trimmed = String(token || '').trim();
  if (!trimmed) throw new Error('Paste a custom token.');
  clearDeckCache();
  await clearCardTtsCache();
  await signInWithCustomToken(auth, trimmed);
  await completeSignIn(false);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

async function reloadCurrentFirebaseUserSnapshot() {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) {
    return { signedIn: false, email: '', emailVerified: false };
  }
  await reload(user);
  const refreshed = auth.currentUser;
  if (!refreshed || refreshed.uid !== user.uid) {
    return { signedIn: false, email: '', emailVerified: false };
  }
  return {
    signedIn: true,
    email: refreshed.email || '',
    emailVerified: Boolean(refreshed.emailVerified),
  };
}

export async function verifyEmailActionCode(oobCode) {
  return runEmailVerificationFlow(oobCode, {
    checkActionCode: (code) => checkActionCode(auth, code),
    applyActionCode: (code) => applyActionCode(auth, code),
    waitForAuthReady: () => authReady,
    reloadCurrentUser: reloadCurrentFirebaseUserSnapshot,
  });
}

export async function requestVerificationEmailResend() {
  const result = await sendVerificationEmailCallable();
  return result?.data || { status: 'sent' };
}

export async function logout() {
  currentUser = null;
  clearDeckCache();
  await clearCardTtsCache();
  await firebaseSignOut(auth);
  await supabase.auth.signOut({ scope: 'local' });
  notify();
}

export function hasRecentFirebaseLogin() {
  return isRecentFirebaseLogin(auth.currentUser?.metadata?.lastSignInTime);
}

export async function runAccountDeletion(operation) {
  deletingAccount = true;
  try {
    return await operation();
  } finally {
    deletingAccount = false;
  }
}

export async function deleteFirebaseUser() {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) {
    const error = new Error('Not signed in');
    error.code = 'auth/user-not-found';
    throw error;
  }
  await deleteUser(user);
}

export async function ensureSession() {
  await authReady;
  if (auth.currentUser) {
    const token = await getAccessToken();
    if (token) {
      await syncCurrentUserFromSupabaseSession(auth.currentUser);
      notify();
      trackWebSession();
    }
  }
  return currentUser;
}
