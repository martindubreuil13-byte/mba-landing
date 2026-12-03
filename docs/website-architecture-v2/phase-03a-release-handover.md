# Phase 03A release handover

For Codex. Prepared by Claude Code on 2026-12-03. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md#phase-03a-knowledge-hub).

## Assignment

Take Website Architecture V2.0, Phase 03A (Knowledge Hub and direct Knowledge navigation) through the controlled production release. **The owner has frozen the design. The only later application correction authorized is the static search coverage described below. Do not begin the Library phase.**

This document authorizes nothing by itself. The owner's instruction when it was written was "Do not merge into main or deploy to production." Under AGENTS.md rule 3, get Martin's explicit approval in your own session for the merge, for the promotion and for any rollback.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/knowledge-hub-foundation` |
| Application code | `45798084b5e7ca27dbe40b69eeb0423a6aea209d` |
| Original candidate | `f3c21723ce5df0185d41dfe75250df55a504d8e7`; subsequently extended only by the owner-approved static search correction, tests and release documentation |
| Base | `origin/main` `90c0649bd52918c76038863eacb84360be78a5aa`, contained in the branch, which was 0 behind |
| Pull request | [#18](https://github.com/martindubreuil13-byte/mba-landing/pull/18), awaiting separate merge approval |

If `main` has moved unexpectedly or changes exceed the approved scope, stop and tell Martin.

## Scope

28 files outside `docs/` compared with `main`:

- Pages: new `app/knowledge/`; `app/answers/page.tsx` and `app/thinking/page.tsx` rebuilt as server pages.
- Components: new `app/components/knowledge/` and `app/components/pick-my-brain/AskMartin.tsx`; `PickMyBrain.tsx`, `Footer.tsx` (no second search on the hub), `Navigation.tsx`, `navigation-structure.ts`, `app/globals.css`.
- Content lists moved to `app/lib/knowledge/`; `/knowledge` added to `app/sitemap-data.ts` and `app/llms.txt/route.ts`.
- `app/lib/publications/related-index.ts` (comment) and tests.
- `scripts/production-routes.json`: adds `app/knowledge/page.tsx`. This is a deliberate manifest advance (DEPLOY.md step 7).

No changes to API routes, admin, migrations, database, dependencies, lockfile, environment variables, cron, `public/`, or CI, build and deployment configuration.

## Checks on `4579808`

| Check | Result |
|---|---|
| GitHub `verify` | passed, [run 47121989732](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47121989732) |
| Vercel preview statuses | `mba-site` and `mba-landing` success; [mba-site preview](https://mba-site-f9s06u7iz-martindubreuil13-bytes-projects.vercel.app) (sign-in required) |
| `npm run release:check`, fresh clone | passed: 223 protected route files, three admin tabs |
| `SCHEDULING_DB_TESTS=0 npm test` | 1,645 passed, 110 skipped (139 files passed, 5 skipped) |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors, 37 warnings |
| `npm run build` | passed |
| Local browser regression, headless Chrome, stand-in database | 119 of 119 passed |

**Not tested:** Safari, Firefox, physical touch devices, screen readers, database integration tests, the real database or email service, and the hosted preview (no agent has inspected it).

## Known limitations

The owner approved correcting the inherited five-essay gap in the existing static index. PR #18 now includes those five records, complete Thinking coverage and natural-language retrieval tests; no search engine, backend or design changes. See the [verification record](../website-architecture-v2.md#phase-03a-approved-functional-verification--2026-12-03).

One explicitly authorized, labelled production test succeeded, was stored and was visible in the existing Safari admin interface. Record `9cb6f401-161d-4412-b36d-76883f3bd6c0` (`qzvx20261203`); seven original questions unchanged. Provider acceptance is confirmed (`email_sent=true`); inbox delivery remains independently unconfirmed. Retain the working submission feature and the labelled test record. No further submission is authorized.

Correction checks: 1,665 passed, 110 skipped; clean type check; lint 0 errors / 37 existing warnings. Build, release guard and final-head CI results belong in PR #18. Earlier browser checks used a stand-in database; previews still lack a database. Full cross-browser, physical-device and screen-reader verification remains outstanding. No release or owner production acceptance is implied.

Deferred, without implementation: redundant Pick My Brain sections (preserve legacy links), dialog typography/readability, admin question/perspective management, publication/attribution/marketing consent, editorial intelligence and lead management.

## Production state: verify before anything else

Taken from the release record. Claude Code has no Vercel access and did **not** verify it.

| | |
|---|---|
| Vercel project | `mba-site`, `prj_XDFxc5oBVQXeqC29VsGSmPNKms1P`, team `team_xkjfMQVPT7NitvHLzx4zA8vh` (`mba-landing` is a second project, not production) |
| Expected live | Phase 02, merge `671d848cd72ddef2f0322bbd0c4187384f9c8295`, deployment `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne` |
| Rollback target | That deployment, once confirmed live. Phase 03A has no schema change |
| `main` versus live | `90c0649` adds only Phase 02 documentation. The expected live commit is an ancestor of the candidate |

If the live deployment differs or its commit is unknown, stop and reconcile before shipping.

## Deployment instructions

From your own clean workspace (never `mba-site`, the legacy release checkout or an archived workspace):

1. `git fetch origin`; confirm the commits above. Confirm the live deployment and that `autoAssignCustomDomains` is `false`. Record both. If it is `true` or unreadable, do not merge.
2. In a clean checkout of the branch with full history, run `npm run release:check`. Open the pull request and wait for `verify` on the head.
3. Ask Martin to approve the merge. Merge with an expected-head check; never push to `main`.
4. The push to `main` creates a production-target build. When it is Ready, confirm `autoAssignCustomDomains` is still `false`, the build is staged and the live domain is unchanged. Verify the staged build (below).
5. Ask Martin to approve promotion, naming the commit, deployment ID, previous known-good deployment and the checks done.
6. Promote only that build. Set `autoAssignCustomDomains` back to `false` if promotion re-enabled it, confirm it, and confirm `modernbusinessarchitect.com` points at the promoted deployment.
7. Verify live, then record the release.

No migration, environment variable or configuration step is needed.

## Verification, staged and live

A staged production build uses the production database: **a search there writes a search log row, and a question submission stores a real question and emails Martin.** One or two searches are reasonable; **send no question without Martin's explicit approval.**

- `/knowledge`: matches the [approved screenshot](phase-03a/art-direction/hub-desktop-1440x900.jpg) at 1440px and the [mobile view](phase-03a/art-direction/hub-mobile-390-full.jpg) at 390px; no sideways scroll; footer follows, with no second search block.
- Portals reach `/answers` and `/thinking` at the top of the page.
- A search returns results; a nonsense search shows "I haven't answered that properly yet. Why not ask me directly?" and the dialog opens holding the query, with the approved wording. Close it without sending.
- `/answers` and `/thinking`: latest piece featured, all 18 and 14 listed; Pick My Brain present above the footer; the invitation opens the dialog.
- Deep links: `/answers#pick-my-brain`, `/work#why-heading`, `/knowledge#ask`.
- Navigation at 1440px, 1024px and 390px: Knowledge is a direct link with no chevron; Architecture and Library still open; Knowledge is highlighted on the hub, both sections and their articles, except the Business Architecture answer, which highlights Architecture.
- With JavaScript disabled: Knowledge is a direct link, including in the small-screen menu; both archives are fully listed.
- `/sitemap.xml` and `/llms.txt` include `/knowledge`. A sample of article URLs returns 200 with unchanged content.
- No new console or runtime log errors.

Then the standard release checks in DEPLOY.md steps 5 and 6 (Publications, booking page, admin authentication and sections including Pick My Brain, webhook and cron authentication, recovery heartbeat, provider connections, webhook health). Make no booking, payment or mail send.

## Rollback

WORKFLOW.md section 7. With Martin's approval, roll back to the confirmed previous deployment, re-disable automatic domain assignment and verify the domain. The old Knowledge submenu returns with it; `/knowledge` would then be a 404.

## After release

Record commit, deployment ID, previous known-good deployment, `autoAssignCustomDomains` before and after, and checks in the V2.0 record, through a documentation branch and pull request with its own approvals. Martin tests and accepts the release personally; never record acceptance on Martin's behalf. Then stop: the Library phase is not authorized.
