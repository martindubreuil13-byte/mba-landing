-- Rollback for docs/supabase/pending-migrations/wi_google_daily_pull.sql (once applied).
-- Removes ONLY what that file created. The saved export snapshot (wi_google_ai_snapshots) is not touched.
-- The dropped daily figures can be pulled again from Google for days Google still holds.
-- The app treats missing tables as "pulls not set up" and keeps showing the saved snapshot, so no page breaks.
begin;
  drop function if exists public.wi_google_apply_pull(text, uuid, date, date, jsonb);
  drop function if exists public.wi_google_claim_pull(text, uuid);
  drop table if exists public.wi_google_daily;
  drop table if exists public.wi_google_pull_state;
commit;
