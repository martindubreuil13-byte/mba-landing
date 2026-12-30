# Migration record: Google daily pull (applied 2026-12-30)

**Applied to production and recorded.**

| Version | Name | File | Bytes | File SHA-256 | Normalised MD5 (repo normalisation) | Statements |
|---|---|---|---|---|---|---|
| `20261230132052` | `wi_google_daily_pull` | `supabase/migrations/20261230132052_wi_google_daily_pull.sql` | 5533 | `b5d49d78fa2855aa4faca8b9d8a7e6e903b84ee4b3247b749befb57f7512131a` | `baac4970e02bc0393245e19a14a66cf5` | 1 |

Read [MIGRATION-HISTORY.md](MIGRATION-HISTORY.md) first: do **not** use `supabase db push` or `supabase migration repair` against production. Release order and next steps: [../website-intelligence/google-pull-setup.md](../website-intelligence/google-pull-setup.md).

## As reported by the applying session

Martin approved the exact additive migration. Only this file was applied, through the Supabase MCP, to the production project (`sbntzyivfhvogxiiysuh`), successfully.

- Before: 41 migration records, neither table nor function present, saved snapshot count 1.
- After: 42 records; `wi_google_daily` and `wi_google_pull_state` empty, row-level security on, no policies; `anon` and `authenticated` with no privileges (including `MAINTAIN`); `service_role` with `SELECT`, `INSERT`, `UPDATE` only; both functions security invoker, empty `search_path`, executable by `service_role` only; saved snapshot count still 1.

## What the recording change checked

The file was moved byte for byte (same size and SHA-256), and its normalised MD5, recomputed locally, equals the reported hosted value. The hosted row and the live schema were **not** read again.

The header inside the SQL file still says "STAGED": it is left so the file stays identical to what production recorded. This document and the records snapshot are authoritative.

## Rollback

`docs/website-intelligence/rollback-google-daily-pull.sql`, only with Martin's explicit approval (it would also need its own hosted migration and record). The saved export table is not affected.
