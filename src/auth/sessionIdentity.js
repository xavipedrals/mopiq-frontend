export function sessionFirebaseUid(session) {
  const user = session?.user;
  if (!user) return null;
  const uid = user.app_metadata?.firebase_uid || user.user_metadata?.firebase_uid || null;
  return typeof uid === 'string' && uid.trim() !== '' ? uid : null;
}

export function sessionMatchesFirebaseUser(session, firebaseUid) {
  if (!firebaseUid) return false;
  return sessionFirebaseUid(session) === firebaseUid;
}

export function tokenLooksExpired(session, nowMs = Date.now(), bufferMs = 30_000) {
  const expiresAt = Number(session?.expires_at || 0) * 1000;
  return Boolean(expiresAt && expiresAt < nowMs + bufferMs);
}

const TRANSIENT_BRIDGE_CODES = new Set([
  'unavailable',
  'functions/unavailable',
  'deadline-exceeded',
  'functions/deadline-exceeded',
  'internal',
  'functions/internal',
  'unauthenticated',
  'functions/unauthenticated',
]);

export function isTransientBridgeError(error) {
  const code = String(error?.code || '').toLowerCase();
  if (TRANSIENT_BRIDGE_CODES.has(code)) return true;
  const reason = String(error?.details?.reason || '').toLowerCase();
  return reason === 'bridge_busy' || reason === 'bridge_lease_unavailable';
}

export function isRecentFirebaseLogin(lastSignInTime, nowMs = Date.now(), maxAgeMs = 4 * 60 * 1000) {
  if (!lastSignInTime) return false;
  const parsed = Date.parse(lastSignInTime);
  if (Number.isNaN(parsed)) return false;
  const age = nowMs - parsed;
  return age >= -60_000 && age <= maxAgeMs;
}
