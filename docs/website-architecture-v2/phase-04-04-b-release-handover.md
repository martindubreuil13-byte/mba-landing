# Release handover: Phase 04.04-B, Library discovery architecture

For Codex. Prepared by Claude Code on 2026-12-06. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md#phase-0404-library-discoverability).

## Assignment

Take Phase 04.04-B (publish once, discover everywhere) through the controlled production release. The owner reviewed the local implementation and approved it for release preparation on 2026-12-06, including the Napkin Principle search questions. **Codex manages the production release. Do not start Phase 04.04-C or Phase 04.05.**

This document authorizes nothing by itself. The owner's instruction when it was written was "Do not merge or deploy." Get Martin's explicit approval in your own session for the merge, the promotion, any rollback and any production write.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/library-discovery-architecture` |
| Application commit | `dbb4e819862530286b1dfb28fa8d42f494a3eff8` |
| Documentation commit | `277a173027d7900e49d1271d0329a49e6cb20d9c` (owner approval, Step A audit); this handover follows it on the branch tip |
| Branch tip | documentation only after `dbb4e81`; confirm `git diff dbb4e81 origin/feat/library-discovery-architecture -- . ':!docs'` is empty |
| Repository baseline | `origin/main` `3ad18949857b8261eda9779f0916f8ec8c1a5dc4`, the application commit's parent |
| Pull request | not opened |
| Recommended PR title | `feat: publish once, discover everywhere for the Library (04.04-B)` |

If `main` has moved, or the diff exceeds the scope below, stop and tell Martin.

## Behaviour

- **One registry of interactive tools** ([tools.ts](../../app/lib/library/tools.ts)): Reality Check, Napkin Principle, The Monday Experiment, in Library order. The Library page, Pick My Brain, the sitemap and `llms.txt` read it. A tool without its own card gets a plain fallback card.
- **One shared catalogue** ([catalogue.ts](../../app/lib/library/catalogue.ts)) of published resources and books (the existing public reads), used by Pick My Brain and `llms.txt`.
- **Pick My Brain:** books indexed automatically (type "Book", "Read →" button, canonical `/publications/…` link); the Napkin Principle has a record with the three owner-approved questions:
  - How many sales does my business need to survive?
  - How can I calculate the break-even point of my business idea?
  - How do I know if my business idea makes financial sense?
- **Sitemap:** tool addresses from the registry (adds Reality Check and the Napkin Principle); duplicates removed.
- **`llms.txt`:** existing text kept; a generated Library section (Interactive tools, Guides, Worksheets and templates, More resources, Books; empty headings omitted), absolute canonical addresses, no claim about indexing, ranking or citation.

## Discovery matrix (before → after)

| Item | Library or Publications page | Pick My Brain | Sitemap | `llms.txt` |
|---|---|---|---|---|
| Reality Check | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ | ❌ → ✅ |
| Napkin Principle | ✅ → ✅ | ❌ → ✅ | ❌ → ✅ | ❌ → ✅ |
| The Monday Experiment | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ |
| Five guides | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ |
| Worksheet | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ |
| Three books | ✅ → ✅ | ❌ → ✅ | ✅ → ✅ | ❌ → ✅ |

## Caching and failure behaviour

- Pick My Brain and `llms.txt` read one in-memory copy per server instance, refreshed after **5 minutes** (`CACHE_TTL_MS`). The sitemap and all pages read the database on every request, as before.
- **Access control:** the copy is imported by exactly two modules (Pick My Brain's index and the `llms.txt` route; a test fails otherwise). It holds the rows the public Library already reads (published, not archived). Output is only title, short description and canonical link; never file path, file name, download or form address, token or admin address (tested). Resource pages, downloads, forms and consent read the database directly, so unpublishing takes effect there immediately.
- **Stale metadata:** an unpublished title can stay in search and `llms.txt` for up to five minutes per instance; its link then shows the normal not-found page. **During a database outage** the last good copy is kept and retried every 30 seconds, so a title unpublished during an outage can stay listed until the database answers; an instance that started during the outage lists only the tools. Errors are logged as `Library catalogue: failed to load …`.
- **Non-production:** with no production flag (previews, local), `llms.txt` lists only the fixed tools and reads no database, matching the sitemap's existing behaviour.
- `llms.txt` is now dynamic (`force-dynamic`): the build reads no database. It sends no `Cache-Control`, so Vercel does not cache it at the edge unless you set otherwise.

## Scope

| File | Change |
|---|---|
| `app/lib/library/tools.ts` | new: tool registry |
| `app/lib/library/catalogue.ts` | new: shared cached catalogue (server-only) |
| `app/lib/library/discovery.ts` | new: pure functions for search records and the `llms.txt` section |
| `app/lib/library/discovery.test.tsx`, `discovery.future-tool.test.tsx` | new: 20 tests |
| `app/components/resources/LibraryToolCard.tsx` | new: fallback tool card |
| `app/lib/pick-my-brain/content.ts` | tool records come from the registry; `Book` type added |
| `app/lib/pick-my-brain/index.ts` | index from the catalogue; rebuilt only when the catalogue refreshed |
| `app/sitemap-data.ts` | tools from the registry; duplicate guard |
| `app/llms.txt/route.ts` | dynamic; Library section generated |
| `app/resources/page.tsx` | tool cards ordered from the registry; same cards and look |
| `app/life/page.test.tsx` | only awaits the now-async `llms.txt` and mocks the publications read |

No changes to database, migrations, admin, acquisition forms, consent, email, downloads, search logging, navigation, footer, tool pages, visual design, URLs, editorial content, dependencies, environment variables or cron. The pre-existing duplicate `/work` Pick My Brain records are untouched.

## Verification

On the branch tip `277a173` (fresh clone from GitHub, Node 22):

| Check | Result |
|---|---|
| GitHub `Release checks` | passed, [run 47644085777](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47644085777) |
| `npm run release:check` | passed: 224 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test` | 1,708 passed, 110 skipped (145 files passed, 5 skipped) |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors, 37 warnings, none in changed files |
| `npm run build` | passed; `/llms.txt` is dynamic; checkout clean afterwards |

Ranking regression, rerun after the approved wording (old `main` index against new, 215 queries: every title and search question in the static index plus the Napkin questions): the first result is unchanged for every query except the Napkin Principle's own six (title, three approved questions, two earlier ones), which previously found nothing and now return `/resources/napkin-principle`. With resources and books in the fixture index the three approved questions also return the Napkin Principle first. Earlier full run (217 queries with books): adding the books changes the lower results of five queries, two of them to add the relevant book. No production searches were made.

Earlier local check in production mode against a read-only stand-in database: `llms.txt` valid plain text with the Library section; sitemap 69 unique addresses; six `llms.txt` requests made two database reads.

## Preview deployments of `277a173`

| Project | Status | URL (Vercel sign-in required) |
|---|---|---|
| `mba-site` | success | <https://mba-site-p1une60yy-martindubreuil13-bytes-projects.vercel.app> |
| `mba-landing` | success | <https://mba-landing-1g0uzd4ur-martindubreuil13-bytes-projects.vercel.app> |

## Production baseline

| | |
|---|---|
| Live application | Phase 04.03, commit `c51d1e0c75879fde3f0011f07bccb0fea9b9bfe3` |
| Deployment | `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V` |
| `main` | `3ad1894`, documentation only (PR #27) on top of the live commit |
| Safeguard | `autoAssignCustomDomains=false` per the 04.03 record |

Claude Code had no Vercel access: **confirm in Vercel what is live and that `autoAssignCustomDomains=false` before merging.**

## Rollback reference

`c51d1e0` / `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V`, the live Phase 04.03 deployment. No schema, data or environment change, so rollback needs no database step. It restores the hand-written `llms.txt` and the old sitemap and search index.

## Production-backed checks Codex must perform

**Previews and local builds have no database and no production flag.** There, the Library section lists only the three tools, the sitemap shows only static entries, and Pick My Brain has no resources or books. Nothing below was observable by Claude Code, so it is untested against real data. Run it on the staged production build before promotion, and again live:

- [ ] `/llms.txt`: 200, `text/plain; charset=utf-8`; opening, Services and Discovery sections intact; Library section with Interactive tools (3), Guides (5), Worksheets and templates (1), Books (3), no More resources heading; every address absolute on the canonical domain and each listed once; no file path, `private/`, admin or form address.
- [ ] `/llms.txt` degrades gracefully: production logs show no `Library catalogue: failed to load` errors.
- [ ] `/sitemap.xml`: 69 unique URLs (67 before plus Reality Check and Napkin Principle), no duplicates, the nine Library resources and three books still present.
- [ ] `/resources` still All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1 in the same order; `/publications` still three books; one resource page and one book page unchanged.
- [ ] Pick My Brain on the staged or live site: **searches are logged to the production database, so get Martin's approval and keep it to a few queries.** Suggested: "The Napkin Principle" and one approved Napkin question (expect `/resources/napkin-principle`), one book title such as "How to Eat a Salami" (expect `/publications/…` with "Book" and "Read →"), "Is my business idea viable?" (still the Reality Check first), one Knowledge Hub question (unchanged).
- [ ] Freshness: the interval cannot be tested without changing production data, which is not authorized. Treat the five-minute interval and outage behaviour as covered by tests only. Optionally, after promotion, request `/llms.txt` twice a few minutes apart and check the database-read log volume is about one pair of queries per instance per interval.
- [ ] Knowledge Hub, `/life`, Reality Check and Napkin pages, `/lets-talk`, admin tabs open; no new error or fatal runtime logs.

## Release steps

1. Confirm what is live and that `autoAssignCustomDomains=false`.
2. Open the pull request; ask Martin to approve the merge.
3. Check the staged build with the list above.
4. Confirm the setting and domain mapping, then ask Martin to approve promotion.
5. After promotion, restore and confirm `autoAssignCustomDomains=false`, repeat the checks live, and record the release and the owner's acceptance.

## Remaining limitations

- Production-backed behaviour above not observed by any agent; database, cache refresh and outage behaviour tested only on an in-memory database.
- The cache is per server instance: instances refresh independently within the interval, and a restart clears it.
- Ranking: books shift lower results of five queries (inherent to adding records). No logged production searches were used.
- Not in this release (Phase 04.04-C or later, not authorized): resource share images, structured data corrections and title and description fixes; contextual editorial links; question hints for the other resources; the older public Vercel deployment `mba-landing.vercel.app`; Pick My Brain centralization (04.05); IndexNow submission.
- `llms.txt` is a convention, not a guarantee of indexing, ranking or citation; the file makes no such claim.
- Pre-existing, untouched: two records for `/work` in Pick My Brain; large cover images (about 2.3 MB and 1.5 MB).
- In the `mba-site` checkout, two untracked Phase 03A folders make `release:check` refuse there. Use a clean clone.


## Release execution — 2026-12-06

**CLOSED — LIVE — OWNER ACCEPTED.** The owner's new risk-proportionate protocol supersedes the repeated staged/live checks in this historical preparation document. [Production release record and standing policy](../website-architecture-v2.md#phase-0404-b-production-release--2026-12-06).

PR #28 merged approved head `26f050e` as `6d2f7f997a0939acade3e24f3a94bc33e8e8268e` after required checks. Exact staged production build `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn` passed one consolidated real-data validation: plain-text UTF-8 llms.txt with 12 canonical public Library items; 69 unique sitemap URLs; Library 9/3/5/1 and three Publications unchanged; three separately owner-approved logged Knowledge Hub searches correctly retrieved Napkin, the Salami book and the existing consulting Answer. No catalogue-load errors, console errors or material delays observed. No content/cache-freshness mutations or unrelated audits. Existing exact-candidate 1,708-test, guard, types/lint/build, ranking, cache/publication/access-control evidence reused.

Performed one controlled promotion of that exact build; confirmed Ready / Current on modernbusinessarchitect.com at `6d2f7f9`. `autoAssignCustomDomains=false` restored and confirmed. Rollback `c51d1e0` / `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V` remains Ready. No duplicate post-promotion application checks or searches.

All caching, outage, ranking and deferred-work limitations above remain. Owner explicitly accepted Phase 04.04-B on December 6, 2026: **CLOSED — LIVE — OWNER ACCEPTED**. Documentation PR #29 is authorized for completion and merge after required checks, followed by local main synchronization. No additional production validation, application changes or promotion. Preserve safeguards, rollback, branches and untracked folders. No Phase 04.04-C or 04.05.
