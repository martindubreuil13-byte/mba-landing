# Phase 04.02 release handover

For Codex. Prepared by Claude Code on 2026-12-04. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md#phase-0402-collection-selector).

## Assignment

Take Phase 04.02 (collection selector on `/resources`) toward the controlled production release. The owner approved it: "Phase 04.02 implementation and visual presentation approved," and accepted the documented deviations and limitations. **No further design changes. Do not start Phase 04.03.**

This document authorizes nothing by itself. The owner's instruction when it was written was "no further design changes, merge, production promotion or Phase 04.03 implementation." Get Martin's explicit approval in your own session for the merge, the promotion and any rollback.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/library-collection-selector` |
| Application commit | `04780e6c5ec3559e6cec7f4222c2a38886bebcd0` |
| Branch tip | documentation only after the application commit; confirm that `git diff 04780e6 origin/feat/library-collection-selector -- . ':!docs'` is empty |
| Repository baseline | `origin/main` `4fa14a3183549d5425cdb8db4c6c8376d6726cc3`, the branch's parent |
| Pull request | not opened |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## Behaviour

A selector under the introduction on `/resources`: **All** (default), **Interactive Tools**, **Guides**, **Worksheets & Templates**, and **More Resources** only when populated, each with a count taken from the page's data. With the current published assets: 8, 2, 5, 1. Filtering is client-side; all cards stay in the HTML. Without JavaScript the options are jump links and everything is shown.

## Changed files outside `docs/`

| File | Change |
|---|---|
| `app/components/resources/LibraryCollections.tsx` | new: selector and filtered collections (client component) |
| `app/components/resources/ResourceCollection.tsx` | section gains an anchor `id`, scroll offset and `hidden` |
| `app/resources/page.tsx` | builds the collections with counts; less space around the selector |
| `app/resources/page.test.tsx` | selector, count, filtering and no-script tests |

Documentation: the V2.0 record, this handover and screenshots in [phase-04-02/](phase-04-02/). No changes to API routes, admin, migrations, database, dependencies, environment variables, cron, route manifest, navigation, footer, publications, Pick My Brain, resource detail pages, metadata or global styles.

## Verification

| Check | Result |
|---|---|
| GitHub `verify` on `04780e6` | passed, [run 47340615690](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47340615690) |
| `npm run release:check`, fresh clone at `04780e6` | passed: 223 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test`, local, same application files | 1,674 passed, 110 skipped (141 files passed, 5 skipped) |
| `npx tsc --noEmit`, local | clean |
| `npm run lint`, local | 0 errors, 37 warnings |
| `npm run build`, local | passed |
| Local production-mode preview, stand-in data, headless Chrome | 25 of 25 checks at 1440, 768, 390 and 320px: counts, filtering, return to All, keyboard (Tab, Enter, Space), no-script behaviour; no sideways scroll or console errors |

## Preview deployments of `04780e6`

| Project | Status | URL (Vercel sign-in required) |
|---|---|---|
| `mba-site` | success | <https://mba-site-3d8sc5z54-martindubreuil13-bytes-projects.vercel.app> |
| `mba-landing` | success | <https://mba-landing-cfb6tvcde-martindubreuil13-bytes-projects.vercel.app> |

Previews have no database, so they cannot show `/resources`. No agent inspected the hosted pages.

## Rollback target

The live application: Phase 04.01, commit `80c11b2565b33cb6f6aca3db9657ebed8a32a0ef`, deployment `dpl_49uHej2rLn8Yemn4h238rap33cuS`, <https://mba-site-kzf3pt7vo-martindubreuil13-bytes-projects.vercel.app>. From the release record; **confirm in Vercel that it is still live before merging.** No schema change, so rolling back needs no database step.

## Release steps still open

1. Confirm what is live and that `autoAssignCustomDomains=false`.
2. Open the pull request; ask Martin to approve the merge.
3. On the staged build, with real data: counts match the published assets; each selection shows its collection; All restores order; covers load; each resource page opens; 1440px and 390px without sideways scroll or console errors. Then the standard staged checks. Submit no forms without approval.
4. Confirm the setting and domain mapping, then ask Martin to approve promotion.
5. After promotion, restore and confirm `autoAssignCustomDomains=false`, verify live, and record the release.

## Limitations, accepted by the owner

- Space below the introduction and above the first collection was reduced; at 1440 by 900 the first card is still just below the fold.
- The selector is set in the site's serif.
- Selection is not stored in the address: reload, or Back from a resource, returns to All.
- Cards newly in view after a selection trigger Next.js's existing background prefetch of their detail pages, which reads the database. The library is not reloaded.
- A new on-site tool is still added in code; published downloadable resources appear automatically.

## Not verified

- No run against the real database or on a hosted deployment. The staged build is the first place to see it with real data.
- The stand-in was built from what the public page shows; long descriptions were not reproduced.
- More Resources has no published member and relies on tests.
- Safari, Firefox, physical devices, screen readers, form submission, email, downloads and database integration tests.
- Claude Code had no Vercel access: live state and project settings were not checked.
- In the `mba-site` checkout, two untracked Phase 03A screenshot folders make `release:check` refuse there. Use a clean clone.

The Library audit backlog recorded in the [Phase 04.01 handover](phase-04-01-release-handover.md#outstanding-limitations) is unchanged.


## Release execution — 2026-12-04

Historical preparation details above are superseded by the [production release record](../website-architecture-v2.md#phase-0402-production-release--2026-12-04). PR #22 merged at `33f6664d7e307617390e2f8c67bc49b085b3b443` after explicit owner authorization and green checks. The exact verified deployment `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy` was separately authorized and promoted; confirmed Ready / Current on modernbusinessarchitect.com. `autoAssignCustomDomains=false` was restored and confirmed. Rollback `80c11b2` / `dpl_49uHej2rLn8Yemn4h238rap33cuS` remains Ready and available.

Real-data staging confirmed all counts, filters, return to All, preserved cards/covers/acquisition controls, desktop/mobile layout, keyboard behavior and actual Safari no-JavaScript anchor access. Production smoke checks passed all filters/counts, six covers, eight resource URLs and representative commercial/editorial pages. No observed catalogue console errors or sampled deployment error/fatal logs. Forms, real bookings, email delivery and gated downloads were not exercised; physical-device/screen-reader coverage and empty More Resources remain limitations.

**Owner acceptance and formal closure — 2026-12-04.** The owner explicitly stated: "Phase 04.02 production release accepted." Phase 04.02 is formally closed. Documentation-only PR #23 is authorized for merge after required checks; synchronize local main afterward. Preserve production `33f6664`, rollback `80c11b2`, all existing branches and `autoAssignCustomDomains=false`. No additional promotion, application changes or Phase 04.03 implementation. Outstanding limitations remain documented. End the session.
