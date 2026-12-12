# Release handover: Phase 04.06, Books & Publications harmonization

For Codex. Prepared by Claude Code on 2026-12-12. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) and the [V2.0 record](../website-architecture-v2.md#phase-0406-books--publications-harmonization). Standing risk-proportionate protocol applies.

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
