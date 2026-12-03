# Website Architecture V2.0

Shared project memory for Claude Code and Codex. Read it before any V2.0 work and update it in the same pull request as the work. Development rules are in [AGENTS.md](../AGENTS.md); procedure is in [WORKFLOW.md](WORKFLOW.md).

An incremental evolution of the existing website, not a rebuild. It aims to improve visual identity, navigation, information architecture, content discoverability and visitor experience, in small releases. **Each release is implemented, tested, deployed and personally accepted by the owner before the next one starts.** One objective, one controlled change, one release, one acceptance.

## Status

| | |
|---|---|
| Last accepted release | Phase 01, live. **Personally tested and accepted by the owner.** |
| Current release | Phase 02, navigation clustering, on `feat/navigation-clustering` |
| State | **Visual preview approved by the owner, 2026-12-03.** Awaiting controlled production release by Codex: [handover](website-architecture-v2/phase-02-release-handover.md). Not merged, not deployed |
| Next authorized assignment | **None beyond Phase 02.** Do not start Phase 03 without a new brief |

## Roadmap

| Phase | Scope | State |
|---|---|---|
| 00 | Baseline and targeted audit | Accepted 2026-12-03 |
| 01 | Navigation visual identity | Live; accepted by the owner |
| 02 | Navigation interaction and information clustering | Visual preview approved; release pending |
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
- The text "MBA" logo is retained for now (see the [Phase 07 backlog](#phase-07-visual-harmonization-backlog)). A permanently visible Let's Talk button.
- No unnecessary gradients, shadows, decoration or animation.

## Phase 00 findings (baseline `34be4b2`, 2026-12-03)

- Public navigation is one component, [Navigation.tsx](../app/components/Navigation.tsx), imported by each page. `/transition`, `/book`, the admin and the 404 page do not use it.
- Primary destinations: Home, Work, Martin, Cases, Thinking, Publications, Let's Talk. Answers, Free Resources and Business Re-Architecture are linked from the footer only.
- Active state is a path prefix match (exact for `/`), exposed with `aria-current`.
- Two tests read the component's source: `app/lib/publications/publications.guards.test.ts` and `app/business-rearchitecture/content.test.ts`.
- The mobile menu's Close button was covered by the top bar, Escape did nothing, the page behind still scrolled and focus did not move. Fixed in Phase 01.

## Phase 01 decisions (superseded in part by Phase 02)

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

## Phase 02: current navigation

Configured in one place, [navigation-structure.ts](../app/components/navigation-structure.ts): add a link or a category there. A category with one link is a direct link; from two it opens a submenu. List only destinations that exist.

| Category | Destinations |
|---|---|
| Architecture | Business Architecture `/answers/what-is-business-architecture`, My Approach `/work#why-heading`, Work With Me `/work`, Case Studies `/cases` |
| Knowledge | Questions & Answers `/answers`, Thinking `/thinking`, Pick My Brain `/answers#pick-my-brain` |
| Library | Books & Publications `/publications`, Free Resources & Tools `/resources` |
| About | direct link to `/martin` |
| Always visible | MBA logo (Home), Let's Talk `/lets-talk` |

### Decisions (owner approved)

- **Business Re-Architecture stays out of the primary navigation.** It is a distinct, enterprise-oriented commercial proposition. Its page, URL and footer link are unchanged (the homepage's slim legal strip never linked it), and the compact bar on that page still reads RE-ARCHITECTURE without highlighting a category. A dedicated **Enterprise** category may be introduced in a later release, when the offering and its intellectual property are developed enough.
- **Transitional:** the "My Approach" section anchor (revisit in the Business Architecture phase) and the "Books & Publications" label (revisit in the Library phase; guides currently sit under Resources).
- **Deferred:** Academy (no content exists), Philosophy, Manifesto, and Ask a Question (today only a follow-up form inside Pick My Brain). No placeholders.
- "Business Architecture" points at the explanatory Answer, not the `/work/business-architecture` program.
- The compact bar names the current category, and nothing on pages outside the categories.

### Interaction

- Desktop (1024px and up): one submenu at a time. Mouse hover opens after 100ms and closes 200ms after leaving; click, tap, Enter or Space keep it open; Down Arrow moves in; Escape, outside click and tabbing away close it.
- Below 1024px: categories expand in place, one at a time, with the current one open. Phase 01 focus handling, scroll lock, Escape and consent banner spacing are kept.
- **Progressive enhancement:** every destination is an ordinary link in the server-rendered HTML. Until React takes over (JavaScript off, blocked, failed or still loading), desktop submenus open with CSS on hover and keyboard focus, and small screens get a native `<details>` menu. Pick My Brain's search itself needs JavaScript.
- Next does not re-scroll to an anchor already in the address, so a repeated choice scrolls explicitly (`repeatAnchor`).

### Verification (local, 2026-12-03)

- Release guard passed. Tests (database tests off): 1,622 passed, 110 skipped. `tsc` clean. Lint: 0 errors, 41 warnings, the same count as before. Production build passed.
- 221 browser checks in headless Chrome against a local production-mode build with no credentials: layout at 320 to 1440px, every destination, anchors, hover, click, emulated touch, keyboard, mobile menu, consent banner, JavaScript disabled, and scripts failing to load. All passed (`/thinking` keeps its known 320px overflow). The browser script is not committed.
- Server HTML checked directly for all destination links in both navigations.
- [Navigation.test.tsx](../app/components/Navigation.test.tsx) covers structure, destinations existing, category matching and the server-rendered fallback. Two older assertions about the previous navigation source were rewritten to check the configuration.
- Not verified: Safari, Firefox, physical touch devices, screen readers, and the `/resources` index (needs a database).

Code commit `94648f6`: GitHub `verify` passed ([run 47083362181](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47083362181)). [mba-site preview](https://mba-site-5apgavpd1-martindubreuil13-bytes-projects.vercel.app) built (Vercel sign-in required; not inspected by an agent). Later commits that change only documentation do not change the application.

Screenshots: [homepage, Architecture open](website-architecture-v2/phase-02/desktop-home-architecture.png), [internal page, Knowledge open](website-architecture-v2/phase-02/desktop-internal-knowledge.png), [1024px, Library open](website-architecture-v2/phase-02/desktop-1024-library.png), [tablet menu](website-architecture-v2/phase-02/tablet-menu.png), [mobile closed](website-architecture-v2/phase-02/mobile-closed.png), [mobile menu expanded](website-architecture-v2/phase-02/mobile-menu-expanded.png), [mobile without JavaScript](website-architecture-v2/phase-02/mobile-no-javascript.png).

## Production baseline

- Live release: Phase 01, merge `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` ([PR #14](https://github.com/martindubreuil13-byte/mba-landing/pull/14)), deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ`, [deployment URL](https://mba-site-cz5zwsdmz-martindubreuil13-bytes-projects.vercel.app). Personally tested and accepted by the owner.
- `main` at the start of Phase 02: `823101f` (PR #15, documentation only).
- Rollback target recorded before the Phase 01 release: `dpl_h6oRdzAqU9QC3E3CdfJr1s7bWt1m`, commit `34be4b22e781a2e3ecf99ac434b7980b71ae8c6c`, [rollback deployment](https://mba-site-1rmye144x-martindubreuil13-bytes-projects.vercel.app).
- `autoAssignCustomDomains=false` was confirmed throughout the Phase 01 release. Check it again for every release, per [WORKFLOW.md](WORKFLOW.md#6-staged-vercel-deployments-and-explicit-promotion).
- Merging and promoting each need the owner's explicit approval.

## Release log

| Phase | Branch | Merge commit | Deployment | Accepted |
|---|---|---|---|---|
| 01 | `feat/nav-shell-visual-identity` (approved head `70cfec6`, code `139119a`) | `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` — PR #14 | `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ` — Ready / Current | Accepted by the owner |
| 02 | `feat/navigation-clustering` (approved head `3d85db7`, code `94648f6`) | not merged | not deployed | visual preview approved; release pending |

## Phase 01 production release — 2026-12-03

Later personally tested and accepted by the owner. At release time the owner reviewed the preview, accepted the current visual direction as an architectural foundation rather than the final aesthetic, and explicitly authorized PR creation, merge, production promotion, safeguards, targeted verification and this shared record. No additional development was performed.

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

## Phase 07 visual harmonization backlog

Recorded only: none of this is authorization to implement now.

From the Phase 01 release:

- Explore subtle architectural texture.
- Refine icon prominence and visual character.
- Improve visual separation between navigation and page content.

From the Phase 02 approval (owner, 2026-12-03; not a blocker for Phase 02):

- Develop a compact, transparent, navigation-specific version of the official MBA logo.
  - Preserve the original brand identity.
  - Ensure readability at approximately 40px high.
  - Consider desktop, mobile and favicon variations.

Why: the official asset, [mba-logo.png](../public/brand/mba-logo.png) (1254px square, opaque maroon background, with tagline), was tried unaltered in the 64px bar and does not work there: at a 48px-high logo the tagline capitals are about 2px high, and on a 375px phone the section name is cut off. The owner decided to keep the text "MBA" logo for now and **not to crop, modify or adapt the original asset**.

## Outstanding technical issues

Recorded, not yet fixed.

- `/thinking` scrolls sideways by 12px at 320px: its headline is too wide. Present in production before Phase 01.
- `/business-rearchitecture` and the `/work/business-re-architecture` program have similar names.
- `app/globals.css` still carries an unused dark theme on `body`, which shows through translucent surfaces.
- `app/components/ui/Navbar.tsx` is not imported anywhere.
- `app/answers/layout.tsx` emits duplicate `WebPage` structured data on every Answer.
- Individual Answers use the default social sharing image.
- Two Vercel projects (`mba-site`, the production one, and `mba-landing`) build every push. Previews require Vercel sign-in and cannot show database-backed pages.
