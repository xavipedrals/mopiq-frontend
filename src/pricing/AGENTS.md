# Payments, Paywall & Premium Entitlements (Critical System)

This directory (plus `src/api/paddleBilling.js`) is the **single owner** for `@paddle/paddle-js`, pricing configuration, and premium entitlement resolution (`entitlements.js`) on Mopiq Web.

Before editing any file here, read [`docs/critical-systems/payments-entitlements.md`](../../docs/critical-systems/payments-entitlements.md).

- Never import `@paddle/paddle-js` or read raw `.is_premium` outside this directory.
- Run `npm run lint:check && npm test && npm run type-check` before handing off.
