# Release handover: Phase 04.06, Books & Publications harmonization

For Codex. Prepared by Claude Code on 2026-12-12. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) and the [V2.0 record](../website-architecture-v2.md#phase-0406-books--publications-harmonization). Standing risk-proportionate protocol applies.

## Release outcome — 2026-12-12

**CLOSED — LIVE — OWNER ACCEPTED.** [PR #34](https://github.com/martindubreuil13-byte/mba-landing/pull/34) merged at `530c5a02e543793d22aa898e8b8ac7f816ae8610`. One controlled promotion of `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L` ([deployment](https://mba-site-i51w1pqm3-martindubreuil13-bytes-projects.vercel.app)) is Ready / Current on [modernbusinessarchitect.com](https://modernbusinessarchitect.com). Rollback `222c26a` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9` remains Ready. `autoAssignCustomDomains=false` confirmed before merge, after staging and after promotion/restoration.

Exact supplied tip `47bd642`, application `d3a9754`, baseline `cb2ec1f` and approved two-file application scope confirmed; later changes documentation only. Head, PR and merged-commit Release checks passed; both candidate Vercel previews and the actual `mba-site` production build passed. Claude's 1,727 passing tests and build/type/lint/release-guard evidence reused.

One consolidated staged real-data check passed at 1440×900 and 390×844: all three books with full storage-backed covers, status/content/order and approved presentation; each About link opens its individual page with correct title/canonical and existing retailer links; Free Resources presentation unaffected; Library menu, Publications destination, footer Resources link, contextual invitation and navigation/CTA remain intact. No sideways scroll, material regression or observed browser console error. Actual Resources data currently has 10 items (3 tools, 6 guides, 1 worksheet); no content/catalogue change was made by this release. No searches, submitted forms, purchases or unrelated audits.

The duplicate `mba-landing` production build failed its existing scheduling-flag guard; the actual production project passed. No configuration workaround. Only identity/Ready/Current, rollback and safeguard confirmation followed promotion; no repeat application validation. Detailed CI links and limitations: [shared release record](../website-architecture-v2.md#phase-0406-production-release--2026-12-12).

**Owner acceptance and formal closure — December 12, 2026.** Martin confirmed visual acceptance of the live Phase 04.06 implementation and authorized closure of **Phase 04.06 and overall Phase 04: CLOSED — LIVE — OWNER ACCEPTED**. Documentation-only PR #35 is authorized for update/merge after required checks and local main synchronization. Preserve production, rollback, safeguards and all technical limitations recorded above/below. No additional production testing, deployment, application changes or unrelated audits. Do not start Phase 05. Preparation/checklist below is retained as historical handover context.

## Assignment

Release Phase 04.06. The owner approved the visual design (no further changes) and authorized release preparation. **Do not start Phase 05.** This document authorizes nothing: get Martin's explicit approval in your own session for the merge, promotion, any rollback and any production write.

## Release candidate

| | |
|---|---|
| Repository / branch | `martindubreuil13-byte/mba-landing`, `feat/books-publications-harmonization` |
| Application commit | `d3a97544324da6b86827340529eb7b74d27e5e1f`; later commits are documentation only: confirm `git diff <application commit> origin/feat/books-publications-harmonization -- . ':!docs'` is empty |
| Baseline | `origin/main` `cb2ec1f` (Phase 04.05 closed) |
| Recommended PR title | `feat: harmonize Publications with the Library (04.06)` |
| Pull request | not opened |

## What changes

- `/publications` only: masthead aligned with `/resources`; one book per row on stone display panels, covers uncropped; cover beside title on phones; serif text retained.
- Files: `app/publications/page.tsx`, `app/components/publications/PublicationCatalogue.tsx`, plus documentation and two screenshots.
- Not changed: content, status, retailer links, book pages, homepage, admin and preview, database, APIs, URLs, metadata, structured data, discovery, dependencies.

## Evidence

- Local: 1,727 tests passed, 110 skipped; types clean; lint clean on the publications folders; production build passed. Chrome desktop, mobile, 320 and 768 against a read-only stand-in database with the three books' live public content. Screenshots in [phase-04-06/](phase-04-06/).
- Release checks: recorded at the end of this file.

## Production baseline and rollback

Recorded after Phase 04.05: live `222c26a` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`; this is also the rollback. No schema, data or environment change. Claude Code had no Vercel access: confirm what is live and `autoAssignCustomDomains=false` before merging.

## Production-backed checks still required (one pass on the staged build)

- [ ] `/publications` at desktop and phone width: three books with real covers, correct status, no sideways scroll or console errors.
- [ ] Each "About the publication" link opens its book page; retailer links there unchanged.

## Limitations

- No real Safari, physical devices or screen readers. Empty, single-title and missing-cover states not viewed in a browser.
- Phone covers are about 117px wide (was 144px).

## Release checks (tip `d5876d3`, application `d3a9754`)

| Check | Result |
|---|---|
| `npm run release:check`, clean local clone of the pushed tip (`origin/main` `cb2ec1f`) | passed: 224 production route files, three admin tabs |
| GitHub `Release checks` | passed, [run 48950868685](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/48950868685) |
| Vercel previews | `mba-site` success; `mba-landing` (duplicate project) success when recorded |

This record is a later documentation-only commit; confirm its own `Release checks` run is green.
