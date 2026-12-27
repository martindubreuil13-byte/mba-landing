-- Website Intelligence: saved Google "Generative AI features" snapshot (Phase 03B, first release).
-- Additive only: creates ONE new table and touches no existing table, function or row.
-- Service-role access only (RLS on, no policy), like every other wi_* table. Read and written only by admin-gated server code.
--
-- It holds one CURRENT snapshot per (property, series): a validated Search Console export (daily chart, pages, countries,
-- devices, and the Filters sheet kept verbatim as provenance). Each export is a rolling window, so snapshots are never
-- stacked or summed; saving replaces (revision + 1, previous content hash kept) and identical content is a no-op.
-- No query, no keyword, no position and no person is stored: the report does not contain them.
-- STAGED, NOT APPLIED. It lives here (not in supabase/migrations/) because a file in that folder must already be recorded as applied
-- in production (scripts/verify-migration-history.mjs --strict, part of npm test), and production stamps its own version number when a
-- migration is applied. After Martin approves applying it, it is added to supabase/migrations/ under the recorded version and the
-- records snapshot is refreshed. Runbook: docs/supabase/GOOGLE-AI-SNAPSHOTS-MIGRATION.md.
-- Not applied to any hosted project by this change: applying it to production needs Martin's explicit approval.
--
-- Rollback: docs/website-intelligence/rollback-google-ai-snapshots.sql (also at the bottom of this file).

create table public.wi_google_ai_snapshots (
  property        text        not null check (char_length(property) between 8 and 300),
  series          text        not null check (series in ('generative_ai')),
  revision        integer     not null default 1 check (revision >= 1),
  content_sha256  text        not null check (content_sha256 ~ '^[0-9a-f]{64}$'),
  previous_sha256 text        check (previous_sha256 is null or previous_sha256 ~ '^[0-9a-f]{64}$'),
  search_type     text        not null check (search_type in ('web_text')),
  period_from     date        not null,
  period_to       date        not null,
  exported_on     date,
  imported_at     timestamptz not null default now(),
  filters         jsonb       not null default '[]'::jsonb,
  days            jsonb       not null,
  pages           jsonb       not null default '[]'::jsonb,
  countries       jsonb       not null default '[]'::jsonb,
  devices         jsonb       not null default '[]'::jsonb,
  summary         jsonb       not null,
  warnings        jsonb       not null default '[]'::jsonb,
  primary key (property, series),
  constraint wi_google_ai_snapshots_period_order check (period_from <= period_to),
  constraint wi_google_ai_snapshots_days_array check (jsonb_typeof(days) = 'array' and jsonb_array_length(days) between 1 and 500),
  constraint wi_google_ai_snapshots_pages_array check (jsonb_typeof(pages) = 'array' and jsonb_array_length(pages) <= 1000),
  constraint wi_google_ai_snapshots_countries_array check (jsonb_typeof(countries) = 'array' and jsonb_array_length(countries) <= 300),
  constraint wi_google_ai_snapshots_devices_array check (jsonb_typeof(devices) = 'array' and jsonb_array_length(devices) <= 10),
  constraint wi_google_ai_snapshots_filters_array check (jsonb_typeof(filters) = 'array' and jsonb_array_length(filters) <= 20)
);

alter table public.wi_google_ai_snapshots enable row level security;
revoke all on table public.wi_google_ai_snapshots from public, anon, authenticated;
-- Explicit and minimal, so access does not depend on the platform's default privileges: the app only reads, inserts and updates.
grant select, insert, update on table public.wi_google_ai_snapshots to service_role;

-- ROLLBACK:
--   drop table if exists public.wi_google_ai_snapshots;
