# Phase 04.01 release handover

For Codex. Prepared by Claude Code. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md#phase-04-library).

## Assignment

Take Phase 04.01 (grouping `/resources` into collections) toward the controlled production release. The owner approved it: "Phase 04.01 visual and functional implementation approved." **No further design changes. Do not start Phase 04.02.**

This document authorizes nothing by itself. The owner's instruction when it was written was "no merge or production promotion." Get Martin's explicit approval in your own session for the merge, the promotion and any rollback.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/library-resource-classification` |
| Application commit | `21ba9d6d9d6bc3225dfc14e9150f1e5dd87c8b29` |
| Branch tip | documentation only after the application commit; confirm that `git diff 21ba9d6 origin/feat/library-resource-classification -- . ':!docs'` is empty |
| Repository baseline | `origin/main` `2bf252339ed74496f388d845659050ef01bd279c`, the branch's parent |
| Pull request | not opened |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## Behaviour

`/resources` shows, in order: **Interactive Tools** (Reality Check, Napkin Principle); **Guides** (`Guide`, `Field Guide`); **Worksheets & Templates** (`Worksheet`, `Template`, `Checklist`); **More Resources** (`Report`, `Other`, downloadable `Tool`, unknown types). Empty collections are hidden. Featured-then-newest order is kept inside each.

## Changed files outside `docs/`

| File | Change |
|---|---|
| `app/lib/resources/collections.ts` | new: classification by resource type |
| `app/components/resources/ResourceCollection.tsx` | new: headed section |
| `app/resources/page.tsx` | composes the collections |
| `app/resources/page.test.tsx` | new: four tests |
| `app/components/resources/ResourcesIndexList.tsx` | card title `h2` to `h3` |
| `app/components/resources/FeaturedAssessmentCard.tsx` | card title `h2` to `h3` |
| `app/components/resources/FeaturedNapkinCard.tsx` | card title `h2` to `h3` |

Documentation: the V2.0 record, this handover and four screenshots in [phase-04-01/](phase-04-01/). No changes to API routes, admin, migrations, database, dependencies, environment variables, cron, route manifest, navigation, footer or publications.

## Verification

| Check | Result |
|---|---|
| GitHub `verify` on `21ba9d6` | passed, [run 47319217478](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47319217478) |
| `npm run release:check`, fresh clone at `21ba9d6` | passed: 223 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test`, local, same application files | 1,669 passed, 110 skipped (141 files passed, 5 skipped) |
| `npx tsc --noEmit`, local | clean |
| `npm run lint`, local | 0 errors, 37 warnings |
| `npm run build`, local | passed |
| Local production-mode preview, stand-in data | all eight resource pages 200; at 1440, 768, 390 and 320px no sideways scroll and no console errors |

## Preview deployments of `21ba9d6`

| Project | Status | URL (Vercel sign-in required) |
|---|---|---|
| `mba-site` | success | <https://mba-site-9ypmzvdjf-martindubreuil13-bytes-projects.vercel.app> |
| `mba-landing` | success | <https://mba-landing-jwpgrw36l-martindubreuil13-bytes-projects.vercel.app> |

Previews have no database, so they cannot show `/resources`. No agent inspected the hosted pages.

## Rollback target

The live application at the Phase 03A release: commit `db3c3ca512c6db637caa936af51df1b5a8ebd2b4`, deployment `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw`, <https://mba-site-70w53su07-martindubreuil13-bytes-projects.vercel.app>. This is from the release record; **confirm in Vercel that it is still live before merging.** No schema change, so rolling back needs no database step.

## Release steps still open

1. Confirm what is live and that `autoAssignCustomDomains=false`.
2. Open the pull request; ask Martin to approve the merge.
3. On the staged build, check `/resources` with real data: collection order, every published resource listed once, covers, and each resource page opening. Then the standard staged checks. Submit no forms without approval.
4. Confirm the setting and domain mapping, then ask Martin to approve promotion.
5. After promotion, restore and confirm `autoAssignCustomDomains=false`, verify live, and record the release.

## Outstanding limitations

- The grouped page has not run against the real database or on any hosted deployment. The staged build is the first place to see it with real data.
- The local stand-in was built from the six resources shown publicly. Long descriptions and featured flags were not reproduced; draft and archived resources were not examined.
- More Resources has no published member, so it is covered by tests only.
- Not tested: form submission, email, downloads, Safari, Firefox, physical devices, screen readers, database integration tests.
- Claude Code had no Vercel access: live state and project settings were not checked in this session.
- In the `mba-site` checkout, two untracked Phase 03A screenshot folders (`phase-03a/corrective/`, `phase-03a/iteration-03/`) are deliberately uncommitted and make `release:check` refuse there. Use a clean clone.

Found by the Library audit, outside this scope and unchanged: both interactive tools are missing from the sitemap; `llms.txt` lists no resources, publications or tools; Pick My Brain omits publications and the Napkin Principle; one publication still reads "Forthcoming" past its date; renaming a resource slug has no redirect and can detach slug-keyed behaviour; resource uploads are not validated for type or size on the server.


## Release execution — 2026-12-04

PR #20 merged with explicit owner approval as `80c11b2565b33cb6f6aca3db9657ebed8a32a0ef`. After real-data staging verification and separate owner promotion approval, Codex promoted `dpl_49uHej2rLn8Yemn4h238rap33cuS`; production is Ready / Current on `modernbusinessarchitect.com`. Automatic domain assignment was restored to false and confirmed. Previous production `db3c3ca` / `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw` remains Ready for rollback.

All eight assets, correct collections/order, loaded covers, desktop/mobile layout, existing acquisition controls and representative regressions were verified. No forms or bookings submitted. Detailed evidence and limitations are in the [architecture release record](../website-architecture-v2.md#phase-0401-production-release--2026-12-04). Owner production acceptance was explicitly confirmed on 2026-12-04; Phase 04.01 is formally closed. Documentation PR #21 is authorized for merge after required checks, followed by local main synchronization. Preserve production, rollback and automatic-domain safeguards. No further deployment, branch deletion or Phase 04.02 work.
