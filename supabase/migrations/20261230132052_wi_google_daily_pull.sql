-- Website Intelligence: daily Google Search Console figures from the read-only API (Phase 03B-2).
-- STAGED, NOT APPLIED. It lives here, not in supabase/migrations/, because a file in that folder must already be recorded as
-- applied in production (scripts/verify-migration-history.mjs --strict). Runbook: docs/website-intelligence/google-pull-setup.md.
-- Additive only: two new tables and two new functions; no existing table, function or row is touched.
-- The saved export snapshot (wi_google_ai_snapshots) is left exactly as it is.
--
-- A day Google does not report has NO row. No query, page, position or person is stored.
-- Rollback: docs/website-intelligence/rollback-google-daily-pull.sql

create table public.wi_google_daily (
  property        text        not null check (char_length(property) between 8 and 300),
  series          text        not null check (series in ('generative_ai', 'web')),
  day             date        not null,
  clicks          integer     not null check (clicks >= 0),
  impressions     integer     not null check (impressions >= 0),
  first_pulled_at timestamptz not null default now(),
  pulled_at       timestamptz not null default now(),
  primary key (property, series, day),
  constraint wi_google_daily_clicks_within_impressions check (clicks <= impressions)
);

create table public.wi_google_pull_state (
  property          text        primary key check (char_length(property) between 8 and 300),
  revision          integer     not null default 0 check (revision >= 0),
  last_attempt_at   timestamptz,
  last_attempt_code text        check (last_attempt_code is null or last_attempt_code ~ '^[a-z_]{2,40}$'),
  last_success_at   timestamptz,
  window_from       date,
  window_to         date,
  lease_token       uuid,
  lease_until       timestamptz,
  constraint wi_google_pull_state_window_order check (window_from <= window_to)
);

alter table public.wi_google_daily enable row level security;
alter table public.wi_google_pull_state enable row level security;
-- Hosted default privileges give service_role everything on new tables: take it all back, then grant what the app uses.
revoke all on table public.wi_google_daily, public.wi_google_pull_state from public, anon, authenticated, service_role;
grant select, insert, update on table public.wi_google_daily, public.wi_google_pull_state to service_role;

-- One pull at a time, and at most one a minute. The lease expires by itself if a pull dies.
create function public.wi_google_claim_pull(p_property text, p_token uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare s public.wi_google_pull_state;
begin
  insert into public.wi_google_pull_state (property) values (p_property) on conflict (property) do nothing;
  select * into s from public.wi_google_pull_state where property = p_property for update;
  if s.lease_until > now() then return 'busy'; end if;
  if s.last_attempt_at > now() - interval '60 seconds' then return 'cooldown'; end if;
  update public.wi_google_pull_state
     set lease_token = p_token, lease_until = now() + interval '120 seconds', last_attempt_at = now(), last_attempt_code = 'running'
   where property = p_property;
  return 'claimed';
end $$;

-- All or nothing: upsert the reported days, refuse if any day in the window then has AI above Web, record the success.
create function public.wi_google_apply_pull(p_property text, p_token uuid, p_from date, p_to date, p_rows jsonb) returns text
language plpgsql security invoker set search_path = '' as $$
declare s public.wi_google_pull_state;
begin
  select * into s from public.wi_google_pull_state where property = p_property for update;
  if s.lease_token is distinct from p_token or s.lease_until is null or s.lease_until < now() then return 'lost_lease'; end if;
  if p_from is null or p_to is null or p_to - p_from not between 0 and 89 or jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 180 then
    raise exception 'wi_bad_pull';
  end if;
  if exists (select 1 from jsonb_to_recordset(p_rows) as r(day date) where r.day is null or r.day < p_from or r.day > p_to) then
    raise exception 'wi_bad_pull';
  end if;

  insert into public.wi_google_daily as d (property, series, day, clicks, impressions)
  select p_property, r.series, r.day, r.clicks, r.impressions
    from jsonb_to_recordset(p_rows) as r(series text, day date, clicks integer, impressions integer)
  on conflict (property, series, day) do update set clicks = excluded.clicks, impressions = excluded.impressions, pulled_at = now();

  if exists (
    select 1 from public.wi_google_daily a
      join public.wi_google_daily w on w.property = a.property and w.day = a.day and w.series = 'web'
     where a.property = p_property and a.series = 'generative_ai' and a.day between p_from and p_to
       and (a.clicks > w.clicks or a.impressions > w.impressions)
  ) then
    raise exception 'wi_ai_exceeds_web';
  end if;

  update public.wi_google_pull_state
     set revision = revision + 1, last_success_at = now(), last_attempt_code = 'ok', window_from = p_from, window_to = p_to,
         lease_token = null, lease_until = null
   where property = p_property;
  return 'ok';
end $$;

revoke all on function public.wi_google_claim_pull(text, uuid), public.wi_google_apply_pull(text, uuid, date, date, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.wi_google_claim_pull(text, uuid), public.wi_google_apply_pull(text, uuid, date, date, jsonb) to service_role;
