# Critical System Contract: Backend Supabase Migrations & Production Contracts

Backend SQL migrations, RPCs, RLS policies, grants, triggers, and Edge Functions live in `anki-supabase-local` and are governed by the **Database Guardian** workflow.

Before editing any backend migration, SQL, RPC, RLS policy, Edge Function, or client/server request/response/storage contract, read:
- `/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local/tools/database-guardian/implementer/SKILL.md`

- Never run `supabase db push`, `supabase functions deploy`, or Supabase MCP `apply_migration` without an explicit user request.
- Never break shipping iOS, Android, or web contracts.
- Queue a scoped `database_guardian.py request` and read the completed `status` report before reporting backend contract work ready.
