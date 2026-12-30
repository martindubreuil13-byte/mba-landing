# Migration record: saved Google AI snapshot (applied 2026-12-27)

**Applied to production and recorded.** Two migrations, both in `supabase/migrations/` and in `docs/supabase/production-migration-records.json`:

| Version | Name | File | Bytes | File SHA-256 | Normalised MD5 (repo normalisation) | Statements |
|---|---|---|---|---|---|---|
| `20261227101641` | `wi_google_ai_snapshots` | `supabase/migrations/20261227101641_wi_google_ai_snapshots.sql` | 3777 | `699ec13d9f676cd34fdb86c1ca7cb931636a4386372b8fc3b239c741cd78afe1` | `1a6316337db790b297b7d604721ce031` | 1 |
| `20261227101705` | `wi_google_ai_snapshots_minimal_grants` | `supabase/migrations/20261227101705_wi_google_ai_snapshots_minimal_grants.sql` | 103 | `d1ba38024c598215601e2dd99ac7d1f8a9fdda249e430950f5d857498514f0c6` | `dc11fd2a777ce8cf5f42ed6c0d024087` | 1 |

Read [MIGRATION-HISTORY.md](MIGRATION-HISTORY.md) first. Its warning stands: do **not** use `supabase db push` or `supabase migration repair` against production. Design and rules: [../website-intelligence/google-native-intelligence.md](../website-intelligence/google-native-intelligence.md).

## What happened

- Martin approved applying the staged SQL on 2026-12-27 (17:16 Bangkok). It was applied through the Supabase MCP, the whole file unmodified, to the production project (`sbntzyivfhvogxiiysuh`), as hosted version `20261227101641`, name `wi_google_ai_snapshots`. The file in git is byte-identical to the SQL that was applied (same size and SHA-256 as the approval request).
- Hosted default privileges had also given `service_role` more rights on the new table than the SQL grants. A second migration, `20261227101705_wi_google_ai_snapshots_minimal_grants`, ran only `revoke delete, truncate, references, trigger on table public.wi_google_ai_snapshots from service_role;` (with a trailing newline). It touches only the new table.
- Final state reported after applying: row-level security on, no policies, no rows, six named constraints, `anon` and `authenticated` with no access, `service_role` with `SELECT`, `INSERT` and `UPDATE` only. Existing data untouched.

## What was checked in this change (and what was not)

- The two records (hash, statement count) come from the applying session's report of the hosted rows. A **read-only list of the hosted migrations** was used to confirm that the hosted history is exactly the 39 earlier records plus these two versions with these names. The stored statements themselves were not re-read here.
- Both files' normalised MD5 was recomputed locally and equals the reported hosted value.
- `npm run verify:migrations -- --strict` and the migration-history tests pass (41 records, 41 files, none pending).
- The in-memory Postgres test (`app/lib/intelligence/google-ai-snapshots-db.test.mjs`) now applies both files, reproduces hosted default privileges, and asserts `service_role` ends with `SELECT, INSERT, UPDATE` only.
- Not verified here: the live schema (not read in this change), and the Supabase CLI against production.

## Known wording in the SQL file

The header comments of `20261227101641_wi_google_ai_snapshots.sql` still say "STAGED, NOT APPLIED" and point to the old staging folder. They are left as they were because the file must stay byte-identical to what production recorded (comments are part of the recorded SQL and its hash). This document and the records snapshot are authoritative.

## Rollback

`docs/website-intelligence/rollback-google-ai-snapshots.sql` drops the table (`drop table if exists public.wi_google_ai_snapshots`). That would also need a matching hosted migration and a record; do it only with Martin's explicit approval. The saved snapshot would be lost but can be re-saved from the same export. The application treats a missing table as "nothing saved", so no page breaks if the table is gone.

## Next gate (not started)

Smoke test on the live admin page with a real export, using Martin's own sign-in: **Check only**, then **Save snapshot**; confirm the Google card shows the figure and the dates, and that a second identical save says "Nothing changed". Nothing has been imported and the table is empty.
