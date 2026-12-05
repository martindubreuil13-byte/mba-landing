# Release handover: Phase 04.03, Library resource presentation

For Codex. Prepared by Claude Code on 2026-12-05. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md#phase-0403-library-resource-presentation).

## Assignment

Take Phase 04.03 (visual presentation of `/resources`) through the controlled production release. The owner reviewed the local implementation and approved the visual design: no further creative changes. **Codex manages the production release. Do not start Phase 04.04.**

This document authorizes nothing by itself. The owner's instruction when it was written was "Do not merge or deploy to production." Get Martin's explicit approval in your own session for the merge, the promotion, any rollback and any production write.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/library-resource-presentation` |
| Application commit | `0fd661f30f55f0496fe30ecd518e53f0c80ee651` |
| Branch tip | documentation only after the application commit; confirm that `git diff 0fd661f origin/feat/library-resource-presentation -- . ':!docs'` is empty |
| Repository baseline | `origin/main` `cfaa920f3a15ca17ae22dfdb41fddda636ac006f`, the application commit's parent |
| Pull request | not opened |
| Recommended PR title | `feat: present the Library as a curated collection (04.03)` |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## Behaviour

- Ivory page with a compact serif masthead; the three introductory texts are unchanged.
- Collection selector: same behaviour, labels and computed counts, new framing.
- Interactive tools: three landscape cards, same order, descriptions and destinations. Reality Check on ink with thirteen measures; Napkin Principle on oxblood with a drawn napkin reading "Monthly operating cost / Money remaining per transaction = your survival number"; The Monday Experiment on a light ivory with a small block of squares. The drawings are hidden from screen readers.
- Guides, and any "More Resources": a bookshelf, one, two or three across; every cover shown whole at one height.
- Worksheets and templates: documents on a drafting grid; one takes the full width, several pair up.
- Audience text is now in italics under each description.

## Scope: frontend presentation only

Files changed outside `docs/`, all under the Library:

| File | Change |
|---|---|
| `app/resources/page.tsx` | masthead, page colour, collection layouts |
| `app/components/resources/LibraryCollections.tsx` | selector framing and spacing; unused `className` removed |
| `app/components/resources/ResourceCollection.tsx` | collection headings and spacing |
| `app/components/resources/ResourcesIndexList.tsx` | bookshelf and document layouts |
| `app/components/resources/ToolCard.tsx` | new: shared frame of the tool cards |
| `app/components/resources/FeaturedAssessmentCard.tsx` | new presentation |
| `app/components/resources/FeaturedNapkinCard.tsx` | new presentation; the card-viewed analytics event is kept |
| `app/components/resources/FeaturedMondayCard.tsx` | new presentation |

Documentation: the V2.0 record, this handover and screenshots in [phase-04-03/](phase-04-03/).

No changes to queries, classification, ordering, resource detail pages, acquisition forms, consent, email, downloads, admin, API routes, database, migrations, dependencies, environment variables, cron, route manifest, metadata, global styles, navigation, footer, `/life`, publications or Pick My Brain. `ResourceCover`, which other pages use, is unchanged. Existing tests pass unchanged.

## Verification

On the application commit:

| Check | Result |
|---|---|
| GitHub `verify` | passed, [run 47527428045](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47527428045/job/145696972872) |
| `npm run release:check`, fresh clone from GitHub | passed: 224 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test`, same clone (Node 22.22.0) | 1,688 passed, 110 skipped (143 files passed, 5 skipped) |
| `npx tsc --noEmit`, same clone | clean |
| `npm run lint`, same clone | 0 errors, 37 warnings, none in Library files |
| `npm run build`, same clone | passed; checkout still clean afterwards |

Browser checks ran locally, in production mode with read-only stand-in data copied from the public page, on the files that were then committed unchanged.

| Browser check | Result |
|---|---|
| Layout, content and destinations, Chrome and WebKit, 320 to 1920 wide | 60 of 60 in each: no sideways scroll; six covers loaded and uncropped; nine links in the same order as the public page; selector targets at least 40px high; nine visible links without JavaScript; resource pages return 200; no console errors on `/resources` |
| Counts, filters, keyboard, touch, Monday card and its destination | Chrome 69 of 70, WebKit 66 of 67; see the local 404 below |
| Extra stand-in resources (15 in total, with "More Resources"), Chrome, 1440 and 768 | counts correct, no sideways scroll, layout reviewed at 1440 |

Counts with the current published assets: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1.

**Local inquiry API 404.** The one failure in each filter run is the "no console errors" check, raised on `/lets-talk`: `GET /api/qualify/challenge` answers 404. The [route](../../app/api/qualify/challenge/route.ts) does that deliberately while stored inquiries are switched off, as they are locally. It is outside this phase and was not modified. Production requires `PROGRAM_INQUIRY_STORE_ENABLED=true` to build, so the route should not answer 404 there; confirm in the checklist.

## Preview deployments of `0fd661f`

| Project | Status | URL (Vercel sign-in required) |
|---|---|---|
| `mba-site` | success | <https://mba-site-35wsbo6wz-martindubreuil13-bytes-projects.vercel.app> |
| `mba-landing` | success | <https://mba-landing-pf2i0wevu-martindubreuil13-bytes-projects.vercel.app> |

Previews have no database, so they cannot show `/resources`. No agent inspected the hosted pages. The staged production build is the first place to see this release with real data.

## Production baseline

| | |
|---|---|
| Live application | 04.02-E01, commit `a6c0c1206d75dce108054ea7dbd53334e9011a15` |
| Deployment | `dpl_FEh873feWxU2gKj81dpaGP469YTK`, <https://mba-site-6p9ushbue-martindubreuil13-bytes-projects.vercel.app> |
| `main` | `cfaa920`, documentation only (PR #25) on top of the live commit |
| Observed on the public site, 2026-12-05 | `/resources` shows All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1, with the previous presentation |

Deployment identifiers come from the release record. Claude Code had no Vercel access: **confirm in Vercel what is live and that `autoAssignCustomDomains=false` before merging.**

## Rollback reference

The live application above: `a6c0c12` / `dpl_FEh873feWxU2gKj81dpaGP469YTK`. No schema, data or environment change, so rollback needs no database step and removes only the new presentation.

## Release steps

1. Confirm what is live and that `autoAssignCustomDomains=false`.
2. Open the pull request; ask Martin to approve the merge.
3. Check the staged build with the list below.
4. Confirm the setting and domain mapping, then ask Martin to approve promotion.
5. After promotion, restore and confirm `autoAssignCustomDomains=false`, repeat the checks live, and record the release and the owner's acceptance.

## Production regression checklist

- [ ] `/resources` at 1440, 768 and 390 wide: no console errors, no sideways scroll; compare with the [approved screenshots](phase-04-03/).
- [ ] All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1; each filter and return to All; keyboard and touch.
- [ ] Six covers load, whole and unstretched.
- [ ] The three tool cards open Reality Check, Napkin Principle and `/life`; each of the six resource cards opens its page, with its form present. Submit nothing without approval.
- [ ] Featured resources, if any are set, still come first in their collection.
- [ ] Napkin card-viewed analytics event still fires (only with approval to inspect analytics).
- [ ] One resource detail page and one online guide look unchanged.
- [ ] Home, Knowledge Hub, Publications, `/life`, `/lets-talk` and admin tabs open; no new error or fatal runtime logs.

## Remaining limitations

- Real Safari, Firefox, physical devices and screen readers not tested. WebKit is not real Safari.
- Forms, email, downloads, bookings and database integration tests not exercised.
- Layout not seen with real production data; covers published with very different proportions will sit narrower or shorter on the shelf, but are never cropped.
- On phones the three tool cards come first; the first guide starts about 2,100px down (previously about 2,480px).
- **Future performance optimization, deliberately not addressed:** covers are served as uploaded. The largest, Architect Your Consulting Practice, is about 2.3 MB; The Second Act about 1.5 MB.
- In the `mba-site` checkout, two untracked Phase 03A screenshot folders make `release:check` refuse there. Use a clean clone.


## Release execution — 2026-12-05

**ACCEPTED — CLOSED.** Historical preparation above is superseded by the [production release record](../website-architecture-v2.md#phase-0403-production-release--2026-12-05). Owner authorized controlled merge/promotion subject to gates. PR #26 merged approved head `9deb0e5` as `c51d1e0c75879fde3f0011f07bccb0fea9b9bfe3`; required CI passed. Verified production build `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V` was promoted and confirmed Ready / Current on modernbusinessarchitect.com. `autoAssignCustomDomains=false` restored and confirmed. Rollback `a6c0c12` / `dpl_FEh873feWxU2gKj81dpaGP469YTK` retained Ready.

Real-data staged and targeted live checks passed: 9/3/5/1 counts, filters/All, keyboard, 1440/768/390 layouts without overflow, compact masthead/selector, distinctive tools, five guides/worksheet, six original loaded contain-fitted covers, preserved order/destinations and acquisition controls. Monday Experiment endpoint/reset and unchanged Books & Publications content passed. Eighteen live HTTP requests returned 200, including inquiry challenge; local inquiry-disabled 404 did not occur in production. No observed relevant console errors or sampled runtime error/fatal logs. Existing full validation reused; ten Library tests and release guard independently passed.

Preserve documented limitations: no real Safari/Firefox/physical-device/screen-reader audit, authenticated admin-tab recheck, actual submission/booking/email/download/database integration or analytics-delivery test. Empty More Resources relies on stand-in evidence. Large-cover optimization remains deferred. Owner personally reviewed and approved the live Library on desktop and mobile on December 5, 2026. Phase 04.03 is **ACCEPTED — CLOSED**; testing limitations and deferred performance improvements remain documented. Documentation PR #27 is authorized for merge after required checks, followed by local main synchronization. Preserve rollback, safeguards, unrelated branches and untracked folders. No additional promotion, application changes, branch deletion or Phase 04.04 work.
