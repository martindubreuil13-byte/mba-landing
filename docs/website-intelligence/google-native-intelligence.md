# Google native intelligence (Phase 03B): saved snapshot now, automatic pulls next

Status: local candidate on `feat/wi-google-native-intelligence`. Nothing here is deployed, no hosted database was touched, no Google account, credential, token, consent screen or IAM role was created or changed, and no Google API request was made. Everything below that says "verified" was read from Google's own documentation on 2026-12-27 (links at the end). Everything else is marked unverified.

## 1. What this release does

The Google AI card on the executive dashboard can now show a real, dated **snapshot** of a Search Console "Generative AI features" export, saved by an admin, instead of "Not connected".

```
Search Console (a person exports the zip)
   -> /admin/intelligence/ai-visibility/google-snapshot   (admin only)
        "Check only": validates, reports, writes nothing
        "Save snapshot": validates again on the server, needs a ticked confirmation, then writes
   -> wi_google_ai_snapshots   (one current row per property and series; service role only)
   -> dashboard: Google AI card + collapsed panel (figures first, provenance, "How we measure this")
```

Not changed: the executive cards and collapsed drilldowns, AI referrer metrics, the other three source states, the browser-only export checker, the public site, the customer journey. No Bing. No composite score. No claim of cause.

## 2. Verified facts (and the rule each one produced)

| Fact (source) | Rule in the code |
|---|---|
| The Generative AI report is a subset of the Web search type; its Filters sheet therefore says "Web (text-based)", exactly as an ordinary Web export does (help page) | The Filters sheet cannot identify the report. The **file name** must contain `Generative-AI-Features` (the only place the report is named), the operator confirms it, and an ordinary-Web file name is refused. |
| It has Pages, Countries, Dates and Devices. No queries, no position (help page; API post) | No query or position is stored, shown or invented. A test asserts none appears in a snapshot. |
| Values shown as `~` or `-` become zeros in the downloaded data (help page) | A zero is shown as "zero as exported", never as a proven measured zero, and never as "unavailable". |
| Dates are Pacific Time; the newest data can be preliminary (help page) | Periods are labelled "Pacific Time days"; the import note says the newest days can still change. |
| Impressions count once per feature per site; per-page counts can add to more than the chart (help page) | Pages are never reconciled to the chart; Countries and Devices (both per property) are, and a mismatch is a warning. |
| Table rows are limited to 1,000 (help page) | Row limits are enforced on import. |
| API: `scope: "generativeAi"` (default `overall`), supported with `type` web, webMultimodal, discover; data from 2026-05-18; returns clicks, impressions, CTR; page, country, device and date work; **query and average position are not supported**; with no AI impressions the response has no rows (API reference; API post) | Design for the next phase (section 6). Not built, not called. |
| API: `rowLimit` 1 to 25,000 (default 1,000); `startRow`; `dataState` final (default), all, hourly_all; the API returns top rows, not guaranteed all rows; days without data are omitted when `date` is a dimension; dates are PT; scopes `webmasters.readonly` or `webmasters` (API reference) | Design for the next phase. |
| Quotas: 1,200 queries per minute per site and per user; 30,000,000 per day and 40,000 per minute per project; a separate short-term and long-term load quota, heaviest for page+query groupings over long ranges (limits page) | A weekly pull is a few requests; far below any limit. |

## 3. What the real export taught us

A real export was read locally, never committed, uploaded or logged. Its structure (no values): `Chart.csv` (Date, Clicks, Impressions, CTR; ISO dates; contiguous; **CTR blank on zero-impression days**), `Pages.csv` (the column is **`Top pages`**, absolute URLs), `Countries.csv` (names, not codes), `Devices.csv`, `Filters.csv` (Filter, Value: a Search type row and a Date row such as "Last 28 days"). The earlier parser already accepted this layout; the Phase 01C assumption about Google's headers is now confirmed (Bing's is still assumed). The parser's summary was checked against an independent recomputation (system `unzip` and plain string splitting) for days, period, clicks, impressions, zero-impression days, and the page, country and device totals, and Countries and Devices reconcile to the chart. Reproduce locally (prints booleans only, skipped in CI):

```bash
GSC_EXPORT_ZIP="$HOME/Downloads/<export>.zip" npx vitest run app/lib/intelligence/google-ai-export.local.test.ts
```

## 4. Import rules (what is refused, what is only noted)

Refused, nothing saved: not a zip, too large, damaged (CRC), duplicate or odd entry names, zip bombs; an ordinary Web export or a renamed file; another property than this site; a **filtered** export (it does not describe the property); Web (multimodal) or any other search type; missing Chart or Filters sheet; bad dates or numbers, clicks above impressions, duplicate days, a chart dated after the export date; malformed Countries or Devices.

Accepted with a visible note: days missing inside the period (shown as missing, never as zero); a Filters date that disagrees with the chart; a custom date filter that cannot be checked; Countries or Devices totals that differ from the chart; the standing note that zeros are as exported.

Persistence rules (pure code, tested with an in-memory store): one current snapshot per property and series; identical content is a no-op; an export that ends **before** the saved one is refused; a newer export replaces it (revision + 1, previous content hash kept); replacement is optimistic, so a concurrent save is reported as a conflict and writes nothing. Snapshots are rolling windows, so they are **never stacked or summed**: that is how double counting is prevented.

Display rules: nothing saved is "Not connected"; a table that does not exist yet reads the same way; any other read failure is "Couldn't read", never a zero and never "not connected"; a snapshot whose last reported day is more than 10 days old is real data flagged **stale**; illustrative fixtures appear only behind the server flag and never read the table.

## 5. Storage and rollback

`docs/supabase/pending-migrations/wi_google_ai_snapshots.sql` adds one table, nothing else. Row-level security is on, all rights are revoked from `public`, `anon` and `authenticated`, and `select, insert, update` are granted to `service_role` only: only server code with the service role, behind the admin check, can read or write. It stores no query, no keyword, no position, no person. Rollback: `docs/website-intelligence/rollback-google-ai-snapshots.sql` (drop the table); the app treats a missing table as "nothing saved", so rolling the table back first does not break any page.

**Staged, not applied, and deliberately not in `supabase/migrations/`.** A file in that folder must already be recorded as applied in production (the strict migration-history check in `npm test` fails otherwise), and production stamps its own version on a migration when it is applied. So the SQL waits in `docs/supabase/pending-migrations/` with an approval runbook, [GOOGLE-AI-SNAPSHOTS-MIGRATION.md](../supabase/GOOGLE-AI-SNAPSHOTS-MIGRATION.md): apply (Martin's explicit approval of that migration, WORKFLOW section 8), then promote the file into `supabase/migrations/` under the recorded version and refresh the records snapshot in a small PR. The code ships safely first: until the table exists the Google card says "Not connected" and **Save snapshot** reports that it could not save, changing nothing.

## 6. Next phases (narrow, each separately approved)

**03B-2, automatic read-only Google pulls (replaces the manual export, same table shapes).**
- Access gate (none of this exists or was attempted): a Google Cloud project with the Search Console API enabled; one read-only credential (service account or OAuth) with the `webmasters.readonly` scope; a Search Console owner adds that identity to the property as a user; the secret is stored only in the Vercel project's saved environment (never in the repo or local files). Martin decides project, identity and where the secret lives.
- Two **separate** series per property, never added: `generativeAi` (`{"startDate","endDate","type":"web","scope":"generativeAi","dimensions":["date"]}`, plus `page`, `country`, `device` as separate requests) and Web totals (`scope` omitted). The `series` column already separates them. A sanity invariant to enforce on every pull: for each day, AI impressions and clicks must not exceed Web's.
- Daily rows instead of one snapshot per window, upserted on (property, series, date) so overlapping pulls never double count; default `dataState: final` so preliminary days are never stored.
- Open decision for Martin: the API **omits** days with no data. Whether an omitted day means "no AI impressions" or "not available" is not stated by Google; the export turns unavailable into zero. Recommendation: show omitted days as "none reported", not as 0 and not as unavailable, and say why.
- Trigger: first a manual "Pull now" admin action (no cron), then a weekly job only after separate approval. A weekly pull is a handful of requests.
- Failure states reuse section 4: credentials invalid, quota exceeded, and network failures show "Couldn't read" or "Stale", never a zero.

**03B-3, ordinary Search Console queries and content opportunities (never AI data).**
- Source: `scope: overall`, `type: web`, dimensions `query` and `page`, optionally `brandedClassification` (BRANDED or NON_BRANDED, equals only, cannot be combined with a `query` filter) to separate brand from non-brand.
- The `query` dimension is **not available** with `scope: generativeAi`, so no query list may ever be labelled as AI. Ordinary queries and AI features are different series with different tables and different words on screen.
- Privacy: aggregated query text only; no searcher, device owner, IP or session is available or ever stored. Google omits anonymized queries, so query rows will not sum to totals; show that gap rather than hide it.
- Opportunities are plain, checkable rules over aggregates (for example impressions high, click-through low, average position between 5 and 15 for a page that exists; or a non-brand query with impressions and no matching page), each listing the rows behind it. No scoring, no prediction, no causal claim.
- Load: page-by-query over long ranges is the most expensive grouping; pull per week with a row cap and page through `startRow`.

**03B-4, weekly intelligence brief.** A deterministic page (email later, separately approved): one section per source, each stating its own period, source and freshness; "what changed" only between the same series over the same window length; AI visits (first-party), Google AI (snapshot or pull), ordinary queries, and manual answer checks stay in separate sections; no composite score, no claimed causation; every sentence traceable to stored rows; no generated prose from a model until a separate decision.

## 7. Unverified, stated plainly

- Whether the first real export was taken from the Generative AI report rather than ordinary Web: its contents cannot prove it (section 2); the file name and the operator's confirmation are the controls. A later API pull can cross-check it (AI must not exceed Web).
- Search Console access and the property type for this site (URL prefix or domain): the loader looks under both forms; no access was tested.
- The API: no request was made. Behaviour not stated in the docs (retention length, the meaning of omitted days, whether `page` plus `country` filters combine as expected with `generativeAi`) is untested.
- The snapshot table's SQL was run in an in-memory Postgres (PGlite: constraints, access roles, optimistic update, rollback and re-apply) and its behaviour through an in-memory store and a stand-in for Supabase. It has not run on a real Supabase stack (`supabase start` was not used) or on production, and PostgREST's exact error codes for a missing table (`PGRST205`, `42P01`) are taken from Supabase's documented behaviour, not observed here.
- The admin page was driven in a local browser against the stand-in; it has not been seen on a Vercel preview.

## Sources

- Search Analytics: query, Search Console API reference: https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- Generative AI performance data and platform properties in the Search Console API (Google Search Central Blog, December 2026): https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms
- Generative AI performance report (Search), Search Console Help: https://support.google.com/webmasters/answer/16984139
- Search Console API usage limits: https://developers.google.com/webmaster-tools/limits
