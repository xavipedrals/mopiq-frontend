# Critical System Contract: Auth & Token Management (Web)

## 1. Single Owner & Entry Points

All Firebase authentication, token bridging, and Supabase session management live exclusively under **`src/auth/`**:

- `src/auth/session.js`:
  - `authReady` — Promise resolving once initial Firebase auth state + Supabase bridge settle.
  - `getAccessToken()` — single-flight, identity-verified Supabase JWT provider (handles expiry refresh + Firebase bridge exchange + account-mismatch local sign-out).
  - `getAuthenticatedSupabaseUserId()` — validates session via `getAccessToken()` and returns the verified `supabaseUid` (or `null`).
  - `getCurrentUser()` / `isLoggedIn()` / `hasPendingFirebaseUser()` / `onSessionChange(fn)` / `ensureSession()`.
  - `loginWithEmail`, `registerWithEmail`, `loginWithGoogle`, `loginWithApple`, `resetPassword`, `logout`, `runAccountDeletion`, `deleteFirebaseUser`.
- `src/auth/sessionIdentity.js`:
  - Pure, unit-tested identity & error helpers (`sessionMatchesFirebaseUser`, `tokenLooksExpired`, `isTransientBridgeError`, `isRecentFirebaseLogin`).

## 2. Forbidden Patterns (Enforced by ESLint)

- **NEVER** import `firebase/auth` outside `src/auth/` (and `src/firebaseInit.js`).
- **NEVER** call `supabase.auth.*` (`getSession`, `setSession`, `refreshSession`, `signOut`) outside `src/auth/`.
- **NEVER** read `auth.currentUser` outside `src/auth/`.
- **NEVER** invoke `getSupabaseTokensV1` outside `src/auth/session.js`.
- **NEVER** call `supabase.auth.signOut()` without `{ scope: 'local' }` (global sign-out would log the user out of iOS and Android devices!).

## 3. Non-Negotiable Invariants

1. **Single-flight token acquisition**: Concurrent `getAccessToken()` calls for the same Firebase UID share one in-flight promise (`accessTokenInFlight`).
2. **Account-mismatch isolation**: If a cached Supabase session belongs to a different `firebase_uid`, sign out with `{ scope: 'local' }` before bridging the current Firebase user.
3. **Account deletion fencing**: While `runAccountDeletion(...)` is active (`deletingAccount === true`), auth callbacks and `getAccessToken()` must not re-provision a cloud session.
4. **Transient bridge retry**: `callTokenBridgeWithRetry` retries only `isTransientBridgeError(error)` with forced Firebase ID token refresh (`getIdToken(true)`) on retry.

## 4. Required Verification

1. `npm run lint:check`
2. `npm test` (must include `src/auth/sessionIdentity.test.js`)
3. `npm run type-check`

## 5. Mandatory Handoff Summary

Include a short **Auth & Token Audit** naming the `src/auth/` API used, confirming zero ESLint boundary violations, and reporting test results.
