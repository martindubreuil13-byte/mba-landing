# Release handover: Answer 019, "How do I reach more potential customers?"

Prepared by Claude Code on 2026-12-22. **The independent Codex review was intentionally waived by the owner on 2026-12-22**, on the basis of the limited risk profile (an editorial and presentation addition, no backend, database, dependency or crawler-policy change) and the completed validation below. This file remains the record for whoever releases it. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) and the [V2.0 record](../website-architecture-v2.md#independent-knowledge-enrichment-answer-019-how-do-i-reach-more-potential-customers). Standing risk-proportionate protocol applies.

## Production release completed

Martin accepted the release after live verification. [Answer 019](https://modernbusinessarchitect.com/answers/how-to-reach-more-potential-customers) went live on 2026-12-22.

| Release record | Result |
|---|---|
| Pull request | [#36](https://github.com/martindubreuil13-byte/mba-landing/pull/36), required `verify` and Vercel checks passed |
| Merge commit | `157104357a9538c7b73b97680bd0551ebb1ff993` |
| Production deployment | [`dpl_EgtQN459CHaR2WxoK7xV7patrN5T`](https://vercel.com/martindubreuil13-bytes-projects/mba-site/EgtQN459CHaR2WxoK7xV7patrN5T), staged and verified before promotion in `mba-site` |
| Rollback deployment | `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L`, confirmed Ready after promotion |
| Domain assignment | `autoAssignCustomDomains=false` before merge and after promotion. The live domain alias moved to the intended deployment. |

The live article returned HTTP 200 with one H1, the production canonical URL, indexable robots metadata, Open Graph metadata, and valid JSON-LD containing `Article` and `BreadcrumbList`. The Answers index showed 019 first and featured, and 018 in the regular list. The checked internal destinations returned HTTP 200 and all five reciprocal links were present. The sitemap and `llms.txt` included the article. The Pick My Brain entry point and the discovery record in the deployed revision were verified. A logged production search was outside the read-only verification. At 1440, 390 and 320 px, all three diagrams rendered without horizontal overflow or browser console errors.

## Assignment

Release of an independent knowledge-enrichment article (outside the Phase 05 roadmap; Phase 04 is closed). The owner approved the article, the framework, the final readability and diagram pass, and release preparation, and authorized merging through GitHub by the owner personally. Claude Code does not merge or deploy: this session's rules deny those commands. **Do not start Phase 05.** This document authorizes nothing: get Martin's explicit approval in your own session for the merge, promotion, any rollback and any production write.

**Review focus, had a review been run (waived):** regressions on the five edited existing pages and the Answers, Knowledge and Library lists; rendered HTML (one H1, heading order, the framework and all diagram text present as HTML); metadata and structured data; internal and reciprocal links; responsive behaviour (320 to 1920px); and preservation of the approved intellectual content (the integrity test).

## Release candidate

| | |
|---|---|
| Repository / branch | `martindubreuil13-byte/mba-landing`, `feat/answer-019-reach` |
| Application commit | `483cb52c77b79140a518c0322d99ff6771b4a891`; later commits are documentation only: confirm `git diff <application commit> origin/feat/answer-019-reach -- . ':!docs'` is empty |
| Baseline | `origin/main` `1cf2bd5` (Phase 04.06 closed); the branch is exactly one application commit ahead of it, with no merge commits |
| Recommended PR title | `feat: Answer 019, how do I reach more potential customers?` |
| Pull request | [#36](https://github.com/martindubreuil13-byte/mba-landing/pull/36) |

## What changes

- **New Answer** at `/answers/how-to-reach-more-potential-customers`, built on the Answer 018 pattern: `content.ts`, `layout.tsx`, server-rendered `page.tsx`, `approved-article.md`, `content.test.tsx`, `CopyLinkButton.tsx` (a copy of 018's), plus `diagrams.tsx`.
- **Three diagrams** in plain HTML and CSS with fine SVG lines hidden from assistive technology: distribution (follower-based versus interest-based), connected touchpoints (an illustrative journey), and The Three Dimensions of Reach (three equal circles joined to a centre, with the full text in a list beneath).
- **Readability:** 19px body on a laptop (18px on phones), 1.7 line height, 736px column, regular-weight section headings, contrast of at least 7.8:1 for every text colour, short paragraphs closer together than longer ones, 44px touch areas on the share and "Explore / About" links.
- **Registrations:** `app/lib/knowledge/answers.ts` (019 featured, 018 no longer featured), `app/sitemap-data.ts`, `app/lib/pick-my-brain/content.ts` (twelve natural-language questions), `app/llms.txt/route.ts` (one line), `app/lib/publications/related-index.ts` (guarded by its own test).
- **Five reciprocal links** (one sentence or card each): `/thinking/how-to-define-your-ideal-customer`, `/answers/how-do-i-define-my-ideal-customer-profile` (a Related card), `/answers/how-to-start-a-restaurant-consulting-business`, `/answers/can-i-start-a-business-without-risking-my-financial-future`, `/thinking/the-being-economy`. None of these has an approved-text test.
- **Documentation:** the V2.0 record, this handover, two screenshots in [answer-019/](answer-019/).
- **Not changed:** `robots.txt` and every crawler policy, dependencies, database, APIs, admin, navigation, other pages.

## Files

Created, in `app/answers/how-to-reach-more-potential-customers/`: `approved-article.md`, `content.ts`, `content.test.tsx`, `CopyLinkButton.tsx`, `diagrams.tsx`, `layout.tsx`, `page.tsx`.

Modified: the five reciprocal pages above (`can-i-start…/content.ts`, `how-do-i-define…/page.tsx`, `how-to-start-a-restaurant…/content.ts`, `how-to-define-your-ideal-customer/page.tsx`, `the-being-economy/page.tsx`), `app/lib/knowledge/answers.ts`, `app/lib/pick-my-brain/content.ts`, `app/lib/publications/related-index.ts`, `app/llms.txt/route.ts`, `app/sitemap-data.ts`, `docs/website-architecture-v2.md`.

## Editorial integrity

`content.test.tsx` rebuilds the article from `content.ts` and fails if it differs from `approved-article.md` by one character (link markup aside; the framework and the two diagram lists are serialized as their own words). After approval, only diagram lists and captions were added to the approved text; the lead-in sentences of the distribution diagram are the approved sentences, verbatim. The "economy of interest" sentence has no disclaimer after it, as instructed; the end note covers the conceptual nature of the framework.

## SEO, AEO and GEO

- Title "How do I reach more potential customers?" (absolute, no site suffix, as 018); the supplied meta description; canonical `https://modernbusinessarchitect.com/answers/how-to-reach-more-potential-customers`; Open Graph `article` with published and modified 2026-12-22 and the shared site image.
- `Article` (the abstract is the opening sentence) and `BreadcrumbList`, using the existing Martin Dubreuil person and business entities; `PageStructuredData` as 018. No new entity, no experimental markup.
- One H1; H2 per section; H3 for the framework and the illustration; H4 for the three dimension names. The framework, both other diagrams and the pull quotes are text in the server HTML.
- Platform behaviour is described only as far as official sources support it (checked 2026-12-22: TikTok, Instagram, YouTube, a 2016 LinkedIn Engineering post, Meta's 2023 newsroom page). No platform percentages are quoted.

## Validation (local)

| Check | Result |
|---|---|
| `SCHEDULING_DB_TESTS=0 npm test` | 147 files passed, 5 skipped; 1,733 tests passed, 110 skipped |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors, 37 warnings (same count as `main`) |
| `npm run build` | passed, new route listed |
| Rendered HTML (local production build) | one H1, metadata and JSON-LD as above, all links resolve (local 200; the resource and external sources checked on the live web), no `noindex` beyond the standard non-production tag |
| Browser, 320 / 375 / 390 / 430 / 768 / 1280 / 1440 / 1920 | no horizontal scroll, no clipped or sub-13px diagram text, no console errors |
| Release checks | recorded at the end of this file |

Screenshots: [desktop framework](answer-019/desktop-framework.png), [mobile framework](answer-019/mobile-framework.png).

## Production baseline and rollback

Recorded after Phase 04.06: live `530c5a0` / `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L`; this is also the rollback. No schema, data or environment change. Claude Code had no Vercel access: confirm what is live and `autoAssignCustomDomains=false` before merging.

## Production verification checklist

- [x] The article URL: one H1, canonical, structured data, no unintended `noindex`, desktop and phone rendering, the three diagrams.
- [x] `/answers` lists 019 first, featured; 018 listed, not featured.
- [x] All links in the article, and the five reciprocal links on their pages.
- [x] The sitemap contains the new URL and `llms.txt` lists it. No Pick My Brain search is needed (a logged search needs Martin's approval); the record is unit-tested.

## Limitations

- LinkedIn's source is dated 2016 and Instagram's 2023; the TikTok, YouTube and Meta pages show no publication date. The article says platforms differ and change.
- The publication date is 2026-12-22: update `PUBLISHED`, `MODIFIED`, the label and the registry date if release slips.
- No real Safari, physical devices or screen readers; not every section was inspected on every device.
- `/resources/build-the-bridge-first` is database-driven: confirmed public and in the production sitemap on 2026-12-22.
- No unrelated changes: the diff against `origin/main` contains only the files listed above.

## Release checks (branch tip before this record, `545b4af`; application `483cb52`)

| Check | Result |
|---|---|
| `npm run release:check`, clean local clone of the committed branch (`origin/main` set to `1cf2bd5`) | passed: 224 production route files, three admin tabs |
| GitHub `Release checks` on the pushed branch | passed, [run 50981829919](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/50981829919) |
| Vercel previews | `mba-site` and `mba-landing` both success (sign-in required) |

This record is a later documentation-only commit. The pull request's final commit carries its own `Release checks` run, recorded in the pull request.

## Merge and promotion

The owner merges the pull request manually through GitHub. A push to `main` creates a production-target Vercel build that stays **staged** only while the project setting `autoAssignCustomDomains` is `false` ([WORKFLOW.md](../WORKFLOW.md#6-staged-vercel-deployments-and-explicit-promotion)); it was recorded `false` after the Phase 04.06 promotion, but Claude Code has no Vercel access and could not re-confirm it. Check it before and after the merge, then promote only the verified deployment. After promotion, run the production-backed checks above and record the outcome here.
