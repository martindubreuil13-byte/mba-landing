# Website Architecture V2.0

Shared project memory for Claude Code and Codex. Read it before any V2.0 work and update it in the same pull request as the work. Development rules are in [AGENTS.md](../AGENTS.md); procedure is in [WORKFLOW.md](WORKFLOW.md).

An incremental evolution of the existing website, not a rebuild. It aims to improve visual identity, navigation, information architecture, content discoverability and visitor experience, in small releases. **Each release is implemented, tested, deployed and personally accepted by the owner before the next one starts.** One objective, one controlled change, one release, one acceptance.

## Status

| | |
|---|---|
| Current release | Phase 01, navigation shell, on `feat/nav-shell-visual-identity` |
| State | Owner approved the preview and authorized release. **Promoted and verified in production on 2026-12-03; awaiting owner production validation.** |
| Next authorized assignment | **None beyond Phase 01.** Do not start Phase 02 without a new brief |

## Roadmap

| Phase | Scope | State |
|---|---|---|
| 00 | Baseline and targeted audit | Accepted 2026-12-03 |
| 01 | Navigation visual identity | Live; awaiting owner production validation |
| 02 | Navigation interaction and information clustering | Not authorized |
| 03 | Knowledge Hub | Not authorized |
| 04 | Library | Not authorized |
| 05 | Academy | Not authorized |
| 06 | Business Architecture and commercial journey | Not authorized |
| 07 | Visual harmonization and homepage alignment | Not authorized |

### Target navigation (destination, not authorization to build it)

| Destination | Contents | Suggested icon metaphor |
|---|---|---|
| Architecture | Business Architecture, My Approach, Work With Me | drafting compass |
| Knowledge | Questions & Answers, Thinking, Pick My Brain, Ask a Question | brain |
| Library | Books & Guides, Free Resources & Tools | books |
| Academy | Modern Entrepreneurship, AI Academy | graduation cap |
| About | My Story, Philosophy, Manifesto | fingerprint |

Permanent commercial call to action: **Let's Talk**. Some destinations do not exist yet: no placeholders, dead links or new functionality until a phase authorizes them.

## Scope boundaries

Do not modify: the admin panel, backend architecture or APIs, database or its configuration, authentication, existing integrations, payment or commercial functionality, existing content URLs, existing editorial content, or deployment and security configuration. No new dependencies without explicit approval. Reuse existing components, libraries and colours. No opportunistic refactoring or unrelated fixes.

## Visual benchmark

A premium, architectural visual language: contemporary editorial design with an elegant digital interface. Not a SaaS dashboard.

- Colours: ivory `#f5f1ed`, oxblood `#6b1f1f`, ink `#1a1816`. The code has no named tokens for these; use these exact values, never near-duplicates.
- Minimal horizontal navigation led by fine-line Lucide icons (20px, stroke 1.25) with discreet, readable uppercase labels.
- Generous space, strong alignment, restrained hover and active states, visible focus states.
- The text "MBA" logo is retained. A permanently visible Let's Talk button.
- No unnecessary gradients, shadows, decoration or animation.

## Phase 00 findings (baseline `34be4b2`, 2026-12-03)

- Public navigation is one component, [Navigation.tsx](../app/components/Navigation.tsx), imported by each page. `/transition`, `/book`, the admin and the 404 page do not use it.
- Primary destinations: Home, Work, Martin, Cases, Thinking, Publications, Let's Talk. Answers, Free Resources and Business Re-Architecture are linked from the footer only.
- Active state is a path prefix match (exact for `/`), exposed with `aria-current`.
- Two tests read the component's source: `app/lib/publications/publications.guards.test.ts` and `app/business-rearchitecture/content.test.ts`.
- The mobile menu's Close button was covered by the top bar, Escape did nothing, the page behind still scrolled and focus did not move. Fixed in Phase 01.

## Phase 01 decisions

| Item | Icon |
|---|---|
| Home | `House` |
| Work | `DraftingCompass` |
| Martin | `Fingerprint` |
| Cases | `FolderOpen` |
| Thinking | `PenLine` (the brain is reserved for Knowledge) |
| Publications | `LibraryBig` |
| Let's Talk | none: solid oxblood button |

- All destinations and labels are unchanged, Home included.
- Solid ivory bar, 64px high, so no page layout changed.
- Horizontal navigation from **1024px** (previously 768px, where icons and button were cramped). Below that: logo, current section, Let's Talk and a Menu button. The section name is hidden below 375px.
- The menu opens beneath the bar; the same button closes it. Escape closes it, focus moves in and is restored, Tab stays within the navigation (and the analytics consent banner if shown), page scroll is locked, and it closes on navigation or when widened past 1024px.
- Answers and Resources pages now name their section in the bar instead of "HOME".

### Verification (local, 2026-12-03)

- Release guard passed. Tests (database tests off): 1,603 passed, 110 skipped. `tsc` clean. Lint: 0 errors, 41 warnings, the same count as the baseline. Production build passed.
- 98 browser checks in headless Chrome against a local production build with no credentials, at 320, 360, 374, 375, 390, 768, 1023, 1024, 1280 and 1440px: layout, links, logo, button, current page, section labels, hover, focus, keyboard, menu behaviour, consent banner. All passed, with the 320px exception listed under outstanding issues. The browser script is not committed.
- [Navigation.test.tsx](../app/components/Navigation.test.tsx) covers destinations, order, current page and section labels. Menu behaviour has no automated test in the repository.
- Not verified: Safari, Firefox, physical touch devices, screen readers, and the `/resources` index (needs a database).

### CI and preview

Code commit `139119a`: GitHub `verify` passed. Vercel preview built for [mba-site](https://mba-site-db242oz3i-martindubreuil13-bytes-projects.vercel.app) (Vercel sign-in required) and `mba-landing`. The hosted preview has not been inspected by an agent. Later commits on the branch that change only documentation do not change the application.

Screenshots:

- [Desktop homepage](website-architecture-v2/phase-01/desktop-home.png)
- [Desktop internal page](website-architecture-v2/phase-01/desktop-internal.png)
- [Tablet](website-architecture-v2/phase-01/tablet.png)
- [Mobile, menu closed](website-architecture-v2/phase-01/mobile-closed.png)
- [Mobile, menu open](website-architecture-v2/phase-01/mobile-open.png)

## Production baseline

- Last accepted release: PR #13, merge `34be4b22e781a2e3ecf99ac434b7980b71ae8c6c` (an Answer article), accepted by the owner. The article and main public routes responded on `modernbusinessarchitect.com` on 2026-12-03.
- Phase 01 live deployment: `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ`, merge `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` ([PR #14](https://github.com/martindubreuil13-byte/mba-landing/pull/14)), [deployment URL](https://mba-site-cz5zwsdmz-martindubreuil13-bytes-projects.vercel.app). Vercel shows **Ready / Current** on `modernbusinessarchitect.com`.
- Rollback target recorded before release: `dpl_h6oRdzAqU9QC3E3CdfJr1s7bWt1m`, commit `34be4b22e781a2e3ecf99ac434b7980b71ae8c6c`, [rollback deployment](https://mba-site-1rmye144x-martindubreuil13-bytes-projects.vercel.app).
- `autoAssignCustomDomains=false` visibly confirmed before merge, after merge while staged, before promotion, and after promotion/restoration. Domain stayed on the rollback target until explicit promotion. No environment variables, feature flags, backend, admin, database, provider configuration or infrastructure were changed; only the authorized deployment safeguard was restored.
- Merging and promoting each need the owner's explicit approval.

## Release log

| Phase | Branch | Merge commit | Deployment | Accepted |
|---|---|---|---|---|
| 01 | `feat/nav-shell-visual-identity` (approved head `70cfec6`, code `139119a`) | `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` — PR #14 | `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ` — Ready / Current | Owner production validation pending |

## Phase 01 production release — 2026-12-03

The owner reviewed the preview, accepted the current visual direction as an architectural foundation rather than the final aesthetic, and explicitly authorized PR creation, merge, production promotion, safeguards, targeted verification and this shared record. No additional development was performed. Phase 01 remains open until the owner personally validates production; Phase 02 is not authorized.

### Release checks

- GitHub main and live production matched the expected baseline `34be4b2`; approved branch head matched `70cfec6230a8afa8bc57705509cbb15692eec5b8`, two commits ahead with no divergence. The application implementation is `139119a`; the other commit changed documentation only.
- Reviewed scope: Navigation.tsx, its test, AGENTS.md continuity pointer, V2 documentation and screenshots. No unrelated changes. The existing local checkout was clean and was not used as a deployment source.
- Required PR `verify` passed in [run 47071489516](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47071489516): release guard, tests, types, lint and production build. `Vercel – mba-site` passed at the approved head. Claude's local verification above was not repeated.
- PR #14 merged through GitHub with an expected-head check; no direct push to main. The production-target build of the merge commit was Ready before promotion; its homepage/navigation and Publications page were checked while staged.

### Targeted live verification

- Desktop at 1280px and the 1024px boundary: approved icon navigation, unchanged destinations/order, correct active state, visible Let's Talk CTA and no navigation overlap.
- Mobile at 390px: menu open/close, initial focus, backward Tab staying within navigation, Escape closing and restoring focus, document scroll locking/restoration, menu closing after following Publications, and section labels all passed.
- At 320px the resource page/navigation had no horizontal overflow and the CTA remained visible. Opening the menu at 1023px and widening to 1024px closed it and restored document scrolling.
- Followed desktop Work, mobile Publications, the permanent Let's Talk CTA, and a Resources-index link to Architect Your Consulting Practice. Intended pages rendered with correct headings; the representative resource cover had no broken image.
- All 15 sampled endpoints returned HTTP 200: Home, Work, Martin, Cases, Thinking, Publications, Answers, Let's Talk, Resources, both consulting/bridge resource pages, the consulting Answer, sitemap, llms.txt and robots.txt. Their main content and metadata matched the pre-release baseline.
- The database-backed Resources index and both resource detail pages loaded actual content. No preview database or infrastructure changes were made.
- No browser console errors were captured during live navigation checks. The new deployment's error/fatal runtime-log scan returned no entries in the 15-minute window ending 09:09 UTC.
- No form submissions, bookings, payments or email sends were performed. This was targeted browser/HTTP verification, not a repeat of the full local investigation. Safari, Firefox, physical touch devices and screen readers were not tested in this release session.
- Release blockers: none observed. Existing technical issues below remain deferred.

### Phase 07 owner design considerations — recorded only

- Explore subtle architectural texture.
- Refine icon prominence and visual character.
- Improve visual separation between navigation and page content.

These are considerations for Phase 07, not authorization to implement refinements now.

## Outstanding technical issues

Recorded, deliberately not fixed in Phase 01.

- `/thinking` scrolls sideways by 12px at 320px: its headline is too wide. Present in production before Phase 01.
- Pages outside the listed sections other than Answers and Resources (for example `/privacy`) still show "HOME" in the compact bar.
- Answers and Resources have no primary navigation link (Phase 02).
- `app/globals.css` still carries an unused dark theme on `body`, which shows through translucent surfaces.
- `app/components/ui/Navbar.tsx` is not imported anywhere.
- `app/answers/layout.tsx` emits duplicate `WebPage` structured data on every Answer.
- Individual Answers use the default social sharing image.
- Two Vercel projects (`mba-site`, the production one, and `mba-landing`) build every push. Previews require Vercel sign-in and cannot show database-backed pages.
