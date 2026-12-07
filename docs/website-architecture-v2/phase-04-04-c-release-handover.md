# Release handover: Phase 04.04-C/D, Library content identity

For Codex. Prepared by Claude Code on 2026-12-06. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) and the [V2.0 record](../website-architecture-v2.md#step-c-content-identity). Follow the standing risk-proportionate protocol.

## Release outcome — 2026-12-07

**CLOSED — LIVE — OWNER ACCEPTED.** [PR #30](https://github.com/martindubreuil13-byte/mba-landing/pull/30) merged at `184a292347f3e4ac0b62cbbfd81bb27566492869`. One controlled promotion of the validated production-target deployment `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`, [deployment URL](https://mba-site-bsxm7i3sk-martindubreuil13-bytes-projects.vercel.app), is Ready / Current on [modernbusinessarchitect.com](https://modernbusinessarchitect.com). Rollback `6d2f7f9` / `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn` remains Ready. `autoAssignCustomDomains=false` confirmed before merge, after staging and after promotion/restoration.

Actual branch head `bc5d4c7` added only 11 release-evidence lines after the supplied `8321c8e`; application code still exactly matches `e819c7d`. Main matched `dee54c4`. Candidate push, PR and merged-commit Release checks passed; both candidate Vercel previews and the real production project's build passed. Claude's successful local and Phase B evidence was reused.

Consolidated staged real-data validation completed C and D: all six correct complete storage-backed sharing images rendered as 1200×630 PNGs (77–409 KB); all six legacy addresses reached matching `/og` images; all six resource metadata/CreativeWork/Audience/linked WebPage identities matched; Library CollectionPage was isolated to its index; three tool entities and one book identity matched. Library remains 9/3/5/1, Publications 3; plain-text llms covers all 12 items without private paths, sitemap has 69 unique URLs and all 12 items. Pick My Brain reuses unchanged Phase B evidence, with no logged search. Homepage headline clears navigation at 1440×900, 1366×600 and 390×844. Error/fatal runtime-log scan returned no entries. Only deployment identity and safeguards were confirmed after promotion, without repeating application validation.

The duplicate `mba-landing` merged-commit production build failed its scheduling-flag guard; both previews and the actual `mba-site` production build passed. No duplicate-project configuration changes were made. This does not affect the verified production deployment.

See the [shared release record](../website-architecture-v2.md#phase-0404-cd-production-release--2026-12-07) for exact CI runs, image sizes and retained limitations. The owner confirmed desktop and mobile acceptance on December 7, 2026 and authorized documentation-only closure through PR #31 after required checks. No additional production testing or deployment. No Phase 04.05.

The preparation/checklist below is retained as historical handover context. The standing streamlined policy and the owner's narrower consolidated validation supersede its suggestion of a live repeat or unrelated admin/operational checks; those were not performed. Unknown/unpublished behavior, redirect status 308 and unchanged search/freshness/access-control logic retain existing test evidence.

## Assignment

Release Phase 04.04-C (content identity) combined with the final discovery validation formerly planned as Phase 04.04-D. The owner approved the implementation and the rendered share-image previews. **Codex manages the production release. Do not start Phase 04.05.** This document authorizes nothing: get Martin's explicit approval in your own session for the merge, promotion, any rollback, any production write and any logged search.

## Release candidate

| | |
|---|---|
| Repository / branch | `martindubreuil13-byte/mba-landing`, `feat/library-content-identity` |
| Application commits | `22f735ddea720b122ab2f9b4fb2797fa0876cd57` (content identity) and `e819c7d` (homepage hero spacing); the rest of the branch is documentation only, so confirm `git diff e819c7d origin/feat/library-content-identity -- . ':!docs'` is empty |
| Baseline | `origin/main` `dee54c4`, the branch's parent |
| Recommended PR title | `feat: content identity for the Library: share images, metadata, structured data (04.04-C/D)` |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## What changes

- **Resource share images:** each resource page links `/resources/<slug>/og`: its published cover, whole on ivory at 1200×630 (portrait beside the title; wide alone); the typographic card with no cover (type label now light rose, owner-approved). Open Graph and X share one address, versioned by the cover's stored path. The old `/resources/<slug>/opengraph-image` (a generic card for every resource) is removed and **redirects permanently** to the new address (`next.config.ts`).
- **Metadata:** `/resources` title no longer repeats the site name; book descriptions end at a sentence or word instead of mid-sentence.
- **Structured data:** tools are `WebApplication` + a `WebPage` about them (Reality Check, Napkin Principle, Monday Experiment); resources are `CreativeWork` + linked `WebPage` with cover image and `Audience`; the Library index is a `CollectionPage` emitted by its own page, no longer inherited by every tool and resource page; the book `WebPage` is about the book. Books' own `Book` data is untouched. No price, rating, review, date or ISBN is claimed.
- **Automatic:** a resource or book published in admin gets all of it with no code; a tool added to the registry gets its structured data via one component line (a test fails otherwise).

**Also included (owner request, no separate deployment):** homepage hero top spacing. `app/components/home/HomeHero.tsx`: `pt-16` on the section and `my-auto` on the content group in place of `justify-center`, so the fixed navigation (4rem) no longer overlaps the top of "You've got an idea.". CSS classes only. Please confirm on the staged build at a desktop width and a phone width (and a short laptop window) that the headline clears the bar; the owner will review it too.

Not changed: presentation (other than that), navigation, database, admin, acquisition and access controls, URLs, Pick My Brain, sitemap, `llms.txt`, Knowledge Hub structured data, dependencies, environment. Reality Check and Napkin Principle keep the site-wide share image (custom ones deferred to Phase 07, owner-approved).

Files outside `docs/`: `app/resources/[slug]/og/route.tsx` and `app/lib/resources/share-image.tsx` (new); `app/resources/[slug]/layout.tsx`; `app/resources/layout.tsx`; `app/resources/page.tsx`; `app/resources/napkin-principle/page.tsx`; `app/resources/business-idea-reality-check/page.tsx`; `app/life/page.tsx`; `app/publications/[slug]/page.tsx`; `app/components/PageStructuredData.tsx` (three optional props); `app/components/resources/library-structured-data.tsx` (new); `app/lib/resources/cover-image.tsx` (optional label colour); `app/lib/library/tools.ts` (optional category); `next.config.ts` (redirect); tests; `app/resources/[slug]/opengraph-image.tsx` deleted.

## Evidence reused and new

- **From Phase 04.04-B, unchanged logic, not repeated:** ranking, caching, unpublish, outage and access-control tests; sitemap, `llms.txt` and Pick My Brain code are untouched. Step B's staged-build validation (12 items in `llms.txt` and the sitemap, 69 sitemap URLs, Library 9/3/5/1, three approved logged searches) is in the [release record](../website-architecture-v2.md#phase-0404-b-production-release--2026-12-06).
- **New, local:** 17 tests in `app/lib/resources/content-identity.test.tsx` (metadata, versioned image address, 404 for unpublished, structured data entity by entity, future resource with and without cover, future book, portrait/landscape/small/missing/unreadable covers each a 1200×630 PNG, redirect entry). Rendered previews in [phase-04-04-c/](phase-04-04-c/). Redirect observed on a production-mode local server (308).
- **Release checks** are recorded at the end of this file.

## Production baseline and rollback

| | |
|---|---|
| Live | Phase 04.04-B, `6d2f7f997a0939acade3e24f3a94bc33e8e8268e`, `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn` |
| `main` | `dee54c4`, documentation only on top of the live commit |
| Rollback | `6d2f7f9` / `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`; no schema, data or environment change, so no database step. Rollback restores the generic resource share image and the previous structured data |

Claude Code had no Vercel access: confirm what is live and `autoAssignCustomDomains=false` before merging.

## Production-backed checks still required (one pass, staged build, then a light live repeat)

Previews have no database, so none of this was observable by Claude Code. Real-data checks only:

- [ ] **Share images:** for each of the six published resources, `/resources/<slug>/og` returns 200 `image/png` showing that resource's own cover, whole, portrait beside the title (inspect at least Architect Your Consulting Practice, the largest cover, about 2.3 MB, for time and size; a platform limit is a few MB, the local render was about 0.4 MB). A made-up slug and an unpublished one return 404.
- [ ] **Metadata in the served HTML:** on two resource pages and one book page, `og:image` and `twitter:image` are the absolute `/og?v=…` address; canonical unchanged; `/resources` document title has the site name once; a book description ends cleanly.
- [ ] **Structured data in the served HTML:** one `CreativeWork` and one linked `WebPage` per resource, no `/resources` page entity on resource or tool pages; `WebApplication` + `WebPage` on both tools and `/life`; `CollectionPage` only on `/resources`; `Book` and its `WebPage` on a book. Optionally the Schema.org validator on one of each.
- [ ] **Redirect:** `/resources/the-second-act/opengraph-image?x` answers 308 to `/resources/the-second-act/og`, which serves the image.
- [ ] **Discovery (04.04-D), once:** `/llms.txt` (text/plain, Library groups 3/5/1/3, unique absolute links, no private paths), `/sitemap.xml` (69 unique URLs), `/resources` 9/3/5/1, `/publications` three books. No logged searches are needed: Pick My Brain is unchanged. If you want one anyway, it needs Martin's approval.
- [ ] Homepage: "You've got an idea." clears the navigation bar on first load at desktop, short-laptop and phone sizes; nothing else in the hero moved.
- [ ] Knowledge Hub, `/life`, both tool pages and admin tabs open; no new error or fatal runtime logs (watch for share-image or storage fetch errors).

## Remaining limitations

- Real-data storage-backed rendering is now confirmed for all six published resources in a browser. Actual third-party social-platform previews and cache refresh are not independently verified. Platforms may show an old image until they re-read the page (the redirect and versioned address help).
- Reality Check and Napkin Principle share the site-wide image; custom ones are in the Phase 07 backlog.
- The portrait placeholder cover (`/api/resources/cover`) keeps its original oxblood label; only the share card changed, as approved.
- No `workExample` or ISBN for books: none is entered in admin. Four resource descriptions exceed 200 characters and are kept as editorial wording.
- In the `mba-site` checkout, two untracked Phase 03A folders make `release:check` refuse there. Use a clean clone.

## Release checks (branch tip `8321c8e`, application commits `22f735d` and `e819c7d`)

| Check | Result |
|---|---|
| `npm run release:check` on a clean checkout of the pushed tip | passed: 224 protected route files, three admin tabs |
| GitHub `Release checks` | passed on `6631cf1`, `e819c7d` and `8321c8e` (full test suite, types, lint, build) |
| Vercel previews of `8321c8e` | `mba-site` and `mba-landing` both success: https://mba-site-caw1mv059-martindubreuil13-bytes-projects.vercel.app ; https://mba-landing-semrmk1ue-martindubreuil13-bytes-projects.vercel.app (sign-in required; no database, so no share images) |
| Local, before the hero change and label colour | 1,725 tests passed, 110 skipped; `tsc` clean; lint 0 errors; production build passed (route `/resources/[slug]/og` present); redirect 308 on a production-mode server. Not repeated afterwards: the later changes are a label colour and two CSS classes, covered by CI |

Note: `timeout` is not available on this Mac, and cloning from GitHub was slow in this session; the release guard was run on a local clone of the pushed branch with `origin/main` pointed at `dee54c4`.
