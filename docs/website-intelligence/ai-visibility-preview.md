# AI Visibility panel: four-section preview (Authority Architecture, Phase 03A)

Status: local preview on `feat/wi-ai-visibility-dashboard`. Not merged, not deployed. No database, account, API, paid service or recurring job was added, and the existing analytics collection is unchanged.

## What the panel now shows

`/admin/intelligence/ai-visibility` keeps every existing traffic and conversion figure and organises the page into four sections. Each opens with the same strip: **source, last update, period, metric definitions, limitations**.

| # | Section | Evidence | Today |
|---|---|---|---|
| 1 | AI referrals | This site's own sessions with an AI referrer or UTM; landing pages; confirmed conversions | Live (existing report, unchanged) |
| 2 | Google AI visibility | Search Console "Generative AI performance": impressions, clicks, CTR. A subset of Web search, AI Overviews and AI Mode combined | **Unavailable: not connected** |
| 3 | Bing AI visibility | Bing Webmaster "AI Performance": citations, cited pages. Citations only | **Unavailable: not connected** |
| 4 | AI answer monitoring | Weekly manual runs of a fixed set of 5 to 10 questions (9 proposed: 6 unbranded, 3 branded): mentioned, cited, recommended, competitors named. Branded and unbranded kept apart | **Unavailable: no history.** The proposed question set is shown, marked "Proposed, not yet approved" |

Rules the code enforces (and tests prove): unavailable is labelled, never zero; a day or week that was not reported or not run is missing, never filled in; a ratio without a denominator is unavailable; Google AI figures are never added to Web totals; Bing citations are never converted to visits; branded and unbranded are never pooled; **there is no composite score**. The existing crawler note and the existing manual benchmark log are kept (the log sits under section 4, labelled as the existing ad-hoc log).

## Architecture

```
app/lib/intelligence/
  native-reports-model.ts       pure: validates a Google/Bing export, summarises it (coverage, never-zero)
  answer-monitoring-model.ts    pure: fixed question set, weekly observations, per-kind summaries
  ai-visibility.ts              the one seam: loadGoogleAi / loadBingAi / loadAnswerMonitoring -> SectionState
  ai-visibility-fixtures.ts     SYNTHETIC data (fictional competitors); imported only by the loader and the import preview
app/components/admin/intelligence/ai-visibility/
  parts.tsx  NativeReportView.tsx  AnswerMonitoringView.tsx  AiReferralsSection.tsx   server-safe views (reuse Panel, DayBars, BarList, ReportTable)
  ImportPreview.tsx             client component: parses in the browser, no request, no storage
app/admin/intelligence/ai-visibility/page.tsx                  four sections (requireAdmin)
app/admin/intelligence/ai-visibility/import-preview/page.tsx   "Check an export" (requireAdmin)
```

**Connecting a real source later changes one file**: `ai-visibility.ts` returns the same `SectionState` shapes from a validated import (then, separately approved, a read-only API pull). The views and models do not change. Storing history needs a table, which is a production database change and its own approval.

**Illustrative data** appears only when the server environment has `WI_ILLUSTRATIVE_PREVIEW=1` and the deployment is not production (`deployment.ts` decides; production can never honour it). It is not a request parameter. Fixtures are parsed by the same validators a real import uses, and every illustrative block carries an "Illustrative data" label.

**Import preview** (`/admin/intelligence/ai-visibility/import-preview`): paste or choose a CSV, pick Google or Bing and the Dates or Pages tab, optionally set the expected period. It validates (dates, whole numbers, clicks not above impressions, duplicates, size and row limits, ambiguous CTR), lists problems by row, and shows how valid data would appear. Invalid exports show no summary. It has no server action, no network call and no storage; reloading clears it. The export column layouts are **assumed** from the Phase 01C research and must be confirmed against a real export.

## Running the preview locally (no real service involved)

`scripts/preview-mock-supabase.mjs` is a local stand-in for Supabase on 127.0.0.1 with one synthetic admin login and invented referral numbers, so the real sign-in, proxy, admin guard and data layer all run. Use a clean worktree with no `.env.local`.

```bash
node scripts/preview-mock-supabase.mjs &            # http://127.0.0.1:54399, synthetic only
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 NEXT_PUBLIC_SUPABASE_ANON_KEY=synthetic-anon \
SUPABASE_SERVICE_ROLE_KEY=synthetic-service ADMIN_EMAIL=preview-admin@example.invalid \
APP_ENV=development WI_ILLUSTRATIVE_PREVIEW=1 npx next dev --webpack -p 3128
# sign in at /admin with preview-admin@example.invalid / preview-only-password
# omit WI_ILLUSTRATIVE_PREVIEW=1 to see what production would show today: sections 2 to 4 unavailable
```

## Needs connection (not built)

- Search Console and Bing access confirmed (Phase 01C, C1), then a manual export of each, checked with the import preview. Real header names confirmed.
- Where imported history is kept (a table = production database change, separate approval), and who runs the import.
- Martin's approval of the fixed question set and platforms; the Phase 01C preflight; the weekly manual run.
- Optional later, each separately approved: read-only Search Console API pull, API-based answer collection (a separate series), crawler logs.

## Where things stand (summary strip)

A strip above the four sections shows, per source: status, one headline fact, its period, and the next step. The progress line counts connected sources ("1 of 4"); it is a count, not a score, and the four sources are never combined. An unconnected source reads "Unavailable", never zero. One complete weekly assessment is computed from the question set: 9 questions x 3 platforms = 27 responses (18 unbranded, 9 branded). Nothing has been run.

## Google snapshot (Phase 03B, first release)

The Google AI card can show a saved Search Console "Generative AI features" export (admin-only page `/admin/intelligence/ai-visibility/google-snapshot`, one additive table, nothing read from Google). The export checker on this page is still browser-only and never saves. Design, verified Google facts, rules, rollback, the next phases and what is unverified: [google-native-intelligence.md](google-native-intelligence.md).
