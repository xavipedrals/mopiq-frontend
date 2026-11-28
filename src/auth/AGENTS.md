# Auth & Token Management (Critical System)

This directory is the **single owner** for Firebase Auth, Firebase↔Supabase token bridging, and Supabase session lifecycle on Mopiq Web.

Before editing any file here, read [`docs/critical-systems/auth-tokens.md`](../../docs/critical-systems/auth-tokens.md).

- Keep all `firebase/auth`, `supabase.auth.*`, `auth.currentUser`, and `getSupabaseTokensV1` calls here.
- Always sign out Supabase with `{ scope: 'local' }`.
- Run `npm run lint:check && npm test` before handing off.
