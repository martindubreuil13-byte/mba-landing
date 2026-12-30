-- Rollback for supabase/migrations/20261227101641_wi_google_ai_snapshots.sql (and its grants follow-up 20261227101705_wi_google_ai_snapshots_minimal_grants.sql).
-- Removes ONLY the saved Google AI snapshot table. Nothing else depends on it.
-- IRREVERSIBLE for the saved snapshot: it can be re-created by saving the same Search Console export again.
-- Roll the application back first (or at the same time): without the table the admin page shows "not imported"
-- (a missing table is treated as nothing saved), so no error page results either way.
begin;
  drop table if exists public.wi_google_ai_snapshots;
commit;
