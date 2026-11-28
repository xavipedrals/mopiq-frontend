# Critical System Contract: Payments, Paywall & Premium Entitlements (Web)

## 1. Single Owner & Entry Points

All Paddle.js SDK integration, pricing configuration, and premium entitlement resolution live under **`src/pricing/`** and **`src/api/paddleBilling.js`**:

- **Entitlement Resolution**: `src/pricing/entitlements.js`
  - `resolveHasPaidAccess(row, extras)` — single source of truth used by `mapDisplayProfileRow` (`extras.hasPaidAccess` is authoritative; legacy `row.is_premium` is fallback only when `hasPaidAccess` is omitted).
  - `isProfilePremium(profile)` — strict boolean check (`profile?.isPremium === true`).
- **Paddle.js Client**: `src/pricing/paddleClient.js`
  - `loadPaddleClient({ onPurchaseConfirmed })` — sole owner of `initializePaddle` + bounded `checkout.completed` deduplication (`createCheckoutTracker`).
  - `previewPlanQuotes(paddle, priceIds, countryCode)` — localized `PricePreview` wrapper.
  - `openPlusCheckout(paddle, { priceId, user, origin })` — checkout overlay attaching `customer.email`, `customData.user_id`, and `/welcome` `successUrl`.
- **Pricing Config & Visibility**: `src/pricing/paddleConfig.js`, `src/pricing/plan.js`, `src/pricing/money.js`, `src/pricing/visibility.js`.
- **Billing Portal**: `src/api/paddleBilling.js` (`openPaddlePortal()` calling `create_paddle_portal_session` with a validated `getAccessToken()`).

## 2. Forbidden Patterns (Enforced by ESLint)

- **NEVER** import `@paddle/paddle-js` outside `src/pricing/`.
- **NEVER** read raw `.is_premium` outside `src/pricing/entitlements.js`—always use mapped `profile.isPremium` / `isProfilePremium(profile)`.
- **NEVER** mix sandbox (`test_`) and production (`live_`) Paddle tokens (`readPaddleConfig()` enforces this).
- **NEVER** allow checkout when `selectedQuote.trialPeriod` is unexpectedly present on web plans without explicit copy/product approval.

## 3. Non-Negotiable Invariants

1. **Identity-linked checkout**: Checkout passes `customData.user_id = user.supabaseUid` and requires sign-in + fresh entitlement check (`!alreadyPlus`) before opening Paddle Checkout.
2. **Server-authoritative entitlements**: `has_paid_access === false` overrides stale `is_premium === true`.
3. **Deduplicated purchase tracking**: `createCheckoutTracker` prevents duplicate `purchase_confirmed` events per `transaction_id`.
4. **Pricing visibility gate**: `/pricing` respects `loadWebPricingEnabled()` in `src/router.ts`.

## 4. Required Verification

1. `npm run lint:check`
2. `npm test` (must include `src/pricing/*.test.js` and `src/profile/mapProfile.test.js`)
3. `npm run type-check` and `npm run build`

## 5. Mandatory Handoff Summary

Include a short **Payments & Entitlements Audit** confirming single-owner routing through `src/pricing/`, zero ESLint boundary violations, and passing tests/build.
