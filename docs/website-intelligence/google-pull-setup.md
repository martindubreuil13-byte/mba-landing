# Google Search Console pull: setup and release runbook (Phase 03B-2)

Status: code merged (PR #47, `0efa01b`), not promoted. The migration is applied to production and recorded ([GOOGLE-DAILY-PULL-MIGRATION.md](../supabase/GOOGLE-DAILY-PULL-MIGRATION.md)): steps 1 to 5 are done once the recording PR is merged. No Google setup has been done and no Google request has been made. Each remaining step is Martin's to do or to approve separately.

## What it does
Admin, AI Visibility, Google data page, **Pull now**. One token request and two Search Analytics queries for `https://modernbusinessarchitect.com/`: finalized daily clicks and impressions for the last 90 days, once with `scope: generativeAi` and once for ordinary Web. No query, page or position. Nothing is scheduled. Until both the settings and the tables exist, the site behaves as before and the button is disabled with the reason.

## Order of release
The code is safe to ship first (missing tables or settings read as "not set up"; the saved export keeps working).

1. Approve pushing the branch and opening the PR; CI must be green.
2. Approve the merge. Check `autoAssignCustomDomains` is `false` before and after ([WORKFLOW.md](../WORKFLOW.md#6-staged-vercel-deployments-and-explicit-promotion)).
3. Approve applying the SQL (now `supabase/migrations/20261230132052_wi_google_daily_pull.sql`) to production, whole and unmodified.
4. Check the result (read only, with approval): both tables have RLS on and no policy; `anon` and `authenticated` have no access to the tables or the two functions; `service_role` has SELECT, INSERT, UPDATE on the tables and EXECUTE on the functions, nothing more.
5. Follow-up PR: the SQL is in `supabase/migrations/` under the version production recorded, `production-migration-records.json` is refreshed, and `google-pull-db.test.mjs` and `scripts/preview-mock-supabase.mjs` read the new path. The file stays byte-identical (its "STAGED" header included).
6. Do the Google setup below and save the two settings in Vercel.
7. Approve a promotion of a build made **after** the settings were saved.
8. On the live Google data page, press **Pull now** once. Compare a few days with the Search Console screens (same property, Pacific Time days).

A staged production-target build is also "production" to the app: Pull now there would call Google and write the production tables.

## Google setup (least privilege)
1. In Google Cloud, use a project dedicated to analytics reading (new, for example `mba-analytics-read`).
2. Enable only the **Google Search Console API** in it. Google states the API is free of charge, within usage limits.
3. Create a service account, for example `mba-search-console-reader`. Grant it **no** IAM role on the project or anywhere else, and do not set up domain-wide delegation.
4. Create one JSON key for it. Some Google organizations block key creation by policy; if so, stop and decide (do not loosen an organization-wide policy for this).
5. In Search Console, on the property **`https://modernbusinessarchitect.com/`** (URL prefix, not the domain property), Settings, Users and permissions, add the service account's email as a **Restricted** user. Only an owner can do this. Google's help page shows Restricted users can view Performance data but does not say so for the API or mention service accounts: **unverified**. If Pull now reports refused access, check the property and the enabled API before considering **Full**. Never Owner.
6. In Vercel, project settings, Environment Variables, **Production only**, marked **Sensitive**:
   - `GSC_SERVICE_ACCOUNT_EMAIL` = the key file's `client_email`
   - `GSC_SERVICE_ACCOUNT_PRIVATE_KEY` = the key file's `private_key` value (real line breaks or literal `\n`, without surrounding quotes)
7. Delete the downloaded key file. It must never be in the repository, a chat, a ticket or a local env file.

The app asks Google only for the `webmasters.readonly` scope.

**Rotate or revoke:** create a new key, replace the Vercel value, redeploy and promote, then delete the old key. To cut access at once, remove the user in Search Console or disable the service account.

A keyless alternative (Vercel OIDC with Google workload identity federation) avoids a stored private key. It is not built.

## Behaviour to expect
- A day Google does not report has no row and is shown as "none reported". Days after the last reported day are simply not available yet.
- AI is part of Web. If any day has AI above Web, the whole pull is refused and nothing is written.
- A pull overlapping an earlier one updates the same rows. A day Google no longer returns keeps its earlier value and is counted on screen.
- The card shows the pull when it has AI rows and reaches at least as far as the saved export; otherwise the saved export. They are never added.
- One pull at a time, at most one a minute, 10 seconds per Google request, no retries.

## Turning it off and rollback
Remove the two Vercel settings (and redeploy) to stop pulls; stored figures stay visible. To remove the data: `docs/website-intelligence/rollback-google-daily-pull.sql`, with explicit approval. The saved export table is never affected.

## Local preview (synthetic only)
Run `node scripts/preview-mock-supabase.mjs`, then the app as in [ai-visibility-preview.md](ai-visibility-preview.md) without `WI_ILLUSTRATIVE_PREVIEW`, adding `GSC_MOCK_BASE_URL=http://127.0.0.1:54399/__google`, a made-up `…@….iam.gserviceaccount.com` address and a throwaway key from `openssl genrsa 2048`. Outside production the app refuses any other Google address.

## Sources (read 2026-12-30)
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://developers.google.com/identity/protocols/oauth2/service-account
- https://support.google.com/webmasters/answer/7687615
- https://developers.google.com/webmaster-tools/pricing
