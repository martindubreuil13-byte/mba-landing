# Release handover: 04.02-E01, The Monday Experiment

For Codex. Prepared by Claude Code on 2026-12-05. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [experiment record](../monday-experiment.md).

## Assignment

Take The Monday Experiment through the controlled production release. Phase 04 (Library), independent addition **04.02-E01**. The owner approved the creative direction and visual design and authorized finalizing, committing and pushing it. **Codex manages the production release. Do not start Phase 04.03.**

This document authorizes nothing by itself. The owner's instruction when it was written was "Do not merge into main or deploy to production." Get Martin's explicit approval in your own session for the merge, the promotion, any rollback and any production write.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/monday-experiment` |
| Application commit | `137ca61c876bf0dd2bda315fbd99992909fc8db1` |
| Branch tip | documentation only after the application commit; confirm that `git diff 137ca61 origin/feat/monday-experiment -- . ':!docs'` is empty |
| Repository baseline | `origin/main` `48dbbfb8b77c1a3b5386c39d0b3ad6d51f20e692`, the application commit's parent |
| Pull request | not opened |
| Recommended PR title | `feat: add The Monday Experiment to the Library (04.02-E01)` |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## Behaviour

- `/life`: a standalone interactive page. Four sliders; one square per Monday of a working life; statistics; a black section with one number; closing; Martin's invitation linking to `/lets-talk`. Calculated in the browser; slider values are not sent or stored.
- `/resources`: third card under Interactive Tools. With the current published assets: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1. Counts are computed.
- Indexable in production, canonical `/life`, in the sitemap, `llms.txt` and Pick My Brain. Not in the main navigation.

## Changed files outside `docs/`

| File | Change |
|---|---|
| `app/life/page.tsx`, `page.test.tsx` | new: the page, its metadata and tests |
| `app/components/life/` (`Drafting`, `Experiment`, `MondayMap`, `Revelation`, `Invitation`, `life.module.css`) | new: the experiment; styles are scoped, and hide the global footer and question form on this page only |
| `app/lib/life/model.ts`, `model.test.ts` | new: the calculation |
| `app/components/resources/FeaturedMondayCard.tsx` | new: Library card |
| `app/resources/page.tsx`, `page.test.tsx` | adds the card; count tests updated |
| `app/sitemap-data.ts`, `app/llms.txt/route.ts` | list `/life` |
| `app/lib/pick-my-brain/content.ts` | one discovery record |
| `scripts/production-routes.json` | `app/life/page.tsx` added to the protected routes |
| `public/og/monday-experiment.png` | new: share image |

Documentation: the V2.0 record, the experiment record, this handover and screenshots in [monday-experiment/](../monday-experiment/). No changes to API routes, admin, migrations, database, dependencies, environment variables, cron, navigation, footer, publications, booking, resource detail pages or global styles.

## Defect fixed before release

In owner testing the legend read 1,774 / 542 / 136 while the map showed everything ahead in green. The canvas first repainted the previous yellow/green line and depended on animation frames to move it. Reproduced in Chrome and WebKit by withholding frames; it did not appear under normal frame delivery, and **the trigger in the owner's browser is not known**. The true map is now painted first and timers finish any stalled animation, including the black section's count-up. Details: [experiment record](../monday-experiment.md#map-rendering-defect-found-in-owner-testing-and-fixed).

## Verification

| Check | Result |
|---|---|
| GitHub `verify` on `137ca61` | passed, [run 47509691613](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47509691613) |
| `npm run release:check`, fresh clone at `137ca61` | passed: 224 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test`, same clone | 1,688 passed, 110 skipped (143 files passed, 5 skipped) |
| `npx tsc --noEmit`, same clone | clean |
| `npm run lint`, same clone | 0 errors, 37 warnings, none in this release's files |
| `npm run build`, same clone | passed |

Browser checks ran locally on the same application source before the commit; after them only a blank line in `llms.txt` was removed.

| Browser check | Result |
|---|---|
| Rendered map colors read from screenshots, Chrome 158 (GPU) and WebKit 27.2 | 41 of 41 in each: scores 0, 2, 5, 8, 10; drag, rapid reversal, keyboard, reset, ages, highlighting, hidden tab, resize, withheld and stalled frames; black number equals yellow squares |
| Experiment, headless Chrome, 320 to 1920 wide | 104 of 104; no console errors |
| Library, destination and Let's Have a Talk, stand-in data | Chrome 69 of 70, WebKit 66 of 67; see below |
| Local production-mode build | `index, follow`, canonical, sitemap, robots, `llms.txt`, Pick My Brain |

The one failure in each Library run is the "no console errors" check: four 404s from `/api/qualify/challenge` on `/lets-talk`. That route answers 404 while stored inquiries are switched off, as they are locally. This release does not change it.

**Intermittent scheduling consent test.** One earlier full run on 2026-12-05 failed once in `app/lib/scheduling/community-leads.test.ts` ("a later 'yes' from a second booking after withdrawal does NOT re-subscribe": `opted_out`, expected `pending`). The file passed 6 of 6 runs alone and later full runs, including the clean clone and CI, passed. Unrelated code, not modified, cause not investigated. If it recurs, rerun and record it.

## Preview deployments of `137ca61`

| Project | Status | URL (Vercel sign-in required) |
|---|---|---|
| `mba-site` | success | <https://mba-site-nkvdkjbq0-martindubreuil13-bytes-projects.vercel.app> |
| `mba-landing` | success | <https://mba-landing-l13np1sub-martindubreuil13-bytes-projects.vercel.app> |

Previews have no database: `/life` can be reviewed there, `/resources` cannot. Previews are `noindex`. No agent inspected the hosted pages.

## Current production baseline

| | |
|---|---|
| Live application | Phase 04.02, commit `33f6664d7e307617390e2f8c67bc49b085b3b443` |
| Deployment | `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy`, <https://mba-site-4brwoxwpc-martindubreuil13-bytes-projects.vercel.app> |
| `main` | `48dbbfb`, a documentation-only merge (PR #23) on top of the live commit |
| Observed on the public site, 2026-12-05 | `/resources` shows All 8, Interactive Tools 2, Guides 5, Worksheets & Templates 1; `/life` returns 404 |

Deployment identifiers come from the release record. Claude Code had no Vercel access: **confirm in Vercel what is live and that `autoAssignCustomDomains=false` before merging.**

## Rollback reference

The live application above: `33f6664` / `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy`. No schema, data or environment change, so rollback needs no database step. After a rollback `/life` returns 404 again; if it has been submitted to search engines or shared, tell Martin.

## Release steps

1. Confirm what is live and that `autoAssignCustomDomains=false`.
2. Open the pull request; ask Martin to approve the merge.
3. Check the staged build with the list below.
4. Confirm the setting and domain mapping, then ask Martin to approve promotion.
5. After promotion, restore and confirm `autoAssignCustomDomains=false`, repeat the checks live, and record the release.
6. Optional, only with Martin's approval: `npm run indexnow -- /life /resources`.

## Production regression checklist

Experiment:

- [ ] `/life` returns 200 with no console errors at 1440 and 390 wide, no sideways scroll.
- [ ] Default 18 / 52 / 65 / 2: legend and **visible map** show 1,774 red, 542 yellow, 136 green; black section 542.
- [ ] Scores 0, 5, 8, 10: yellow 678, 339, 136, 0, and the map follows each time; drag back and forth, then Reset.
- [ ] Check in real Safari, and in the browser where Martin saw the defect.
- [ ] Legend highlighting by click, tap and keyboard; second selection restores.
- [ ] "Let's have a talk" opens `/lets-talk`; its path to `/book/complementary-session` shows availability. Submit and book nothing without approval.

Library and discovery:

- [ ] `/resources`: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1; each filter and return to All; covers load.
- [ ] The Monday card opens `/life`; the Reality Check and Napkin Principle cards still open.
- [ ] Production `/life`: `index, follow`, canonical `https://modernbusinessarchitect.com/life`, share image loads.
- [ ] `/sitemap.xml` and `/llms.txt` include `/life`.
- [ ] Pick My Brain, "I dread Monday mornings", returns The Monday Experiment (index cache up to 5 minutes). A search is recorded in production: get approval.

Unchanged areas:

- [ ] Home, Knowledge Hub, Publications, Work, Business Re-Architecture, Privacy and each resource page open.
- [ ] Footer and Pick My Brain block still appear on other pages.
- [ ] Admin tabs open; no new error or fatal runtime logs.

## Known limitations

- Trigger of the map defect in the owner's browser unconfirmed (above).
- Real Safari, Firefox, physical devices and screen readers not tested.
- Red and deep green are close for red-green color blindness; a boundary line, highlighting, labels and counts carry the distinction.
- `/life` has no site navigation or footer.
- Library not yet seen with real data for this release; the staged build is the first place.
- Admin analytics label `/life` as "Other". The site's existing analytics apply to the page.
- Forms, bookings, email and database integration tests were not exercised.
- In the `mba-site` checkout, two untracked Phase 03A screenshot folders make `release:check` refuse there. Use a clean clone.


## Release execution — 2026-12-05

**CLOSED — LIVE — OWNER ACCEPTED.** Historical preparation above is superseded by the [production release record](../website-architecture-v2.md#0402-e01-production-release--2026-12-05). Owner authorized merge and promotion subject to release gates. PR #24 merged approved head `237a772` as `a6c0c1206d75dce108054ea7dbd53334e9011a15`; CI passed. Production build `dpl_FEh873feWxU2gKj81dpaGP469YTK` was verified with real Library data and then promoted, confirmed Ready / Current at modernbusinessarchitect.com. Safeguard `autoAssignCustomDomains=false` explicitly restored and confirmed. Rollback `33f6664` / `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy` retained Ready.

Independent hosted/live screenshot pixel counts passed all five enjoyment scores and repeated reversals, matching final yellow revelation totals. Default counts, reset, highlighting, age boundaries, desktop/mobile controls, 9/3/5/1 Library filters and original cards, canonical/indexing/share metadata, sitemap, llms.txt, approved single logged Pick My Brain search and targeted regression checks passed. Booking availability was observed without submission. No observed experiment console errors or sampled runtime error/fatal logs.

Limitations: actual owner-browser trigger unknown; no accessible real Safari window, physical-device/Firefox/screen-reader validation or authenticated admin-tab inspection. Forms, real bookings, email and gated downloads untested. Existing documented limitations remain. Owner personally tested desktop and mobile and explicitly accepted on December 5, 2026. 04.02-E01 is formally closed; documented agent testing limitations remain. No further promotion or Phase 04.03 work.
