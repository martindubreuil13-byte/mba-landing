# Release handover: Phase 04.05, Pick My Brain centralization

For Codex. Prepared by Claude Code on 2026-12-07. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) and the [V2.0 record](../website-architecture-v2.md#phase-0405-pick-my-brain-centralization). Standing risk-proportionate protocol applies.

## Assignment

Release Phase 04.05. The owner approved the visual direction and the "Ask me directly" refinement, and authorized release preparation. **Do not start Phase 04.06.** This document authorizes nothing: get Martin's explicit approval in your own session for the merge, promotion, any rollback, any production write and any logged search or submitted question.

## Release candidate

| | |
|---|---|
| Repository / branch | `martindubreuil13-byte/mba-landing`, `feat/pick-my-brain-centralization` |
| Application commit | `2f5725560325368439243dcf50a584fd95b2c5fd`; later commits are documentation only: confirm `git diff <application commit> origin/feat/pick-my-brain-centralization -- . ':!docs'` is empty |
| Baseline | `origin/main` `d05ca63` (Phase 04.04-C/D closed) |
| Recommended PR title | `feat: one Pick My Brain, on the Knowledge Hub (04.05)` |

## What changes

- The full Pick My Brain block above the footer (every page except `/`, `/life` and `/knowledge`) is replaced by a compact invitation linking to `/knowledge#pick-my-brain`. It keeps `id="pick-my-brain"`, so `/answers#pick-my-brain` and similar old links still land on it.
- Pages without their own question action get "Ask me directly" in the invitation, opening the existing private Ask dialog (mounted by the footer on those pages only). `/answers` and `/thinking` keep their own and get none from the footer.
- Files: `app/components/Footer.tsx`, `app/components/pick-my-brain/PickMyBrainInvitation.tsx` (new), `app/knowledge/knowledge.test.tsx`.
- Not changed: the Knowledge Hub and its search, `PickMyBrain.tsx`, ranking, index, logging, click tracking, the Ask submission and its API, database, admin, navigation, URLs, editorial pages, dependencies.

## Evidence

- Local: 1,727 tests passed, 110 skipped; types clean; lint clean on changed files; production build passed. Chrome desktop and mobile: anchors, invitation, hub search visible after the link, one question action and one dialog per page, dialog opens with the privacy wording; no console errors or sideways scroll. Screenshots in [phase-04-05/](phase-04-05/). Nothing submitted, no search run.
- Reused, logic unchanged: search ranking, discovery, caching and access-control evidence from Phases 04.04-B and C/D.
- Release checks: recorded at the end of this file.

## Production baseline and rollback

Live: Phase 04.04-C/D, `184a292` / `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`; this is also the rollback. No schema, data or environment change. Claude Code had no Vercel access: confirm what is live and `autoAssignCustomDomains=false` before merging.

## Production-backed checks still required (one pass on the staged build)

- [ ] `/answers`, `/thinking`, one answer, one essay, `/resources`, `/work` at desktop and phone width: invitation above the footer, no search box; "Ask me directly" only where the page has no own action; no console errors.
- [ ] `/answers#pick-my-brain` lands on the invitation; its link opens `/knowledge#pick-my-brain` with the search visible.
- [ ] On an answer page, "Ask me directly" opens the dialog. **Do not submit** unless Martin approves one test question (it emails Martin and stores a row).
- [ ] Knowledge Hub search unchanged. A logged search only with Martin's approval; not needed, the code is unchanged.

## Limitations

- No real Safari, physical devices or screen readers. No question was submitted and no search run in any environment by Claude Code.
- Fewer searches and questions may come from article pages; the Pick My Brain admin report will show the effect.
- `PickMyBrain.tsx` still contains its now unused "site" layout; removal deferred to a clean-up.

## Release checks (tip `5992fdb`, application `2f57255`)

| Check | Result |
|---|---|
| `npm run release:check`, clean local clone of the pushed tip (`origin/main` set to `d05ca63`) | passed: 224 production route files, three admin tabs |
| GitHub `Release checks` | passed, [run 47768354923](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47768354923) |
| Vercel previews | `mba-site` and `mba-landing` success (sign-in required) |
