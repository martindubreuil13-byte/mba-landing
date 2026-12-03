# Phase 02 production release handover

## Execution status — 2026-12-03

The owner separately approved the merge of PR #16 and promotion of the Ready production build. Phase 02 is now live at `671d848cd72ddef2f0322bbd0c4187384f9c8295`, deployment `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne` (Ready / Current). `autoAssignCustomDomains=false` was restored and visibly confirmed. Rollback is Phase 01 deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ` at `0d455c7`.

Targeted production smoke tests passed. The owner accepted the recorded verification limitations for this frontend-only release before promotion; the [V2.0 release record](../website-architecture-v2.md#phase-02-production-release--2026-12-03) lists the checks and outstanding limitations. On 2026-12-03 the owner personally tested production on desktop and mobile, confirmed that everything looks good and works, approved documentation PR #17, and requested formal closure. **Phase 02 is accepted and formally closed; the assignment is concluded. No further production promotion is required. Do not begin Phase 03.**

The original handover below is retained as the historical execution brief; it is not a new authorization. The owner separately approved merging documentation PR #17 on 2026-12-03.

For Codex. Prepared by Claude Code on 2026-12-03. Read [AGENTS.md](../../AGENTS.md), [WORKFLOW.md](../WORKFLOW.md) (sections 5 to 7), [DEPLOY.md](../../DEPLOY.md) and the [V2.0 record](../website-architecture-v2.md).

## Assignment

Execute the controlled production release of Website Architecture V2.0, Phase 02 (navigation clustering). No application changes. **Do not begin Phase 03.**

## Owner decisions (2026-12-03)

- "The Phase 02 visual preview is approved as it currently stands."
- Keep the text "MBA" logo. "Do not crop, modify or adapt the original logo asset." A navigation-specific logo is in the Phase 07 backlog and does not block this release.
- Codex is to execute the controlled production release.

This document is not an approval to run any particular command. Under AGENTS.md rule 3, get Martin's explicit approval in your own session for the merge, for the promotion, and for any rollback. Pushing a branch is also a stop point. Who runs the promotion follows WORKFLOW.md section 6 and your session's rules.

## Release candidate

| | |
|---|---|
| Repository | `martindubreuil13-byte/mba-landing` |
| Branch | `feat/navigation-clustering` |
| Approved head | `3d85db7e05f3f65a1fa38dba9aa4f35d9d42488f` (local and `origin` matched) |
| Application code | `94648f6fe62e970b58d9bf8d2eeffe276f489200`; the head commit changes only the V2.0 document |
| Base | `origin/main` `823101f0e0b71110c20a773a9cda5769509db924`; candidate 2 ahead, 0 behind |
| Pull request | None open. Open one from the branch into `main` |

If either hash differs, stop and tell Martin. Merge `feat/navigation-clustering` only: the branch carrying this handover is documentation on top of it and is not the release candidate.

### Scope

16 files: the navigation (`Navigation.tsx`, new `DesktopNavigation.tsx` and `navigation-structure.ts`), an anchor id or scroll offset in `PickMyBrain.tsx` and `app/work/page.tsx`, three test files, the V2.0 document and seven screenshots.

No changes to dependencies, migrations, environment variables, cron, API routes, admin, `public/`, route manifest, or build, CI and deployment configuration.

### Checks already run on `3d85db7`

- GitHub `verify`: passed ([run 47084588867](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47084588867)). Vercel statuses for `mba-site` and `mba-landing`: success.
- `npm run release:check`: passed (222 production route files, three admin tabs).
- Local, on the same application code: tests with database tests off 1,622 passed, 110 skipped; `tsc` clean; lint 0 errors, 41 existing warnings; production build passed; 221 headless Chrome checks passed.

**Not tested:** Safari, Firefox, physical touch devices, screen readers, the `/resources` index (needs a database). No agent has inspected the hosted preview.

## Production state: verify before anything else

Taken from the release record. Claude Code has no Vercel access and did **not** verify it today.

| | |
|---|---|
| Vercel project | `mba-site`, `prj_XDFxc5oBVQXeqC29VsGSmPNKms1P`, team `team_xkjfMQVPT7NitvHLzx4zA8vh` (`mba-landing` is a second project, not production) |
| Expected live | Phase 01, commit `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5`, deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ` |
| Rollback target | That deployment, once confirmed live. Phase 02 has no schema change |
| `main` versus live | `823101f` adds only the Phase 01 release documentation (PR #15). The expected live commit is an ancestor of the candidate |

If the live deployment is different or its commit is unknown, stop and reconcile before shipping.

## Procedure

Follow WORKFLOW.md section 6 and DEPLOY.md. In outline, from your own clean workspace (never `mba-site`, the legacy release checkout or an archived workspace):

1. Fetch; confirm the hashes above. Confirm the live deployment and that `autoAssignCustomDomains` is `false`. Record both.
2. Run `npm run release:check` with full history. Open the pull request and wait for `verify`.
3. Ask Martin to approve the merge. Merge with an expected-head check.
4. When the production-target build of the merge commit is ready: confirm `autoAssignCustomDomains` is still `false`, the build is staged and the live deployment is unchanged. Verify the staged build.
5. Ask Martin to approve promotion, naming the commit, deployment ID, previous known-good deployment and checks done.
6. After promotion, set `autoAssignCustomDomains` back to `false` if needed, confirm it, and confirm the canonical domain points to the promoted deployment.
7. Verify live, then record the release.

## Verification, staged and live

Navigation:

- Desktop, at 1024px and 1280px: Architecture, Knowledge, Library, About and Let's Talk, no overlap; the "MBA" logo goes Home; submenus open by hover and click and close with Escape.
- Destinations: `/answers/what-is-business-architecture`, `/work#why-heading`, `/work`, `/cases`, `/answers`, `/thinking`, `/answers#pick-my-brain`, `/publications`, `/resources`, `/martin`, `/lets-talk`.
- Both anchors land below the bar, including when chosen a second time.
- Mobile, 390px: menu opens with the current category expanded; close and Escape work; menu closes after following a link.
- Business Re-Architecture is **not** in the navigation; its footer link and `/business-rearchitecture` work, and the mobile bar there reads RE-ARCHITECTURE.
- `/resources` index shows real content (never verified for this release).
- With JavaScript disabled: desktop submenus open on hover; mobile has a native menu.
- No new console or runtime log errors.

Also complete the standard release checks in DEPLOY.md steps 5 and 6 (Publications, articles, booking page, admin authentication and sections, webhook and cron authentication, recovery heartbeat, provider connections, webhook health). Make no booking, form submission, payment or email send.

Known, not blockers: `/thinking` scrolls sideways by 12px at 320px (present before Phase 01); other items are listed in the V2.0 record.

## After release

- Record commit, deployment ID, previous known-good deployment, `autoAssignCustomDomains` before and after, and checks in the V2.0 record. Build that change on the `docs/phase-02-release-handover` branch, which holds this handover and the Phase 07 backlog entry, and open its pull request only **after** Phase 02 has merged, using a merge commit as before. It needs its own approvals.
- Martin personally tests and accepts the release. Do not mark it accepted on his behalf.
- Stop. Phase 03 is not authorized.
