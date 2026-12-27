# Migration runbook: saved Google AI snapshot (for approval)

`docs/supabase/pending-migrations/wi_google_ai_snapshots.sql`. **Staged, not applied anywhere.** It is not in `supabase/migrations/` on purpose: a file there must already be recorded as applied in production (`npm test` runs `verify-migration-history --strict`), and production stamps its own version on a migration when it is applied, so the file name cannot carry a version yet.

Read [MIGRATION-HISTORY.md](MIGRATION-HISTORY.md) first. Its warning stands: do **not** use `supabase db push` or `supabase migration repair` against production. Design and rules: [../website-intelligence/google-native-intelligence.md](../website-intelligence/google-native-intelligence.md).

## Approval request

| | |
|---|---|
| **Migration file** | `docs/supabase/pending-migrations/wi_google_ai_snapshots.sql` |
| **Size / SHA-256 of the file** | 3777 bytes / `699ec13d9f676cd34fdb86c1ca7cb931636a4386372b8fc3b239c741cd78afe1` |
| **Normalised SQL hash** (the repo's own normalisation: semicolons and whitespace removed, MD5) | `1a6316337db790b297b7d604721ce031` (recompute if the file changes: `node -e` snippet in the script's `normalizedMd5`) |
| **Target** | the production Supabase project named in [MIGRATION-HISTORY.md](MIGRATION-HISTORY.md). Confirm the project reference with Martin before running anything. |
| **Method** | Supabase MCP `apply_migration`, name `wi_google_ai_snapshots`, the whole file unmodified, one call (one transaction). Not `supabase db push`. Not the SQL editor. Run by Martin or as he directs; agents are blocked from doing so. |
| **Changes** | one new table, nothing else. No existing table, function, policy, trigger or row is touched. |
| **Effect on the live site** | None until the new admin page is used. See "Order". |
| **Verified so far** | the real SQL in an in-memory Postgres (`app/lib/intelligence/google-ai-snapshots-db.test.mjs`): column list equals the application's row type; every constraint rejects what it should; `anon` and `authenticated` cannot read or write, `service_role` can; optimistic update semantics; apply, rollback and re-apply. Not verified: production, or the Supabase CLI against production. |
| **Rollback** | `docs/website-intelligence/rollback-google-ai-snapshots.sql` (drop the table). The saved snapshot is lost but can be re-saved from the same export. |

## What it creates

`public.wi_google_ai_snapshots`: one row per (property, series). Columns: the validated daily chart, pages, countries, devices and the Filters sheet (as jsonb), the period, the export date, an import timestamp, a revision counter, the content SHA-256 and the previous one. Row-level security on, all rights revoked from `public`, `anon` and `authenticated`, `select, insert, update` granted to `service_role` only. Only series `generative_ai` and search type `web_text` are allowed by constraint. It stores no query, no keyword, no position and no person: the report has none.

## Order (code first is safe)

The code is written to tolerate the table's absence: a missing table reads as "nothing saved", so the Google card shows "Not connected" exactly as today, and the admin page's **Save snapshot** reports that it could not save (nothing changes). So:

1. The code can be merged and deployed first. Nothing visible changes.
2. After Martin approves, apply the migration (below). The Save button then works.
3. Promote the file (below) in a small follow-up PR so the repository and the records agree.

## Steps (after approval)

1. **Pre-check** (read-only, needs Martin's approval for that query): `select to_regclass('public.wi_google_ai_snapshots');` should return null.
2. **Apply** with the method above.
3. **Post-check**: the same query returns the table; `select count(*) from public.wi_google_ai_snapshots;` is 0; the table has the six constraints named `wi_google_ai_snapshots_*`.
4. **Record**: read the recorded version with the read-only query in MIGRATION-HISTORY.md, then in a PR: `git mv docs/supabase/pending-migrations/wi_google_ai_snapshots.sql supabase/migrations/<recorded-version>_wi_google_ai_snapshots.sql`, add its record (version, name, `statementCount`, `normalizedMd5`) to `docs/supabase/production-migration-records.json`, run `npm run verify:migrations` and `npm test`, and update the "Staged, not applied" sentences in this file and in the SQL header.
5. **Smoke test** on the live admin page with a real export: **Check only**, then **Save snapshot**; confirm the Google card shows the figure and the dates, and that a second identical save says "Nothing changed".
