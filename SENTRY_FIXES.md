# Sentry fix log

Which `mopiq-web` Sentry issues were addressed, when they were deployed, and whether the fix held.
**Read this before working on any Sentry issue** (people and agents alike).

## How to use

1. Before investigating or fixing an issue, search this file for its ID (e.g. `MOPIQ-WEB-2`).
   - `attempted`: a fix exists in the repo, not deployed yet. Don't re-implement it; deploy or review it instead.
   - `deployed`: the fix is live in production. Don't re-fix it unless new events occur **after** the deployed commit/timestamp.
   - `confirmed`: the fix held with 0 post-deploy events and the Sentry issue was resolved. If it reappears after that point, it's a regression.
   - `regressed`: the earlier fix didn't hold after deploy. Read its notes and rethink the approach; don't repeat it.
   - `wont-fix`: synthetic probe, noise, or expected behaviour; leave it alone unless something changes.
2. When fixing an issue, add or update its row with the commit, deploy UTC timestamp, and approach.
3. Put the Sentry ID in the commit message and regression test, e.g. `Fix IndexedDB error (MOPIQ-WEB-5)`.
4. After deploying, check Sentry for events after the deploy timestamp (and resolve the Sentry issue once verified), then mark the row `confirmed` or `regressed`.

Statuses: `attempted` (in repo, not deployed) → `deployed` (live in prod) → `confirmed` or `regressed` (or `wont-fix`).

## Fixes

| Sentry issue | Problem | Status | Commit | Deployed (UTC) | Fixed by | Approach / notes |
| --- | --- | --- | --- | --- | --- | --- |
| [MOPIQ-WEB-1](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-1) | Initial Sentry verification error (`Mopiq web Sentry verification 2026-11-05`) | wont-fix | — | — | Xavi | Synthetic setup verification event (`2026-11-05`); archived forever in Sentry. |
| [MOPIQ-WEB-6](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-6) / [MOPIQ-WEB-7](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-7) / [MOPIQ-WEB-F](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-F) / [MOPIQ-WEB-4](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-4) / [MOPIQ-WEB-5](https://xavier-pedrals-camprubi.sentry.io/issues/MOPIQ-WEB-5) | Unhandled IndexedDB rejections (`UnknownError` / `AbortError` / `ReferenceError: indexedDB is not defined`) from Firebase Auth's `IndexedDBLocalPersistence` unguarded 800ms poller and startup init | attempted | unstaged | — | Agent | Replaced `getAuth(app)` in `src/firebaseInit.js` with `initializeAuth` + `browserPopupRedirectResolver` and `selectFirebaseAuthPersistence` (`src/auth/authPersistence.js`), prioritizing `[browserLocalPersistence, browserSessionPersistence]` and appending `indexedDBLocalPersistence` only as a one-time trailing migration source when `localStorage` is writable, `indexedDB` exists, no `firebase:authUser:*` key exists yet, and a Mopiq Supabase session exists in `localStorage`. Verified with unit tests (`src/auth/authPersistence.test.js`) and Playwright browser tests (`e2e/auth-persistence.spec.ts`) covering anonymous visitors, missing/broken IndexedDB, seamless IDB→localStorage migration, and reload persistence. |
