# Critical System Contract: Onboarding, Welcome & Auth Routing (Web)

## 1. Single Owner & Entry Points

- **Route Guards & Entry Routing**: `src/router.ts`
  - Enforces `authReady`, `meta.requiresAuth` redirect (`/?login=1&next=...`), `/pricing` visibility check (`loadWebPricingEnabled()`), and `/welcome` post-checkout landing.
- **Sign-In / Registration Sheet**: `src/components/Login.vue`
  - Routes all auth state checks through `src/auth/session.js` (`authReady`, `isLoggedIn`, `hasPendingFirebaseUser`, `ensureSession`, `loginWith*`, `registerWithEmail`).
- **Post-Checkout Welcome**: `src/components/Welcome.vue`
  - Landing target of Paddle Checkout `successUrl` (`/welcome`), tracking `onboarding_welcome_shown` / `onboarding_welcome_completed`.

## 2. Non-Negotiable Invariants

1. **Auth readiness before protected routes**: `router.beforeEach` must await `authReady` before redirecting `meta.requiresAuth` routes (except `meta.skipAuthReady`, e.g. `/delete-account`).
2. **Post-checkout return path**: `/welcome` must remain reachable as Paddle's `successUrl`.
3. **Clean session handoff**: `Login.vue` must never bypass `src/auth/session.js` or touch `firebaseInit` directly.

## 3. Required Verification

1. `npm run lint:check`
2. `npm test`
3. `npm run type-check` and `npm run build`
