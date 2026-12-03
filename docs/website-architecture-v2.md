# Website Architecture V2.0

Shared project memory for Claude Code and Codex. Read it before any V2.0 work and update it in the same pull request as the work. Development rules are in [AGENTS.md](../AGENTS.md); procedure is in [WORKFLOW.md](WORKFLOW.md).

An incremental evolution of the existing website, not a rebuild. It aims to improve visual identity, navigation, information architecture, content discoverability and visitor experience, in small releases. **Each release is implemented, tested, deployed and personally accepted by the owner before the next one starts.** One objective, one controlled change, one release, one acceptance.

## Status

| | |
|---|---|
| Last accepted release | Phase 02, live. **Personally tested on desktop and mobile and accepted by the owner, 2026-12-03.** |
| Current release | Phase 03A, Knowledge Hub, [creative iteration 02: the Knowledge Atlas](#creative-iteration-02-the-knowledge-atlas), on `feat/knowledge-hub-foundation` |
| State | **Iteration 02 built, awaiting owner preview review.** Not merged, not deployed. Phase 02 is closed ([handover and execution record](website-architecture-v2/phase-02-release-handover.md)) |
| Next authorized assignment | **None beyond Phase 03A.** Do not merge, promote or start Phase 03B without explicit authorization |

## Roadmap

| Phase | Scope | State |
|---|---|---|
| 00 | Baseline and targeted audit | Accepted 2026-12-03 |
| 01 | Navigation visual identity | Live; accepted by the owner |
| 02 | Navigation interaction and information clustering | Live; personally accepted by the owner; formally closed 2026-12-03 |
| 03A | Knowledge Hub foundation | Iteration 02 built; awaiting preview review |
| 03B onwards | Knowledge Hub, later steps, including [adaptive knowledge organization](#knowledge-organization-principle) | Not authorized |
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

## Knowledge organization principle

Owner direction, 2026-12-03, for Phase 03B. Recorded only: **do not build the intelligence engine, new database structures or dynamic clustering** without authorization.

The Knowledge Hub must eventually support adaptive knowledge organization rather than rely exclusively on a predefined, rigid category hierarchy.

- Keep a **small, stable set of core knowledge territories**. Their names and number are not yet decided.
- Let **AI-assisted tags, semantic relationships and emerging topic clusters** evolve as published content, questions and audience interests accumulate.
- Clusters may form, merge, subdivide or evolve over time, **subject to human editorial approval**.
- **Question URLs are permanent and independent of category membership.** A question stays at `/answers/<slug>` however it is classified or reclassified.
- The interface must not assume a fixed number of categories or tags.

State in Phase 03A: the hub has no category or tag interface, its question ledger can take any number of labels under a title, and a test holds every question to a category-free address. The `category` label on each Thinking piece is existing editorial data and is not the future set of territories.

## Phase 03A: Knowledge Hub foundation

This section records iteration 01. The opening, the two indexes and the entrance search have since changed: see [iteration 02](#creative-iteration-02-the-knowledge-atlas). Everything else here still applies.

Owner brief, 2026-12-03. Starting point: `main` `90c0649bd52918c76038863eacb84360be78a5aa`; production `671d848cd72ddef2f0322bbd0c4187384f9c8295`.

### Route and content decisions

- The hub is a **new route, `/knowledge`**. No existing URL changed; `/answers`, `/thinking` and every article keep their addresses and remain the full indexes. Added to the sitemap, `llms.txt`, the release route manifest and, as the first entry, the Knowledge menu.
- **One list per content type.** The Answers and Thinking lists moved out of their index pages into [answers.ts](../app/lib/knowledge/answers.ts) and [thinking.ts](../app/lib/knowledge/thinking.ts). **Publishing a new Answer or Thinking piece now means adding it there** (plus, as before, the sitemap, search index and related-content index). Both lists must stay newest first. The rendered `/answers` and `/thinking` content was identical before and after the move.
- Nothing on the hub is hand-curated: the lead question is the newest; the lead essay is the one marked `featured`, with the four newest others; the "first question" and "first argument" are the oldest entries.

### Page

| Section | Content |
|---|---|
| Entrance | Approved headline, supporting statement and search invitation; contents list; first question and first essay |
| 01 Questions & Answers | Newest question with its existing description, then a ledger of seven earlier ones and a link to `/answers` |
| 02 Thinking | Dark editorial spread: one feature, four supporting pieces, link to `/thinking` |
| 03 Pick My Brain | The existing component in a hub layout. The footer's copy is not shown on this page |
| 04 Ask a Question | The existing private "Ask Martin" submission, offered without a search first |

- The entrance search field has no search of its own: it hands the question to Pick My Brain and moves there, so there is one search, one set of results and one logging path.
- The "Ask Martin" form moved to [AskMartin.tsx](../app/components/pick-my-brain/AskMartin.tsx), shared by both places. It posts to the unchanged `/api/pick-my-brain/ask`: stored for the admin, emailed to Martin, not published. No backend, database, admin, email or privacy change. Field errors are now linked to their fields for screen readers, on both forms.
- Visual language: ivory, ink, oxblood and white; existing sans for display, the existing serif stack for editorial text; hairline grids, drafting geometry and a paper grain drawn by the browser from inline SVG. No new dependency, font or image.
- Before React takes over, or without JavaScript, all content and links work; the two submit buttons are disabled and say why.

### Awaiting owner decision

- New wording: "The Knowledge Hub", "The first question", "The first argument", "03 — Search the writing", "It searches what is already published on this site: answers, essays, cases, services and free resources.", "Some questions are better asked directly.", and "Send yours privately. It comes to me, not onto this page. It may become one of the next questions I answer; sending it doesn't guarantee a personal reply."
- Offering Ask a Question without a search first may increase the number of questions received.
- Whether the "Knowledge Hub" menu entry, its label and its position are right, and whether the menu's "Pick My Brain" and a future "Ask a Question" entry should point to the hub. Today "Pick My Brain" still goes to `/answers#pick-my-brain`.
- Typeface: the serif is whatever the system provides (Georgia in most browsers). A chosen editorial face would be a separate decision.

### Verification (local, 2026-12-03)

- Release guard passed (223 route files). Tests (database tests off): 1,632 passed, 110 skipped. `tsc` clean. Lint: 0 errors, 41 warnings, the same count as before. Production build passed.
- The question ledger was probed in the browser with 0, 1, 7 and 24 temporary labels under each title, at 320, 390 and 1440px: no sideways overflow, columns unchanged.
- 65 browser checks in headless Chrome, at 1440 and 390px, against a local build pointed at a **local stand-in for the database** with no email key: search from the entrance, results, no-match, both question forms (validation, sending, failure), one Pick My Brain per page, anchors, menu, back navigation, the site-wide block on `/answers`, keyboard order and JavaScript disabled. All passed. Layout checked for sideways overflow from 320 to 1920px. The browser script is not committed.
- [knowledge.test.tsx](../app/knowledge/knowledge.test.tsx) covers the approved words, section order, real links, a single Pick My Brain and disabled buttons before scripts run.

### Limitations

- Previews have no database, so on a hosted preview **search and question sending report "Something went wrong"**. Neither has been exercised against a real database or email service for this change.
- Search needs JavaScript (unchanged). Safari, Firefox, physical devices and screen readers were not tested.
- The admin's content analytics will file `/knowledge` under "Other": its labelling was not changed.
- Not built, by instruction: categories, tags, sorting, ranking, popularity, private replies, publication approval, lead qualification and market intelligence.

Screenshots: [desktop entrance](website-architecture-v2/phase-03a/desktop-entrance.jpg), [desktop full page](website-architecture-v2/phase-03a/desktop-full.jpg), [search results](website-architecture-v2/phase-03a/desktop-search-results.jpg) (local stand-in), [tablet](website-architecture-v2/phase-03a/tablet-full.jpg), [mobile entrance](website-architecture-v2/phase-03a/mobile-entrance.jpg), [mobile full page](website-architecture-v2/phase-03a/mobile-full.jpg).

## Production baseline

- Current live release: Phase 02, merge `671d848cd72ddef2f0322bbd0c4187384f9c8295` ([PR #16](https://github.com/martindubreuil13-byte/mba-landing/pull/16)), deployment `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne`, [deployment URL](https://mba-site-jqcx561e0-martindubreuil13-bytes-projects.vercel.app). Vercel **Ready / Current** on `modernbusinessarchitect.com`; the owner personally validated desktop and mobile and accepted production on 2026-12-03.
- Phase 02 safeguards: `autoAssignCustomDomains=false` confirmed before merge, on the Ready staged build and after promotion/restoration. Phase 01 stayed live until the separately approved promotion. No other saved configuration or flags were changed.

- Previous accepted release and Phase 02 rollback target: Phase 01, merge `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` ([PR #14](https://github.com/martindubreuil13-byte/mba-landing/pull/14)), deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ`, [deployment URL](https://mba-site-cz5zwsdmz-martindubreuil13-bytes-projects.vercel.app). Personally tested and accepted by the owner.
- `main` at the start of Phase 02: `823101f` (PR #15, documentation only).
- Rollback target recorded before the Phase 01 release: `dpl_h6oRdzAqU9QC3E3CdfJr1s7bWt1m`, commit `34be4b22e781a2e3ecf99ac434b7980b71ae8c6c`, [rollback deployment](https://mba-site-1rmye144x-martindubreuil13-bytes-projects.vercel.app).
- `autoAssignCustomDomains=false` was confirmed throughout the Phase 01 release. Check it again for every release, per [WORKFLOW.md](WORKFLOW.md#6-staged-vercel-deployments-and-explicit-promotion).
- Merging and promoting each need the owner's explicit approval.

## Release log

| Phase | Branch | Merge commit | Deployment | Accepted |
|---|---|---|---|---|
| 01 | `feat/nav-shell-visual-identity` (approved head `70cfec6`, code `139119a`) | `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` — PR #14 | `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ` — Ready / Current | Accepted by the owner |
| 02 | `feat/navigation-clustering` (approved head `3d85db7`, code `94648f6`) | `671d848cd72ddef2f0322bbd0c4187384f9c8295` — PR #16 | `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne` — Ready / Current | Personally tested on desktop/mobile and accepted by the owner, 2026-12-03; closed |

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

## Phase 02 production release — 2026-12-03

### Approval and release

- The owner separately approved merging PR #16 at the exact candidate `3d85db7e05f3f65a1fa38dba9aa4f35d9d42488f`. Codex merged with an expected-head check; no direct push to main.
- GitHub PR `verify` passed in [run 47088301015](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47088301015), as did `Vercel – mba-site`. The clean, full-history candidate checkout passed `npm run release:check`: 222 protected route files and three admin tabs.
- The production-target build of merge `671d848cd72ddef2f0322bbd0c4187384f9c8295` became Ready as `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne`. Staged checks were reported while the domain still served Phase 01.
- The owner then explicitly approved promoting that deployment and accepted the documented verification limitations for this frontend-only release. Codex promoted it through `mba-site`, restored `autoAssignCustomDomains=false`, and confirmed Ready / Current and the live commit.
- Rollback remains the Ready Phase 01 deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ`, commit `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5`: [rollback URL](https://mba-site-cz5zwsdmz-martindubreuil13-bytes-projects.vercel.app). It was rechecked after promotion; no rollback was performed.
- Retained the text MBA logo. No extra application development, backend/admin/database/infrastructure changes, dependency changes or unrelated refactoring. Phase 03 is not authorized.

### Targeted staged and live checks

- Desktop: Architecture, Knowledge, Library, About and permanent Let's Talk render at 1280px; the 1024px staged layout has no navigation overlap. Click-open submenus and Escape passed.
- My Approach and Pick My Brain land below the fixed bar; repeated selections were exercised on staging.
- At 390px the current category opens expanded; category switching, Escape with focus restoration, scroll restoration, and menu close after following Free Resources & Tools passed on staging and live.
- Let's Talk reaches `/lets-talk`. All documented destination pages render their intended headings. The Resources index shows eight real resource links; Architect Your Consulting Practice and Build The Bridge First render their content and covers.
- Business Re-Architecture is absent from primary navigation, its footer link remains available, its URL works, and the compact bar reads RE-ARCHITECTURE.
- All 18 sampled live endpoints returned HTTP 200. The 17 endpoints shared with the pre-release sample retained their main content and metadata; the additional real booking URL `/book/complementary-session` also loaded. The bare `/book` baseline 404 was an incomplete URL, not a regression.
- The staged booking calendar loaded eight available days. No booking, form submission, payment or email send was made.
- Staged admin sign-in is present; the unauthenticated staged scheduling-health endpoint returns Unauthorized.
- No browser console errors were captured in staged/live navigation checks. No error/fatal runtime entries were returned for the new deployment in the post-promotion 15-minute scan ending 11:03 UTC.
- The existing Vercel protection remained enabled. A connector fetch that would create a 23-hour share link was rejected by automatic review; no share link or protection change was used. The read-only cron authentication check instead used the existing signed-in browser.

### Outstanding verification limitations — accepted by the owner before promotion

- No authenticated MBA admin session: signed-in admin sections, provider connections, recovery heartbeat and authenticated webhook health were not inspected.
- Unsigned webhook POST probes were not performed against the protected staged deployment.
- Pure hover and JavaScript-disabled behavior were not independently rerun in this browser; Claude's recorded 221 local checks include those cases and failed-script fallback.
- Safari, Firefox, physical touch devices and screen readers were not tested.
- The known `/thinking` 320px overflow and existing V2 backlog remain deferred.

### Owner acceptance and formal closure — 2026-12-03

The owner stated: "I have personally tested the production website on desktop and mobile. Everything looks good and works." The owner approved merging documentation PR #17 and explicitly directed that Phase 02 be formally closed. Production acceptance is therefore recorded from the owner, not inferred by an agent. The previously accepted verification limitations remain documented above.

**Phase 02 is formally closed. The assignment is concluded. No further production promotion is required or authorized. Phase 03 is not authorized.**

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

### Creative iteration 02: the Knowledge Atlas

Owner brief and refinement, 2026-12-03: keep substantially more of iteration 01; transform the opening and the relationship between knowledge territories. Iteration 01 is recoverable at the annotated tag `v2-phase03a-iteration01` (`0e6f7dda4eb7b52d99b3988a45e051c27651e15f`).

#### What changed

| Section | Iteration 02 |
|---|---|
| Opening | A single drawing sheet: the headline and seven territories on one plan, with the statement and a reading plate beside it. Choosing a territory draws its connections and opens its questions and perspectives. The search field and the "first question / first argument" band are gone |
| 01 Questions & Answers | Featured question on the left; scrollable index of all 18 on the right |
| 02 Thinking | The dark spread kept; featured piece on the left; scrollable index of all 14 on the right |
| 03 Pick My Brain | Oxblood treatment kept. It is now the only search on the page, after the browsable knowledge, so there is one discovery journey and no duplicate field |
| 04 Ask a Question | Unchanged |

- Below 1024px the plan becomes an editorial index of territories (native disclosures, one open at a time). The two long indexes show five entries and open in place. Nothing scrolls inside anything else.
- Territories are a **presentation-layer map only**, in [atlas.ts](../app/lib/knowledge/atlas.ts): no database, embeddings, clustering, URLs or stored categories. A piece may sit in several. Lines on the plan join only territories that share a piece, and the counts are real.
- **A new Answer or Thinking piece must also be added to at least one territory**; a test fails until it is.
- The mobile index and the reading plate take any number of territories. The desktop plan places each by hand, so adding or merging territories means setting positions.
- Without JavaScript, desktop territories link to the question index, mobile rows still open, and both long indexes arrive complete.
- Motion is limited to the plan settling in, the cursor moving to a chosen territory and the sheet appearing. With reduced motion there is no movement.

#### Awaiting owner decision

- **The territory mapping and the seven names**: an editorial judgement made for this prototype from each piece's title and description. AI & Intelligence holds one question and six perspectives.
- New wording: the seven one-line territory descriptions in `atlas.ts`; "Choose a territory"; "Choose a territory. See what has been asked there, and what has been argued."; "Newest question"; "Newest perspective"; "Perspectives" as the Atlas's name for Thinking pieces; "Leads on to"; "Leading here"; "Knowledge Atlas, provisional edition"; "Walk the whole collection".
- The approved search invitation "What are you trying to figure out?" is no longer on the page, following the refinement that removed the opening search.
- The iteration 01 decisions on menu, typeface and Ask a Question remain open.

#### Verification (local, 2026-12-03)

- Release guard, tests (database tests off: 1,635 passed, 110 skipped), `tsc`, lint (0 errors, 41 warnings, unchanged) and production build passed.
- 92 browser checks in headless Chrome against a local build with a local stand-in database and no email key: plan layout without overlap at 1024, 1280, 1440 and 1920px; selecting, closing and keyboard use; both indexes; the mobile index at 390 and 820px; no nested scrolling; search and both question forms; reduced motion; JavaScript disabled; internal links. No sideways overflow from 320 to 1920px. The browser script is not committed.
- **Development issue indicator in the owner's screenshots:** the local development server reports one issue on the homepage because this checkout has no database settings ("Home: could not load the featured publication"). It is expected locally, the overlay does not exist in production, and the homepage was not changed.

#### Limitations

- On short desktop screens (for example 1024×768) the lowest territory sits just below the first screen. An opened sheet is taller than the plan, so its perspectives may need a scroll.
- Safari, Firefox, physical devices and screen readers were not tested.
- Previews still have no database: search and question sending report "Something went wrong" there.

Screenshots: [desktop opening](website-architecture-v2/phase-03a/iteration-02/desktop-atlas.jpg), [territory open](website-architecture-v2/phase-03a/iteration-02/desktop-territory-open.jpg), [desktop full page](website-architecture-v2/phase-03a/iteration-02/desktop-full.jpg), [mobile opening](website-architecture-v2/phase-03a/iteration-02/mobile-opening.jpg), [mobile territory open](website-architecture-v2/phase-03a/iteration-02/mobile-territory-open.jpg), [mobile full page](website-architecture-v2/phase-03a/iteration-02/mobile-full.jpg).

## Outstanding technical issues

Recorded, not yet fixed.

- `/thinking` scrolls sideways by 12px at 320px: its headline is too wide. Present in production before Phase 01.
- `/business-rearchitecture` and the `/work/business-re-architecture` program have similar names.
- `app/globals.css` still carries an unused dark theme on `body`, which shows through translucent surfaces.
- `app/components/ui/Navbar.tsx` is not imported anywhere.
- `app/answers/layout.tsx` emits duplicate `WebPage` structured data on every Answer.
- Individual Answers use the default social sharing image.
- Two Vercel projects (`mba-site`, the production one, and `mba-landing`) build every push. Previews require Vercel sign-in and cannot show database-backed pages.
