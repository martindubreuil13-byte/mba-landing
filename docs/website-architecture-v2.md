# Website Architecture V2.0

Shared project memory for Claude Code and Codex. Read it before any V2.0 work and update it in the same pull request as the work. Development rules are in [AGENTS.md](../AGENTS.md); procedure is in [WORKFLOW.md](WORKFLOW.md).

An incremental evolution of the existing website, not a rebuild. It aims to improve visual identity, navigation, information architecture, content discoverability and visitor experience, in small releases. **Each release is implemented, tested, deployed and personally accepted by the owner before the next one starts.** One objective, one controlled change, one release, one acceptance.

## Risk-proportionate release protocol — standing policy, 2026-12-06

Applies to this and subsequent website architecture releases; supersedes repeated validation requirements in older handovers where unchanged application code has successful evidence.

- Validation must be proportional to release risk.
- Reuse successful evidence from the exact application release candidate.
- Do not repeat full test suites or browser audits without a stated technical justification.
- Complete required release gates and perform one controlled production promotion.
- Consolidate targeted production validation against real published data at the appropriate safe release stage. Repeat a check only when a specific technical risk justifies it.
- Keep release reports concise.
- After explicit owner acceptance, perform documentation-only closure without repeated production validation or additional promotion.
- Preserve production safeguards and rollback capability. Keep `autoAssignCustomDomains=false`; verify release identity, approved scope and rollback before release. Logged searches and production data changes still require explicit authorization.

## Status

**2027 homepage (2 January): local review only.** On Martin’s start signal, the isolated homepage redesign uses the approved V2 ribbon, responsive typography and introduction. Existing navigation, links, public identity text, conditional featured publication, metadata and structured data remain. No rollout to other routes, backend or publication change. Review on desktop and mobile before any release decision.

**Overall Phase 04 — Library: CLOSED — LIVE — OWNER ACCEPTED, December 12, 2026.** Martin confirmed visual acceptance of the live Phase 04.06 implementation and authorized formal closure of both Phase 04.06 and overall Phase 04. Technical limitations and deferred work remain recorded; they do not authorize further implementation. **Do not start Phase 05.**

**Phase 04.06 (2026-12-12): CLOSED — LIVE — OWNER ACCEPTED.** Books & Publications harmonization is live at `530c5a0` after PR #34 and one controlled promotion. Consolidated staged real-data validation passed; see the [release record](#phase-0406-production-release--2026-12-12).

**Phase 04.05 (2026-12-07): CLOSED — LIVE — OWNER ACCEPTED.** Pick My Brain centralization is live at `222c26a` following PR #32 and one controlled promotion. Targeted staged validation passed; see the [release record](#phase-0405-production-release--2026-12-07).

**Phase 04.04-C/D (2026-12-07): CLOSED — LIVE — OWNER ACCEPTED.** PR #30 merged and the validated production build was promoted once, at `184a292`. Consolidated real-data validation completed both C and D. See the [release record](#phase-0404-cd-production-release--2026-12-07).

**Phase 04.04 (2026-12-06):** Step A, the [discoverability audit](#phase-0404-library-discoverability), is delivered. Step B, discovery architecture, is **CLOSED — LIVE — OWNER ACCEPTED** at `6d2f7f9`. Phase 04.03 is closed and its record is on `main` (PR #27).

| | |
|---|---|
| Last accepted release | Phase 04.06, live at `530c5a0`; Martin confirmed visual acceptance December 12, 2026. Phase 04.06 and overall Phase 04: **CLOSED — LIVE — OWNER ACCEPTED** |
| Current release | Phase 04.06, Books & Publications harmonization, live at `530c5a0`: **CLOSED — LIVE — OWNER ACCEPTED** |
| In progress | Authority Architecture 2027, [Phase 02A](#authority-architecture-2027-phase-02a-identity-and-authority) (professional identity and authority): built locally on `feat/authority-02a-identity`, awaiting the owner's review. Not pushed |
| State | Phase 03A remains closed. Overall Phase 04 — Library: **CLOSED — LIVE — OWNER ACCEPTED**, December 12, 2026 |
| Next authorized assignment | Authority Architecture 2027 Phase 02A review by the owner. Phase 02B and later are not authorized, and neither is Phase 05. Each production action needs the owner's explicit approval. Answer 019 (K-019) is merged and live at `1571043`; its formal live-verification record is still owed |

## Roadmap

| Phase | Scope | State |
|---|---|---|
| 00 | Baseline and targeted audit | Accepted 2026-12-03 |
| 01 | Navigation visual identity | Live; accepted by the owner |
| 02 | Navigation interaction and information clustering | Live; personally accepted by the owner; formally closed 2026-12-03 |
| 03A | Knowledge Hub | Live; personally tested and accepted by the owner; formally closed 2026-12-03 |
| 03B onwards | Knowledge Hub, later steps, including [adaptive knowledge organization](#knowledge-organization-principle) | Not authorized |
| 04 | [Library](#phase-04-library): overall phase | **CLOSED — LIVE — OWNER ACCEPTED**, December 12, 2026 |
| 04.01 | Library: resource classification | Live; owner acceptance confirmed; formally closed 2026-12-04 |
| 04.02 | Library: collection selector | Live at `33f6664`; owner accepted; formally closed 2026-12-04 |
| 04.02-E01 | Library: independent addition, [The Monday Experiment](#independent-addition-0402-e01-the-monday-experiment) | **CLOSED — LIVE — OWNER ACCEPTED** |
| 04.03 | Library: [resource presentation](#phase-0403-library-resource-presentation) | **ACCEPTED — CLOSED** |
| 04.04 | Library: [discoverability](#phase-0404-library-discoverability). A, audit delivered; B closed; C content identity and D consolidated validation deployed together | C/D: **CLOSED — LIVE — OWNER ACCEPTED** |
| 04.05 | [Pick My Brain centralization](#phase-0405-pick-my-brain-centralization): one search, on the Knowledge Hub | **CLOSED — LIVE — OWNER ACCEPTED** |
| 04.06 | [Books & Publications harmonization](#phase-0406-books--publications-harmonization) | **CLOSED — LIVE — OWNER ACCEPTED** |
| K-019 | Independent knowledge enrichment: [Answer 019](#independent-knowledge-enrichment-answer-019-how-do-i-reach-more-potential-customers), outside the roadmap phases | Owner approved; pushed; Codex review waived; pull request open |
| 04.07 onwards | Library: later steps | Not authorized |
| 05 | Academy | Not authorized |
| 06 | Business Architecture and commercial journey | Not authorized |
| 07 | Visual harmonization and homepage alignment | Not authorized |

### Target navigation (destination, not authorization to build it)

| Destination | Contents | Suggested icon metaphor |
|---|---|---|
| Architecture | Business Architecture, My Approach, Work With Me | drafting compass |
| Knowledge | one direct link to the Knowledge Hub, which holds Questions & Answers, Thinking and Pick My Brain; Ask a Question stays a contextual action | brain |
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
| Knowledge | direct link to `/knowledge` (changed in [Phase 03A](#phase-03a-knowledge-hub); Phase 02 had a submenu, and production keeps it until Phase 03A is released) |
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

State in Phase 03A: there is no category or tag interface. Each index takes a plain list, so a later phase can narrow or regroup it without changing the composition, and a test holds every question to a category-free address. The `category` label on each Thinking piece is existing editorial data and is not the future set of territories.

## Phase 03A: Knowledge Hub

Approved and frozen by the owner on 2026-12-03: "No further creative iterations." Application code: `45798084b5e7ca27dbe40b69eeb0423a6aea209d`. Starting point: `main` `90c0649bd52918c76038863eacb84360be78a5aa`; production `671d848cd72ddef2f0322bbd0c4187384f9c8295`.

![The Knowledge Hub at 1440 by 900](website-architecture-v2/phase-03a/art-direction/hub-desktop-1440x900.jpg)

### Routes

| Route | Role |
|---|---|
| `/knowledge` (new) | A gateway, not a long page: headline, two portals, Pick My Brain, footer. Search results open in place |
| `/answers` | Light editorial page: latest question featured, scrollable archive of all, "Ask me directly." |
| `/thinking` | Ink editorial page: large italic masthead, latest essay featured, archive of all, "Let's hear it." |
| Ask a Question | A private dialog on those three pages, opened by their invitations, by a failed search on the hub, or by `#ask` |

No existing URL changed. `/knowledge` is in the sitemap, `llms.txt`, the release route manifest and the navigation.

### Owner decisions (2026-12-03)

- Typography, proportions, responsive adjustments and entrance animation are retained as built.
- **Superseded by Phase 04.05 (owner brief, 2026-12-07):** the full search now lives only on the Knowledge Hub; other pages carry a short invitation to it, which keeps the `#pick-my-brain` anchor. Original decision: **Pick My Brain stays on `/answers` and `/thinking`** (the site-wide block above the footer): visitors arriving from search engines or AI recommendations must reach it without going to the hub. Existing anchors, notably `/answers#pick-my-brain`, are preserved.
- Question submission wording, in the dialog and in the site-wide block: "Your question is sent privately. I may contact you about answering it publicly, but nothing will be published without your permission." No personal reply is promised. The privacy line and the submission itself are unchanged.
- **Knowledge is a direct link to `/knowledge` in every form of the menu**, including without JavaScript (`direct: true` in [navigation-structure.ts](../app/components/navigation-structure.ts)). Other categories are unchanged. `/answers/what-is-business-architecture` still highlights Architecture.
- Editorial content, metadata, author attribution, structured data and article URLs are preserved. The index presentation may lead with the latest piece without removing underlying editorial information.

### Publishing

One list per content type, newest first: [answers.ts](../app/lib/knowledge/answers.ts) and [thinking.ts](../app/lib/knowledge/thinking.ts). A new piece added at the top leads its page and heads its archive with no layout change. It must also be added to the sitemap, the related-content index and the Pick My Brain records; tests fail if a page is missing from its list, the sitemap or search. The featured Question takes its description from its Pick My Brain record.

### What the index pages show

Compared with the previous `/answers` and `/thinking`: the two lists are entry-for-entry identical (18 and 14), and article pages and both layouts (metadata, structured data) are untouched. The new presentation shows a standfirst only for the featured essay, and no author line against each entry; standfirsts remain in `thinking.ts` and attribution on every article.

### Gateway page visual reference

Use this when designing another gateway page. It is a reference, not authorization to build one.

- **Role:** an entrance. One screen on a large desktop: masthead, headline, supporting line, two destinations, one discreet utility, footer. Nothing else underneath.
- **Canvas and colour:** ivory `#f5f1ed` with the paper grain in [surface.ts](../app/components/knowledge/surface.ts); oxblood `#6b1f1f`; ink `#1a1816`; warm grey `#6f655d` for fine rules. No other accents, gradients, shadows or rounded cards.
- **Type:** the existing system serif (no external font). Masthead 11px uppercase, tracked, oxblood. Headline centred on one axis, about 96px at 1440px, second line italic oxblood. Supporting statements in a single row with hairline separators from 1024px, stacked below.
- **Grid:** one centred container, 1152px at most, shared by headline, portals and utility. Roughly 45 / 40 / 15 per cent of the composition.
- **Portals:** two equal sharp-cornered panels, 12–16px apart, solid oxblood and solid ink, ivory text. Numbered label, title (upright for structured knowledge, italic for exploration), one line, action label, diagonal arrow. The whole surface is one ordinary link.
- **Drafting geometry:** inline SVG ([Drafting.tsx](../app/components/knowledge/Drafting.tsx)): compass arcs, axes, intersections, graduations. A large composition upper right, a small detail lower left, one motif per portal. Low contrast, kept to the perimeter, never through text, decorative only.
- **Utility:** no box. A label row, an italic serif prompt on one hairline, a blinking oxblood cursor that comes to rest, a plain arrow.
- **Motion:** CSS only, finished in under a second (940ms), opacity and transform only, no layout shift; none with reduced motion. Hover moves the arrow and brings up the lines, 300ms.
- **Mobile:** same identity, stacked, portals of equal substantial height, less geometry, natural scrolling.
- **Avoid:** a monochrome page, destinations as ruled text links, full-height split screens, network diagrams, a dominant search, archives beneath the opening.

More views: [mobile full page](website-architecture-v2/phase-03a/art-direction/hub-mobile-390-full.jpg), [1024 by 768](website-architecture-v2/phase-03a/art-direction/hub-desktop-1024x768.jpg), [hover](website-architecture-v2/phase-03a/art-direction/hub-desktop-hover.jpg), [search results](website-architecture-v2/phase-03a/art-direction/hub-results.jpg), [no result](website-architecture-v2/phase-03a/art-direction/hub-no-match.jpg), [question dialog](website-architecture-v2/phase-03a/art-direction/hub-ask-dialog.jpg), [site-wide question form](website-architecture-v2/phase-03a/art-direction/answers-pick-my-brain-form.jpg), [desktop navigation](website-architecture-v2/phase-03a/art-direction/nav-desktop.jpg), [tablet menu](website-architecture-v2/phase-03a/art-direction/nav-menu-820.jpg), [mobile menu](website-architecture-v2/phase-03a/art-direction/nav-menu-390.jpg), [menu without JavaScript](website-architecture-v2/phase-03a/art-direction/nav-menu-no-javascript-390.jpg).

### Verification (local, 2026-12-03, application code `4579808`)

- Tests (database tests off): 1,645 passed, 110 skipped. `tsc` clean. Lint: 0 errors, 37 warnings (41 before this phase). Production build passed. `npm run release:check` passed on a fresh clone: 223 protected route files and three admin tabs.
- 119 browser checks in headless Chrome against a local production-mode build with a **local stand-in for the database** and no email key: layout from 320 to 1920px, 45 internal addresses including all 32 articles, portals, search, results, no result, both question forms (validation, failure, success), deep links, archives, desktop, tablet and mobile navigation, keyboard, JavaScript disabled, reduced motion. All passed. The browser script is not committed.
- GitHub `verify` passed on `4579808` ([run 47121989732](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47121989732)).
- Compared with `main`, no API route, database migration, dependency, environment variable, workflow, or build or deployment configuration changed. The one release-guard change adds `app/knowledge/page.tsx` to the protected route manifest.

### Known limitations

- The inherited five-essay search gap is corrected in PR #18 with owner approval: static records only, with coverage and retrieval tests. Search ranking and architecture are unchanged.
- Previews have no database: search and question sending report "Something went wrong" there. One owner-authorized production submission has now confirmed storage and existing admin access; see the verification record below. The API is unchanged and its schema already accepts a question with no search.
- Safari, Firefox, physical touch devices and screen readers were not tested. The serif is whatever the system provides.
- The visual reference the owner attached to the final brief did not reach the agent; the design was built from the written specification and then approved as built.
- Search needs JavaScript. The confirmation after sending is unchanged: "It's on the list of questions worth answering."
- The admin's content analytics files `/knowledge` under "Other".
- Not built: categories, tags, ranking, private replies, publication approval, lead qualification, market intelligence.

### Design history

| Iteration | Where it is |
|---|---|
| 01, hub as a long page | tag `v2-phase03a-iteration01` (`0e6f7dd`); [screenshot](website-architecture-v2/phase-03a/desktop-full.jpg) |
| 02, Knowledge Atlas (territory map) | commit `316e365`, in this branch's history; [screenshot](website-architecture-v2/phase-03a/iteration-02/desktop-atlas.jpg). Dropped as too complex; its territory map was removed |
| 03 and a corrective pass, simplified openings | never approved, never committed |
| Final art direction | approved; above |

## Phase 04: Library

**Overall phase CLOSED — LIVE — OWNER ACCEPTED, December 12, 2026.** Martin accepted the live Phase 04.06 implementation and expressly authorized closure of Phase 04.06 and overall Phase 04. Retain all documented technical limitations, deferred work, rollback information and deployment safeguards. No further implementation is authorized; Phase 05 remains pending authorization.

The read-only audit of the existing Library (baseline `2bf2523`) is accepted. The owner approved **Option A: one resource collection, with filters to be introduced in a subsequent micro-task.**

### Phase 04.01: resource classification

Branch `feat/library-resource-classification`, from `2bf2523`. `/resources` only.

| Collection, in page order | Contents | Decided by |
|---|---|---|
| Interactive Tools | Business Idea Reality Check, The Napkin Principle | the two existing hand-built cards |
| Guides | resources typed `Guide` or `Field Guide` | the type chosen in admin |
| Worksheets & Templates | resources typed `Worksheet`, `Template` or `Checklist` | the type chosen in admin |
| More Resources, only when populated | `Report`, `Other`, downloadable `Tool` and any unknown value | fallback, so nothing published disappears |

Order and mapping as adjusted by the owner after the first preview. **Visual and functional implementation approved by the owner:** "Phase 04.01 visual and functional implementation approved." No further design changes.

- A newly published resource joins its collection automatically ([collections.ts](../app/lib/resources/collections.ts)). Featured-then-newest order is kept inside each collection. Empty collections are not shown.
- On-site interactive tools stay distinct from downloadable resources typed `Tool`, which are listed under More Resources.
- Cards are visually unchanged. Their titles moved from `h2` to `h3` beneath the new `h2` section headings.
- Unchanged: database, APIs, admin, acquisition, downloads, consent, email, URLs, Books & Publications, navigation, footer, Pick My Brain. No filters, no redesign.

Verification (local, before commit): new tests in [page.test.tsx](../app/resources/page.test.tsx); an isolated production-mode preview using a read-only stand-in built from the six resources shown publicly (no production database, no credentials, writes refused). All eight resources are linked once from `/resources` and their pages return 200 locally; the same eight returned 200 on the live site. At 1440, 768, 390 and 320px: no sideways scroll, no console errors. Form submission and downloads were not exercised: the code behind them is untouched.

Screenshots: [desktop](website-architecture-v2/phase-04-01/desktop-1440-collections.jpg), [desktop opening](website-architecture-v2/phase-04-01/desktop-1440-opening.jpg), [tablet](website-architecture-v2/phase-04-01/tablet-768-collections.jpg), [mobile](website-architecture-v2/phase-04-01/mobile-390-collections.jpg).

Release candidate: application commit `21ba9d6`; GitHub `verify` passed ([run 47319217478](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47319217478)), the release check passed on that commit in a fresh clone, and both Vercel previews built. Not merged or deployed.

Outstanding: not yet seen with real data or on a hosted deployment (previews have no database); form submission, downloads, other browsers, physical devices and screen readers not tested. Full list in the [release handover](website-architecture-v2/phase-04-01-release-handover.md#outstanding-limitations).

Rollback target for this release: the live Phase 03A deployment, `db3c3ca` / `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw`.

### Phase 04.02: collection selector

Branch `feat/library-collection-selector`, from `4fa14a3`. `/resources` only.

**Owner approval:** "Phase 04.02 implementation and visual presentation approved." The documented deviations and limitations are accepted. No further design changes.

- A selector below the page introduction: **All**, then each collection that holds something, with counts taken from what the page holds ([LibraryCollections.tsx](../app/components/resources/LibraryCollections.tsx)). All is selected by default.
- Filtering happens in the browser. All cards stay in the HTML; the others are only hidden. Without JavaScript everything is shown and each option is a link that jumps to its collection.
- Selection is not stored in the address: reloading, or coming Back from a resource, returns to All.
- Cards, covers, descriptions, CTAs, order and URLs are unchanged. The space below the introduction and above the first collection was reduced so the selector sits with both. The selector uses the site's serif.
- The interactive tool count is the number of tool cards listed in [page.tsx](../app/resources/page.tsx); a new on-site tool is still added in code.
- Cards that come into view after a selection trigger Next.js's existing background prefetch of their detail pages, as scrolling to them does. The library itself is not reloaded or queried again.

Verification (local, 2026-12-04): isolated production-mode preview with a read-only stand-in built from the public page. In headless Chrome at 1440, 768, 390 and 320px: counts 8 / 2 / 5 / 1, each selection shows only its collection with covers and CTAs, All restores the original order, no sideways scroll, no console errors; Tab, Enter and Space work with a visible focus ring; the page works with scripts disabled. Not tested: Safari, Firefox, physical devices, screen readers, form submission and downloads.

Screenshots: [desktop, All](website-architecture-v2/phase-04-02/desktop-1440-all.jpg), [desktop, Guides](website-architecture-v2/phase-04-02/desktop-1440-guides.jpg), [desktop first view](website-architecture-v2/phase-04-02/desktop-1440-first-view.jpg), [keyboard focus](website-architecture-v2/phase-04-02/desktop-1440-keyboard-focus.jpg), [mobile first view](website-architecture-v2/phase-04-02/mobile-390-first-view.jpg), [mobile selector](website-architecture-v2/phase-04-02/mobile-390-selector.jpg), [mobile, Guides](website-architecture-v2/phase-04-02/mobile-390-guides.jpg).

Release candidate: application commit `04780e6`; GitHub `verify` passed ([run 47340615690](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47340615690)), the release check passed on that commit in a fresh clone, and both Vercel previews built. Merged through PR #22 and promoted with separate owner authorization; owner accepted; formally closed 2026-12-04. Rollback target: the live Phase 04.01 deployment, `80c11b2` / `dpl_49uHej2rLn8Yemn4h238rap33cuS`. Details: [release handover](website-architecture-v2/phase-04-02-release-handover.md).

### Independent addition 04.02-E01: The Monday Experiment

Branch `feat/monday-experiment`, from `48dbbfb`. A standalone interactive tool at `/life`, released on its own between Phase 04.02 and Phase 04.03. It changes no Phase 04 scope and does not authorize Phase 04.03.

- Third card under Interactive Tools on `/resources`. With the published assets: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1.
- Indexable, in the sitemap, `llms.txt`, Pick My Brain and the release guard's protected routes. Not in the main navigation.
- Calculated in the browser; no database, API, migration, dependency, environment variable or new analytics.
- A map rendering defect found in owner testing was fixed before release.

Record: [monday-experiment.md](monday-experiment.md). Release handover: [phase-04-02-e01-release-handover.md](website-architecture-v2/phase-04-02-e01-release-handover.md).

### Phase 04.03: Library resource presentation

Authorized by the owner on 2026-12-05. Branch `feat/library-resource-presentation`, from `cfaa920`. Frontend presentation of `/resources` only. Not merged or deployed.

**Owner visual acceptance — 2026-12-05.** After reviewing the local implementation, the owner approved the visual design: no further creative changes are required. The owner authorized release preparation (commit, push, release checks and a handover for Codex), not merge, production deployment or Phase 04.04. This is acceptance of the design as reviewed locally, not of a production release.

Brief: a boutique publishing house rather than a resource directory, in ivory, oxblood and ink, with The Monday Experiment as the quality reference. It takes up the considerations recorded at the 04.02 approval: less introductory whitespace, resources visible earlier, existing cover artwork elevated, a more elegant and compact catalogue.

#### Design

- Ivory page, centred to the footer's measure. Compact serif masthead with the same three texts.
- Selector: same behaviour, labels and counts; framed by two rules.
- Interactive tools: three landscape cards in the same order. Reality Check on ink with thirteen measures; Napkin Principle on oxblood with a drawn napkin of the survival-number calculation; The Monday Experiment on its ivory with a small Monday map. The drawings are decorative and hidden from screen readers.
- Guides: a bookshelf, three across on wide screens, two on tablets, cover beside title on phones. Every cover is shown whole, at one height, on a shelf line. Previously covers were cropped to one ratio.
- Worksheets and templates: documents on a drafting grid. One takes the full width; several pair up.
- Other types use the bookshelf. New publications appear automatically.

Unchanged: queries, classification, ordering, destinations, descriptions, resource detail pages and their forms, analytics events, navigation, footer, `/life`, dependencies.

#### Verification (local, 2026-12-05, before commit; repeated on the approved files after acceptance)

- `npx tsc --noEmit` clean; `npm run lint` 0 errors, 37 warnings, none in Library files; `SCHEDULING_DB_TESTS=0 npm test` 1,688 passed, 110 skipped; production-mode build passed. Checks on the committed code are in the [release handover](website-architecture-v2/phase-04-03-release-handover.md).
- Chrome and WebKit, read-only stand-in data copied from the public page: widths 320 to 1920 with no sideways scroll, six covers loaded and uncropped, nine destinations in the same order as the live page, everything visible without JavaScript, resource pages return 200, 60 of 60 in each. Filters, keyboard, touch and the Monday card: Chrome 69 of 70, WebKit 66 of 67; the one failure in each is the known local 404 from `/api/qualify/challenge` on `/lets-talk`.
- Layout also tried with 15 stand-in resources, including a "More Resources" item.
- Distance from the top to the first resource card: 860px to 525px at 1440 wide, 762px to 485px at 390 wide.

Not tested: real Safari, Firefox, physical devices, screen readers, form submission, email and downloads. Large cover files are served as uploaded, as before: see [outstanding technical issues](#outstanding-technical-issues).

Screenshots in [phase-04-03/](website-architecture-v2/phase-04-03/) ("before" is the public page): [comparison 1440](website-architecture-v2/phase-04-03/comparison-1440.jpg), [comparison 390](website-architecture-v2/phase-04-03/comparison-390.jpg).

### Phase 04.04: Library discoverability

**Step A, targeted audit: delivered 2026-12-05.** Audit only. Report: [phase-04-04-discoverability-audit.md](website-architecture-v2/phase-04-04-discoverability-audit.md). Main findings: the Napkin Principle missing from the sitemap, `llms.txt` and Pick My Brain, the Reality Check missing from the sitemap and `llms.txt`, books absent from Pick My Brain, `llms.txt` listing only `/life`, generic resource share images, and wrong or duplicated structured data under `/resources`.

**Step B, discovery architecture: built on `feat/library-discovery-architecture` (from `main` `3ad1894`) on 2026-12-06. Owner approval for release preparation, 2026-12-06.** Released through PR #28; **CLOSED — LIVE — OWNER ACCEPTED**. Objective: publish once, discover everywhere.

**Owner approval — 2026-12-06.** The owner approved the centralized tool registry, shared catalogue, automatic book discovery, dynamic `llms.txt`, sitemap integration, five-minute freshness interval and fallback tool card, and approved the Napkin Principle search questions (below). The owner asked for the access-control and outage behaviour to be confirmed and documented, kept the "Book" label and "Read →" action, and kept the `/work` duplicate untouched. Authorized: commit, push, release guard, CI and preview checks, and a handover for Codex. **Not authorized:** merge, deployment, Phase 04.04-C, Phase 04.05.

#### Architecture

- **Tools:** [tools.ts](../app/lib/library/tools.ts) is the one registry of the interactive tools: address, title, one-sentence description, search questions and topics. The Library page takes its order and count from it, and the sitemap, Pick My Brain and `llms.txt` read it. A tool added to the registry appears in all four; a tool with its own look also gets a card in `app/resources/page.tsx`, otherwise a plain card is used. Tool pages and cards are untouched.
- **Resources and books:** [catalogue.ts](../app/lib/library/catalogue.ts) reads the published resources and books once (the existing public reads) and serves Pick My Brain and `llms.txt` from the same copy. [discovery.ts](../app/lib/library/discovery.ts) holds the pure functions that turn that data into search records and the `llms.txt` section. No new table, query, service or dependency.
- **Pick My Brain:** books are indexed automatically (type "Book": title with subtitle, introduction as summary, themes as topics, description and readership as supporting text; results go to the canonical `/publications/…` page). The Napkin Principle has a record. The interface and search logging are unchanged.
- **Sitemap:** tool addresses come from the registry; duplicates are removed. Resources and books remain automatic and uncached.
- **`llms.txt`:** the existing text is kept; a Library section is generated, headed Interactive tools, Guides, Worksheets and templates, More resources and Books (empty headings left out), with titles, short descriptions and absolute canonical addresses only. It makes no claim about indexing, ranking or citation.

#### Before and after

| Item | Library or Publications page | Pick My Brain | Sitemap | `llms.txt` |
|---|---|---|---|---|
| Reality Check | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ | ❌ → ✅ |
| Napkin Principle | ✅ → ✅ | ❌ → ✅ | ❌ → ✅ | ❌ → ✅ |
| The Monday Experiment | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ |
| Five guides | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ |
| Worksheet | ✅ → ✅ | ✅ → ✅ | ✅ → ✅ | ❌ → ✅ |
| Three books | ✅ → ✅ | ❌ → ✅ | ✅ → ✅ | ❌ → ✅ |

#### Freshness and efficiency

- Pick My Brain and `llms.txt` pick up a newly published or unpublished title within five minutes per server instance, as Pick My Brain did before. The sitemap reflects a change at once, as before.
- One pair of queries (resources, publications) every five minutes serves both; Pick My Brain's index is rebuilt only when that copy was refreshed. Six `llms.txt` requests made two database reads in a local check.
- If a source fails, its last good copy is kept (nothing, if none) and it is retried after 30 seconds. Before, Pick My Brain remembered an empty result for five minutes.
- `llms.txt` is no longer prerendered, so the build reads no database. Outside production it lists only the fixed tools and reads no database, as the sitemap already does. Without database access it still returns valid text with the tools.
- No external or AI requests, no paid service.

#### Validation

- 20 new tests ([discovery.test.tsx](../app/lib/library/discovery.test.tsx), [discovery.future-tool.test.tsx](../app/lib/library/discovery.future-tool.test.tsx)) on an in-memory database: all 12 items on their pages, in the sitemap once each, in `llms.txt` once each and found by title in Pick My Brain; a new guide, worksheet, book and a future tool registry entry appear everywhere and in the counts; drafts, unpublished, archived and incomplete records appear nowhere; unpublishing removes a title within the interval; no file path, private path or admin address in `llms.txt`; caching, failure, recovery and no-database behaviour; existing Knowledge Hub records and an essay query unchanged.
- Ranking, 217 queries (every title and search question on the site, old index against new), rerun on 2026-12-06 with the approved Napkin questions: the first result is unchanged for every query except the Napkin Principle's own (its title and questions, six queries in all), which previously found nothing. Each now returns `/resources/napkin-principle` first, and the three approved questions also do with the test fixtures' six resources and three books in the index. Adding the Napkin Principle changes no other result. Adding the books shortens or lengthens the lower results of five queries, two of them to add the relevant book.
- `SCHEDULING_DB_TESTS=0 npm test` 1,707 passed, 110 skipped; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 37 warnings, none in these files; production-mode build passed.
- Local production-mode server with a read-only stand-in database: `llms.txt` is valid plain text with the Library section as above; the sitemap has 69 unique addresses (67 plus the two tools); `/resources` and `/publications` list all twelve.
- One existing test, `app/life/page.test.tsx`, changed only to await `llms.txt` and to mock the publications read. `npm run release:check` needs a commit: not run.

#### Decisions and limitations

- The Napkin Principle's search questions are owner-approved: "How many sales does my business need to survive?", "How can I calculate the break-even point of my business idea?" and "How do I know if my business idea makes financial sense?". Hand-written question hints for other resources remain deferred.
- **Cached metadata cannot bypass access controls.** The cache feeds only `llms.txt` and Pick My Brain (a test fails if any other module imports it). It holds the same rows the public Library already reads (published, not archived) and what leaves it is a title, a short description and a canonical page link: no file path, file name, download or form address, token or admin address (tested). Resource pages, downloads, forms and consent read the database directly on every request, so unpublishing takes effect there at once; the cache only decides how long a title may stay listed in search and `llms.txt`.
- **Temporarily stale metadata.** A title that is unpublished can stay in Pick My Brain and `llms.txt` for up to five minutes per server instance (the sitemap and the pages themselves change at once); its link then shows the normal not-found page. During a database outage the last good copy is kept and retried every 30 seconds, so a title unpublished during the outage can stay listed until the database answers again, and an instance that started during the outage lists only the tools. A server restart clears the copy.
- Book results show "Book" and use the existing "Read →" button; the interface is untouched.
- The Pick My Brain list has had two records for `/work` since before this work; unrelated, left alone.
- The sitemap lists published books by address only; the database already refuses to publish a title without an author, so the page code's extra check cannot disagree.
- The cache is per server instance, so instances refresh independently within the interval.
- A new tool still needs its own page; the test checks that its page declares the registry's address, not that the descriptions match.
- Still manual, as before: contextual links from articles, IndexNow submission, question hints.
- Deferred to Step C: resource share images, structured data corrections, page titles. Also deferred: editorial links and the older public Vercel deployment. Phase 04.05 not started.

### Step C: content identity

**Built on `feat/library-content-identity` (from `main` `dee54c4`) on 2026-12-06. Owner approval, 2026-12-06:** technical implementation, structured data, metadata corrections and automatic publishing, then (after reviewing the rendered previews) the share-image compositions, with one correction: the resource-type label on the dark missing-cover card is now the Library's muted rose (`#e8b4b4`, about 9:1 on the card's ink) instead of oxblood. The compatibility redirect and the deferral of the Reality Check and Napkin Principle images to Phase 07 were approved. Not merged or deployed. Objective: every published Library item states who it is, accurately and automatically, to search engines, social platforms and AI systems. It reuses the Step B pattern (derive everything from the published item or the tool registry) and the Publications share-image pattern.

**Production update — 2026-12-07:** released through PR #30 at `184a292`; the original implementation notes and local evidence below are historical. Current status: **CLOSED — LIVE — OWNER ACCEPTED**; see the [release record](#phase-0404-cd-production-release--2026-12-07).

#### Changes

- **Resource share images.** New route `/resources/[slug]/og` ([route.tsx](../app/resources/%5Bslug%5D/og/route.tsx), [share-image.tsx](../app/lib/resources/share-image.tsx)). It fetches the resource's published cover from its public address, scales it down (no crop, no redraw) and places it whole on the site's ivory ground at 1200×630: a portrait cover beside the title and type; a wide cover alone, filling the frame. No cover, or an unreadable one, gives the existing typographic card. Unpublished and unknown slugs give a plain 404. The page's metadata ([layout](../app/resources/%5Bslug%5D/layout.tsx)) links it for Open Graph **and** X, as absolute addresses, with a short version of the cover's stored path in the address so a replaced cover is refetched. The previous `opengraph-image.tsx` is removed: it never received its slug (`params` is a promise in this Next.js version), so all six resources showed the same "Free Resources" card, and X used the site-wide image. Uses `sharp` and `next/og`, already in use for Publications; no dependency, service or generated artwork.
- **Metadata.** `/resources` had its site name twice ("Free Resources | The Modern Business Architect | The Modern Business Architect"): its title is now "Free Resources", which the site template completes. Book descriptions ended mid-sentence at exactly 200 characters; they now end at a sentence or word, with the same helper Step B uses. Everything else was reviewed and kept (see below).
- **Structured data.** One module ([library-structured-data.tsx](../app/components/resources/library-structured-data.tsx)) builds each entity by what it is:
  - Reality Check and Napkin Principle: a `WebApplication` (free, category "BusinessApplication", no price, rating or date) and a `WebPage` whose `mainEntity` is that tool. They previously carried only the Library index's `WebPage`, a wrong page. The Monday Experiment, which had none, gets the same pair (no category, as none is clearly right).
  - Six downloadable resources: the `CreativeWork` and `WebPage` are kept and linked to each other (`mainEntity`, `mainEntityOfPage`); the stray Library index `WebPage` is gone; the cover is added as `image` and the page's `primaryImageOfPage`; the audience is an `Audience` instead of a bare string; online-guide reading time and sections are unchanged.
  - Library index: the `WebPage` moves from the shared layout (where every tool, resource and sub-page inherited it) to the page itself, as a `CollectionPage`.
  - Books: the `Book` was already correct and is untouched. Its `WebPage` now says it is about that book (it said it was about the business), with the cover as its image and the same name and description as the metadata.
  - `PageStructuredData` gained three optional properties (`pageType`, `mainEntityId`, `imageUrl`); every other page is unchanged.
- **Registry.** Optional `applicationCategory` on a tool; the three tool pages render their structured data from their registry entry, and a test fails if a registered tool's page does not.

#### Before and after

| | Before | After |
|---|---|---|
| Resource page share image | the same generic "Free Resources" card for all six | the resource's own cover, whole, on ivory (X too) |
| `/resources` title | "Free Resources \| The Modern Business Architect \| The Modern Business Architect" | "Free Resources \| The Modern Business Architect" |
| Reality Check, Napkin Principle structured data | the `/resources` `WebPage` only | `WebPage` about the tool + `WebApplication` |
| Resource page structured data | `/resources` `WebPage`, `CreativeWork`, `WebPage` (unlinked) | `CreativeWork` + `WebPage` linked to it, with cover image |
| Book page `WebPage` | about the business | about the book |
| Book description | cut mid-sentence at 200 characters | ends at a sentence or word |

#### Automatic publishing

A resource published in admin gets, with no code: title, description and canonical from its fields; its own share image (cover, or the typographic card until a cover is uploaded) at `/resources/<slug>/og`; and `CreativeWork` + `WebPage` structured data. A book gets its existing metadata, share image and `Book` data, now with the clean description and a `WebPage` that points at it. A tool added to the registry and given its page with one `LibraryToolStructuredData` line gets `WebApplication` data; the test fails otherwise.

#### Included small correction: homepage hero spacing (owner request, 2026-12-06)

The fixed navigation bar (4rem) slightly overlapped the top of "You've got an idea." on first load. In [HomeHero.tsx](../app/components/home/HomeHero.tsx) the hero section gains `pt-16` (the bar's height) and its content group centres with `my-auto` instead of the section's `justify-center`: identical centring in the space below the bar, but a tall group (small or landscape screens, phones) can no longer be pushed up under it. CSS classes only; typography, composition and navigation untouched. Owner asked for no separate deployment and no extensive regression testing: it ships with this release, measured locally in a production build after the change: the headline's top edge is at or below the bar (64px) at 1440×810 (158px), 1280×620 (64px, just fitting), 1024×700 (103px), 768×900 (248px), 390×664 (137px) and 375×600 (105px); to be reviewed by the owner on the staged build.

#### Decisions and limitations

- Reviewed and **kept**, as owner-approved editorial wording: resource descriptions (four exceed 200 characters; search engines truncate them, and they are the same text as the Library cards), the capitalized title "YOU HAVE A BUSINESS IDEA - NOW WHAT?", the long book titles, and The Monday Experiment's em-dash title (it alone uses "—" rather than "|").
- **Reality Check and Napkin Principle keep the site-wide share image; only The Monday Experiment has its own. Assessed 2026-12-06 and deferred to visual harmonization (Phase 07 backlog), not straightforward:** the image renderer has no serif font, and the approved cards are set in the site's serif (Georgia) and built from interactive, animated components, so it cannot draw them. A faithful 1200×630 version needs either a bundled font file or PNG exports produced outside the repository, as for The Monday Experiment's own image: new assets and a visual decision, not a small code change. When done, each is one line (`image` in the page's metadata, or an optional registry field); the structured data already works without it.
- No `workExample` or ISBN for books: none is entered in admin, so none is claimed. No resource claims a price, rating, review or date.
- **Shared links keep working.** The old `/resources/<slug>/opengraph-image` address is a permanent redirect (one entry in [next.config.ts](../next.config.ts)) to `/resources/<slug>/og`, so a link already shared, or a platform that cached the old address, receives the resource's own image; no image logic is duplicated, and an unknown slug ends in the 404. Checked on a production-mode server (308, query string carried over harmlessly).
- Not changed: Knowledge Hub structured data, the `/publications` and Library index descriptions, navigation, presentation, access controls, URLs, discovery architecture, Pick My Brain.
- **Phase 04.04-D is consolidated into this release (owner, 2026-12-06):** it is no longer a separate implementation or release. Its final discovery validation (sitemap, `llms.txt`, Pick My Brain and the Library pages against real published data) is part of the 04.04-C production handover, reusing Step B's evidence; unchanged ranking, caching and access-control logic is not re-tested.
- Share images are cached for five minutes by the hosting layer; the real cover fetch from storage and a rendered page were not observed against production data (previews have no database): see the checks for Codex in the release handover when written.

#### Validation

- 17 new tests ([content-identity.test.tsx](../app/lib/resources/content-identity.test.tsx)) on an in-memory database: metadata (title, description, canonical, Open Graph and X image) of the six resources, three books and three tools; versioned image address; unpublished resources give no metadata and a 404 image; structured data entity by entity (one `CreativeWork`/`Book`/`WebApplication`, linked `WebPage`, no Library index entity, no price, rating, review, date or ISBN); a future resource with and without a cover and a future book; the share image for a portrait, a landscape and a small square cover, a missing cover and an unreadable one, each a 1200×630 PNG. One Step B test now also accepts a `PATH` constant for a tool's address.
- Rendered previews: [share-image-previews.jpg](website-architecture-v2/phase-04-04-c/share-image-previews.jpg) (contact sheet; full-size 1200×630 images beside it in [phase-04-04-c/](website-architecture-v2/phase-04-04-c/)) shows the real covers of Architect Your Consulting Practice and The Second Act (portrait), The Customer Architecture Map (worksheet), You Want to Start a Business. Now Find One., a synthetic wide cover (no published landscape cover exists) and the missing-cover card. All six real covers render in 40 to 200 ms to 30 to 410 KB PNGs.
- `SCHEDULING_DB_TESTS=0 npm test` 1,725 passed, 110 skipped; `npx tsc --noEmit` clean; `npm run lint` 0 errors, 37 warnings, none in changed files; `npm run build` passed (`/resources/[slug]/og` listed, `opengraph-image` gone). No browser audit: nothing visual changed.

## Phase 04.05: Pick My Brain centralization

**Built on `feat/pick-my-brain-centralization` (from `main` `d05ca63`, after PR #31 closed Phase 04.04-C/D) on 2026-12-07. Owner approval, 2026-12-07:** visual direction approved from the desktop and mobile screenshots, with one refinement (below), then release preparation authorized. Not merged or deployed. Objective: the Knowledge Hub is the one place to search; access, presentation and navigation only, no change to search.

#### Where the duplicate was

One component, rendered in two places. The Knowledge Hub shows Pick My Brain as its search line (`variant="hub"`). Every other page with the site footer (Answers, Thinking, every answer and essay, the Library, Publications, Work, Cases, About, Let's Talk and the rest) also rendered the full search block above the footer ("PICK MY BRAIN.", input, results and the Ask form), from [Footer.tsx](../app/components/Footer.tsx). The homepage and `/life` show no footer block; `/knowledge` already omitted it. No other page embeds the search.

#### What changed

- The footer's full block is replaced by a compact invitation, [PickMyBrainInvitation.tsx](../app/components/pick-my-brain/PickMyBrainInvitation.tsx): the hub's small oxblood "Pick My Brain" label, "Something specific on your mind?" and the block's own line "The answer may already be here. If it isn't, challenge accepted.", and one link, "Search the Knowledge Hub →", to `/knowledge#pick-my-brain`. Existing wording and type styles only; about half the height of the old block, no input.
- Unchanged: the Knowledge Hub and its search (component, wording, results, logging, click tracking, Ask Martin after a search, the "Ask me directly" dialog), the search engine and index, Library discovery, every API, the database and admin, navigation, URLs and all editorial pages.
- The component's unused "site" layout is left in `PickMyBrain.tsx` (deleting it would touch the protected search component for no visible gain); it can be removed in a later clean-up.

#### Refinement: Ask me directly where the page has none (owner, 2026-12-07)

`/answers` and `/thinking` (and the hub) mount their own Ask a Question dialog and offer "Ask me directly." in the page; their invitation is unchanged. Every other page with the footer now also gets a secondary "Ask me directly" link under "Search the Knowledge Hub →" (beside it on desktop, below on mobile), in the same small uppercase type, muted. It is a link to `#ask`, and the footer mounts the existing [AskDialog](../app/components/knowledge/AskDialog.tsx) on those pages only, so it opens the same private dialog, consent wording and submission (`/api/pick-my-brain/ask`) over the page being read, with that page recorded as the question's page. No new API, form or wording. The pages that mount their own dialog are listed once in `Footer.tsx` (`PAGES_WITH_OWN_ASK`); a test fails if that list and the pages that actually mount one disagree, so no page gets two question actions or none.

#### Historical links

- The invitation keeps `id="pick-my-brain"`, so `/answers#pick-my-brain` (and the same anchor on any page) still scrolls to a way into the search, one click away. `/knowledge#pick-my-brain` lands on the search itself. No redirect was needed.
- No internal link pointed at `#pick-my-brain`; answers that mention Pick My Brain in their text have no link and are unchanged. The navigation already sends Knowledge to `/knowledge`. Previous handovers list `/answers#pick-my-brain` as a deep link: it still resolves.
- Ask: on other pages a visitor now asks after searching on the hub, or with the hub's "Ask me directly." The submission itself is unchanged.

#### Validation

- Ask refinement, Chrome, 1440×900 and 390×844: `/answers` and `/thinking` have one `#ask` link and one dialog (their own; none in the invitation); an answer, the Napkin Principle and `/work` have one `#ask` link (the invitation's) and one dialog; clicking it opens "Ask me directly." with the privacy wording; no sideways scroll, no console errors. Screenshots `desktop-` and `mobile-article-invitation-ask.png`, `-article-ask-dialog.png`. Nothing was submitted.
- Tests: two added to [knowledge.test.tsx](../app/knowledge/knowledge.test.tsx): on `/answers`, `/thinking`, an answer and `/resources`, the footer shows the invitation with the `pick-my-brain` id and the hub link, and no form or input; the hub still has its search with the anchor. Existing tests (one Pick My Brain on the hub, the anchor's scroll margin) pass unchanged.
- Local production build, Chrome, 1440×900 and 390×844: `/answers#pick-my-brain` lands with the invitation in view and no input; its link opens `/knowledge#pick-my-brain` with the search visible; `/thinking` shows the invitation, no sideways scroll, no console errors. Screenshots: [phase-04-05/](website-architecture-v2/phase-04-05/) (`desktop-` and `mobile-answers-anchor.png`, `desktop-` and `mobile-knowledge-search.png`).
- `SCHEDULING_DB_TESTS=0 npm test` 1,727 passed, 110 skipped; `npx tsc --noEmit` clean; lint clean on changed files; production build passed.
- Reused, logic unchanged: Step B's ranking, caching, access-control and discovery evidence and the 04.04-C/D production validation. No search was run (searches are logged; the search code is untouched).

#### Decisions and limitations

- This reverses the Phase 03A decision that kept the full block on `/answers` and `/thinking` for visitors arriving from search engines and AI recommendations (marked superseded above). They now reach the search in one click.
- Fewer searches and fewer Ask submissions may come from article pages; the Pick My Brain admin report shows the effect after release.
- Not verified: real Safari, physical devices, screen readers; production search behaviour (unchanged code).

## Phase 04.06: Books & Publications harmonization

**Built on `feat/books-publications-harmonization` (from `main` `cb2ec1f`) on 2026-12-12. Owner approval, 2026-12-12:** proposal approved with one refinement (retain the serif introductions: "coherence, not uniformity", books as flagship intellectual property within the Library), then the desktop and mobile screenshots approved with no further design changes, and release preparation authorized. Not merged or deployed. Objective: `/publications` and `/resources` read as two departments of the same publishing house; presentation only.

#### What changed

- [Publications page](../app/publications/page.tsx): compact masthead built like the Resources one (imprint line, title, the existing description as standfirst, ink rule above the catalogue).
- [PublicationCatalogue.tsx](../app/components/publications/PublicationCatalogue.tsx): one book per row. Covers stand whole and uncropped, in their own proportions, on stone display panels with a shelf line. On phones the cover sits beside availability and title, with the introduction below. Serif titles, subtitles and introductions retained; stronger "About the publication" link; tighter vertical spacing.
- Unchanged: content, order, publication status, retailer links, individual book pages, the homepage feature, the admin and its preview, `PublicationCover`, database, APIs, URLs, metadata, structured data, sitemap, search and discovery, dependencies.

#### Validation

- `SCHEDULING_DB_TESTS=0 npm test` 1,727 passed, 110 skipped; `npx tsc --noEmit` clean; lint clean on the publications folders; `npm run build` passed.
- Local production build in Chrome (1440×900, 390×844, 320 and 768 wide), against a read-only stand-in database holding the three publications' live public content: three books, no sideways scroll, clipped titles or console errors; every cover loaded and whole. Screenshots: [desktop](website-architecture-v2/phase-04-06/desktop-publications.png), [mobile](website-architecture-v2/phase-04-06/mobile-publications.png).

#### Limitations

- Phone covers are smaller than before (about 117px wide, was 144px) because they share the first line with the title; the page is shorter (2,737px, was 3,325px). Desktop is slightly longer (2,468px, was 2,324px) with larger covers.
- Introductions are still cut off after four lines, as before.
- Not verified: real Safari, physical devices, screen readers; the empty, single-title and missing-cover states in a browser.

## Independent knowledge enrichment: Answer 019, "How do I reach more potential customers?"

**Built on `feat/answer-019-reach` (from `main` `1cf2bd5`) on 2026-12-22; application commit `483cb52`. The owner approved the implementation and the final readability and diagram pass, and authorized release preparation. Not merged or deployed.** An independent content initiative, outside the Phase 05 roadmap: the owner approved placing the article, its structure, the framework design and the final editorial adjustments in three review stages (repository inspection, editorial and design proposal, implementation).

#### What was added

- The Answer, [`/answers/how-to-reach-more-potential-customers`](../app/answers/how-to-reach-more-potential-customers/page.tsx), built exactly like Answer 018: `content.ts`, `layout.tsx`, a server-rendered `page.tsx`, `approved-article.md` and `content.test.tsx`, which fails if the published text differs from the approved text by one character (links aside) and checks that the framework, pull quotes, links and registrations are present.
- **The Three Dimensions of Reach**, Martin Dubreuil's conceptual framework, as a native HTML figure (an ordered list in three columns from a wide screen up, stacked below), with no image. The caption names it a business architecture framework by Martin Dubreuil; the end note says it is a conceptual framework, not validated research.
- Registration: Answers catalogue (019, featured; 018 no longer featured), the publications related-reading index (guarded by its own test), sitemap, Pick My Brain (twelve natural-language questions and topics) and `llms.txt` (one line). `robots.txt` and every crawler policy are unchanged.
- Metadata and structured data as Answer 018: exact title without the site suffix, `Article` and `BreadcrumbList`, the existing Martin Dubreuil person and business entities.
- Five reciprocal links, one sentence or card each: the ideal-customer essay, the ideal-customer-profile answer (a Related card), the restaurant consulting answer, the financial-risk answer and The Being Economy. None of these pages has a protected approved-text test.

#### Readability and diagrams (final pass, 2026-12-22)

Body text 19px on a laptop (18px on phones) at 1.7 line height, in a 736px column; section headings 30px (26px on phones) at regular weight; closing and muted text raised to at least 7:1 contrast; consecutive one-line paragraphs sit closer (14px) than longer ones (24px). Three diagrams, in plain HTML and CSS with fine SVG lines hidden from assistive technology, each with its words as a real list: the evolution of distribution, the architecture of connected touchpoints (an illustrative journey, not a fixed sequence) and The Three Dimensions of Reach (three equal circles joined to one centre, no overlap, order or proportion implied). The approved fixture changed only by those diagram lists and captions; the article wording is untouched. The diagram file sits beside the article; lift it to a shared component only when a second article needs it.

#### Facts and sources

Checked against official documentation on 2026-12-22: TikTok's recommendation page and 2020 newsroom post (interest prediction; follower count is not a direct factor), Instagram Ranking Explained (2023; Feed mixes followed and recommended content, Stories are followed accounts, Explore and Reels mostly accounts not followed), YouTube's help page (watch history primary, subscriptions one signal), LinkedIn Engineering (2016; relevance ranking by predicted interaction) and Meta's 2023 newsroom page (systems recommending "unconnected" content from accounts people do not follow). No percentages are quoted. A figure for LinkedIn network share that appeared in a search summary is **not** on the cited page and is not used. The follower counts and the consultant example are labelled hypothetical; "the economy of interest" is Martin's own term.

#### Future improvements (recorded only, not part of this release)

- **Long-form editorial readability:** evaluate whether the typography and paragraph rhythm introduced in Answer 019 should become the standard across existing Answers and Thinking articles.
- **Intellectual visualization:** use Answer 019 as the first reference for architectural diagrams, conceptual frameworks, methodologies and visual representations of Martin Dubreuil's professional intelligence. Extract reusable components only when later articles show a genuine need.

Neither initiative is authorized or started.

#### Limitations

- LinkedIn's source is dated 2016 and Instagram's 2023; the article says platforms differ and change. TikTok, YouTube and Meta pages show no publication date.
- The article's publication date (2026-12-22) must be updated if release slips.
- Resource `/resources/build-the-bridge-first` is database-driven: confirmed public and in the production sitemap on 2026-12-22.

## Production baseline

Recorded after the Phase 04.06 promotion, 2026-12-12; confirm in Vercel before any later release. Documentation-only main commits do not require promotion.

- **Repository baseline:** `main` at `530c5a02e543793d22aa898e8b8ac7f816ae8610`, PR #34; release documentation on a separate documentation-only branch.
- **Live application:** Phase 04.06, `530c5a02e543793d22aa898e8b8ac7f816ae8610`, deployment `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L`, [deployment](https://mba-site-i51w1pqm3-martindubreuil13-bytes-projects.vercel.app). Ready / Current on modernbusinessarchitect.com; **CLOSED — LIVE — OWNER ACCEPTED**. `autoAssignCustomDomains=false` confirmed after promotion/restoration.
- **Rollback:** Phase 04.05, `222c26a8831f8bc4bb629dc9f5095bc26830ae42` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`, [retained Ready deployment](https://mba-site-iiquif8io-martindubreuil13-bytes-projects.vercel.app). No schema/data/environment change; rollback restores the prior Publications presentation.
- Earlier: Phase 02, merge `671d848cd72ddef2f0322bbd0c4187384f9c8295` ([PR #16](https://github.com/martindubreuil13-byte/mba-landing/pull/16)), deployment `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne`, [deployment URL](https://mba-site-jqcx561e0-martindubreuil13-bytes-projects.vercel.app).
- Phase 02 safeguards: `autoAssignCustomDomains=false` confirmed before merge, on the Ready staged build and after promotion/restoration. Phase 01 stayed live until the separately approved promotion. No other saved configuration or flags were changed.

- Previous accepted release and Phase 02 rollback target: Phase 01, merge `0d455c7c73e81856caf7b4cddc8faef1ec3e01e5` ([PR #14](https://github.com/martindubreuil13-byte/mba-landing/pull/14)), deployment `dpl_HnjHnEfhzmX2K5VKCJeKeak2oejQ`, [deployment URL](https://mba-site-cz5zwsdmz-martindubreuil13-bytes-projects.vercel.app). Personally tested and accepted by the owner.
- `main` at the start of Phase 02: `823101f` (PR #15, documentation only).
- Rollback target recorded before the Phase 01 release: `dpl_h6oRdzAqU9QC3E3CdfJr1s7bWt1m`, commit `34be4b22e781a2e3ecf99ac434b7980b71ae8c6c`, [rollback deployment](https://mba-site-1rmye144x-martindubreuil13-bytes-projects.vercel.app).
- `autoAssignCustomDomains=false` was confirmed throughout the Phase 01 release. Check it again for every release, per [WORKFLOW.md](WORKFLOW.md#6-staged-vercel-deployments-and-explicit-promotion).
- Merging and promoting each need the owner's explicit approval.
- `main` at the Phase 03A release candidate: `90c0649bd52918c76038863eacb84360be78a5aa` (PR #17, documentation only, on top of the live release).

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

From Phase 04.04-C (2026-12-06): share images for The Business Idea Reality Check and The Napkin Principle in their approved Library identities (ink with the thirteen measures; oxblood with the drawn napkin), 1200×630, as The Monday Experiment already has. Needs a serif font or PNG exports; see [Step C](#step-c-content-identity).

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

- `/thinking` scrolls sideways by 12px at 320px in production (present before Phase 01). Resolved by the released Phase 03A page.
- The five-essay search gap is corrected in the released Phase 03A (PR #18).
- `/business-rearchitecture` and the `/work/business-re-architecture` program have similar names.
- `app/globals.css` still carries an unused dark theme on `body`, which shows through translucent surfaces.
- `app/components/ui/Navbar.tsx` is not imported anywhere.
- `app/answers/layout.tsx` emits duplicate `WebPage` structured data on every Answer.
- Individual Answers use the default social sharing image.
- Two Vercel projects (`mba-site`, the production one, and `mba-landing`) build every push. Previews require Vercel sign-in and cannot show database-backed pages.
- Future performance optimization (recorded at Phase 04.03, not to be addressed in it): resource covers are served as uploaded. The largest, Architect Your Consulting Practice, is about 2.3 MB, and The Second Act about 1.5 MB.
- Local only: `GET /api/qualify/challenge` answers 404 while stored inquiries are switched off, which they are locally, so `/lets-talk` logs a console error there. This is the route's [documented behaviour](../app/api/qualify/challenge/route.ts), not changed by any Library phase.


### Phase 03A approved functional verification — 2026-12-03

- The owner authorized adding the five missing Thinking essays to the existing static index, with tests and documentation. All 14 Thinking essays now have exactly one matching search record and title retrieval coverage; five natural-language queries retrieve the added essays in the top three. Unrelated queries retain the existing no-match behavior. No backend, ranking, visual or infrastructure changes.
- One live submission, clearly prefixed `[RELEASE TEST — NOT A VISITOR QUESTION]` and marked `qzvx20261203`, succeeded on `/answers`. Stored record: `9cb6f401-161d-4412-b36d-76883f3bd6c0`, created `2026-12-03T14:32:30.001538Z`. Codex verified it in the signed-in Safari admin interface at `/admin/pick-my-brain`. All seven original records remained byte-for-byte unchanged by a before/after aggregate fingerprint; eight questions are now present. Retain the labelled test record.
- `email_sent=true` confirms the existing notification provider accepted the send. Inbox delivery was not independently confirmed in connected mailboxes. Storage and admin access work, so the existing submission feature remains enabled. No second test submission or fallback message.
- Local checks after the correction: 1,665 tests passed, 110 skipped; type checking passed; lint passed with 37 existing warnings. Build and release-guard results are recorded in the PR. Database integration tests remain skipped. Earlier browser regression used a stand-in database; a complete physical-device, cross-browser or screen-reader audit has not been repeated. Safari admin visibility is directly verified.
- Confirmed production and rollback baseline: `671d848cd72ddef2f0322bbd0c4187384f9c8295`, deployment `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne`, <https://mba-site-jqcx561e0-martindubreuil13-bytes-projects.vercel.app>. `autoAssignCustomDomains=false` was confirmed during release preparation. PR #18 remains subject to separate owner merge and promotion approvals; no Phase 03A production release is recorded yet.
- Deferred: remove redundant Pick My Brain sections while preserving legacy links; improve question dialog typography/readability; admin question and perspective management; publication, attribution and marketing consent; future editorial intelligence and lead management. No Phase 03B or Library work.


### Phase 03A production release — 2026-12-03

The owner separately approved merging PR #18 at expected head `31618cc04cdca9244b733267712aab87d9bdaefc`, then explicitly approved promoting the verified deployment below. Codex performed both actions through the established controls.

| Item | Recorded result |
|---|---|
| Live URL | <https://modernbusinessarchitect.com/knowledge> |
| Merge and deployed commit | `db3c3ca512c6db637caa936af51df1b5a8ebd2b4` (PR #18) |
| Production project | `mba-site` / `prj_XDFxc5oBVQXeqC29VsGSmPNKms1P`, team `team_xkjfMQVPT7NitvHLzx4zA8vh` |
| Promoted deployment | `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw`, <https://mba-site-70w53su07-martindubreuil13-bytes-projects.vercel.app> |
| Domain confirmation | Vercel Ready / Current, canonical domain mapped to this deployment and exact commit |
| Rollback deployment | `dpl_8f4QrSF2kymCEh1b3aATdDuhr1Ne`, commit `671d848cd72ddef2f0322bbd0c4187384f9c8295`, <https://mba-site-jqcx561e0-martindubreuil13-bytes-projects.vercel.app>; retained and Ready |
| Domain assignment safeguard | `autoAssignCustomDomains=false` before promotion; explicitly restored to false immediately afterward and visually confirmed unchecked |
| Validation before release | 1,665 tests passed / 110 skipped; types, lint (37 existing warnings), build and release guard passed; both Vercel checks green; merged-commit CI passed, run `47131257579` |

Production verification:

- All 14 targeted requests returned HTTP 200 without server-error content: Knowledge Hub, Questions & Answers, Thinking, Work, Let's Talk, Business Re-Architecture, Publications, both consulting resource pages, public booking, representative Thinking and Answer articles, sitemap and llms.txt. Both discovery files include `/knowledge`.
- Live primary navigation retains direct Knowledge and Let's Talk links. Architecture opens with its expected commercial destinations; Business Re-Architecture remains accessible in the footer. Thinking renders all 14 entries; Questions & Answers responds with the released index.
- Live Pick My Brain retrieves Architecting Intelligence. Its contextual question dialog opens with the query prefilled and name/email fields, and closes without sending. All five previously missing essays were individually retrieved through this exact deployment during staging. Existing production question storage and signed-in admin access were verified with the single explicitly authorized labelled test; seven original records unchanged. No second question submission was made.
- Public Complementary Session calendar shows available dates and time counts. No booking, payment, extra mail, schema change or provider configuration change was made.
- Post-promotion deployment error/fatal log scan returned no records in the latest ten-minute window. This is a targeted smoke test, not a claim of exhaustive monitoring.

Outstanding limitations, retained without changes:

- Question email provider acceptance is confirmed; independent inbox delivery is unverified. The owner explicitly accepted this as a non-blocker because storage and admin access work.
- Existing Google and Zoom webhook endpoints return `503 Webhook not configured`. Calendar availability, Google connection, Zoom authentication and recovery worker were verified; Resend webhook rejects unsigned requests and existing recorded webhook events are processed, with no failed or stuck events observed. This frontend release changes none of the backend/admin code or provider configuration.
- Authenticated operational checks used the existing live Safari admin session; staged admin authentication rejection was verified separately. Full physical-device, screen-reader, cross-browser and JavaScript-disabled audits were not repeated. Earlier implementation browser checks used a stand-in database; database integration tests remain skipped.
- Deferred product/design work remains as previously recorded. No Phase 03B or Phase 04 work was started.

**Owner acceptance and formal closure — 2026-12-03.** The owner explicitly stated: "Phase 03A production release tested and accepted by the owner." This records personal owner acceptance, not an agent inference. Phase 03A is formally closed. Production remains `db3c3ca` / `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw`; the recorded rollback and deployment safeguards remain in place. The owner authorized merging documentation PR #19 after documentation-only review and green checks, synchronizing local main, and ending the development session. No further production promotion or branch deletion. Phase 03B and Phase 04 remain pending architectural approval; no additional development is authorized. Outstanding limitations above remain recorded.


### Phase 04.01 production release — 2026-12-04

The owner explicitly approved merging PR #20 at `b4c580592a8c36ca5acee6449ba70900503d2934`, then separately approved promotion of the verified production-target build. No application or design changes were made during release operation.

| Item | Result |
|---|---|
| Live | <https://modernbusinessarchitect.com/resources>, Vercel Ready / Current |
| Merge and production commit | `80c11b2565b33cb6f6aca3db9657ebed8a32a0ef` |
| Deployment | `dpl_49uHej2rLn8Yemn4h238rap33cuS`, <https://mba-site-kzf3pt7vo-martindubreuil13-bytes-projects.vercel.app> |
| Project | `mba-site` / `prj_XDFxc5oBVQXeqC29VsGSmPNKms1P`, team `team_xkjfMQVPT7NitvHLzx4zA8vh` |
| Rollback retained | `db3c3ca512c6db637caa936af51df1b5a8ebd2b4` / `dpl_FmyLxqjakvmcXAV6oGXLPnuM3Qiw`, <https://mba-site-70w53su07-martindubreuil13-bytes-projects.vercel.app>; confirmed Ready after promotion |
| Domain assignment safeguard | `autoAssignCustomDomains=false` before merge and promotion; explicitly restored after promotion and visually confirmed unchecked |
| Checks | PR verify and both Vercel checks passed; merged-commit CI passed, run `47333427897`; release guard passed (223 protected route files, three admin tabs) |

Verification against real published resource data:

- Eight unique assets: Interactive Tools contains Reality Check then Napkin Principle. Guides contains Architect Your Consulting Practice, The Second Act, Build The Bridge First, You Want to Start a Business. Now Find One., then YOU HAVE A BUSINESS IDEA - NOW WHAT?. Worksheets & Templates contains The Customer Architecture Map. This matches database types and featured/newest ordering inside each collection; empty More Resources is hidden.
- Before promotion, all eight staged pages opened with expected content and controls. All card text, cover URLs and CTA destinations exactly matched the previous production page. All six covers loaded after scrolling. Existing acquisition fields/buttons remain present; the Bridge unlock dialog opens and closes normally.
- After promotion, the live collection order and all eight links were reconfirmed; all six covers loaded. Visual checks at 1440px desktop and 390px mobile showed the approved layout and no horizontal overflow. Temporary viewport overrides were reset.
- All 14 live smoke requests returned HTTP 200 without server-error content: `/resources`, all eight asset URLs, Knowledge Hub, Publications, Work, Let's Talk and Complementary Session booking. Staged booking availability showed actual available dates/times; no booking was made.
- Post-promotion error/fatal runtime-log query returned no records in its ten-minute window. This is a targeted smoke check, not exhaustive monitoring.

Limitations retained: forms were not submitted; email delivery and gated downloads were not exercised; More Resources has no real published member and relies on test coverage; no full physical-device, Safari/Firefox or screen-reader audit. Existing Library audit backlog and previously documented operational limitations remain unchanged. No database, API, admin, acquisition, consent, email or infrastructure changes; no Phase 04.02 implementation.

**Owner acceptance and formal closure — 2026-12-04.** The owner explicitly stated: "Phase 04.01 production acceptance confirmed." This records owner acceptance, not an agent inference. Phase 04.01 is formally closed. The owner authorized recording acceptance, merging documentation PR #21 after required checks, and synchronizing local main. Production remains `80c11b2565b33cb6f6aca3db9657ebed8a32a0ef` / `dpl_49uHej2rLn8Yemn4h238rap33cuS`; the previous production rollback target and `autoAssignCustomDomains=false` remain preserved. No further deployment, branch deletion or Phase 04.02 implementation. Outstanding limitations remain documented.


## Phase 04.02 production release — 2026-12-04

**Live, owner accepted and formally closed on 2026-12-04.** The owner separately authorized merging PR #22 at `13bca00`, then promoting only the verified deployment below. No further development, redesign, branch deletion or Phase 04.03 work.

| Item | Recorded result |
|---|---|
| Main / merge | `33f6664d7e307617390e2f8c67bc49b085b3b443`, PR #22 |
| Production | `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy`, [deployment](https://mba-site-4brwoxwpc-martindubreuil13-bytes-projects.vercel.app) |
| Domain | <https://modernbusinessarchitect.com/resources>; Vercel Ready / Current with exact commit confirmed |
| Project / team | `mba-site` / `martindubreuil13-bytes-projects` |
| Rollback | `80c11b2565b33cb6f6aca3db9657ebed8a32a0ef`, `dpl_49uHej2rLn8Yemn4h238rap33cuS`, [retained Ready deployment](https://mba-site-kzf3pt7vo-martindubreuil13-bytes-projects.vercel.app) |
| Safeguard | `autoAssignCustomDomains=false` before merge and promotion; explicitly restored after promotion and confirmed off in Production settings |
| Required evidence | Existing 1,674 tests passed / 110 skipped, clean types, lint 0 errors / 37 warnings, build and release guard passed; merged-commit CI [47345420335](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47345420335) passed; both Vercel checks passed |

Staging used real production resource data on this exact deployment: All 8, Interactive Tools 2, Guides 5, Worksheets & Templates 1; every filter and return to All passed at desktop 1440px and mobile 390px, with keyboard Enter/Space and no horizontal overflow. All eight destination pages and acquisition controls were present. Cards, descriptions, covers and URLs matched the prior production catalogue. All six covers loaded. Actual Safari JavaScript-disabled verification showed all eight resources and working collection anchor links; JavaScript was restored afterward. Knowledge, Publications, Work, Let's Talk and public booking availability passed targeted staged checks.

After promotion, live counts and every filter were rechecked: 2 / 5 / 1 / 8, with All restoring the complete catalogue. All six cover images loaded. All eight resource URLs returned HTTP 200 without an application-error response. Knowledge, Publications, Work, Let's Talk and Business Re-Architecture also returned HTTP 200. The live catalogue browser console had no errors; deployment error/fatal logs returned no entries in the sampled ten-minute window.

Limitations retained: no form submissions, real bookings, email-delivery or gated-download tests; no physical-device or screen-reader audit. More Resources is empty and relies on existing automated coverage. Selection resets to All after reload/back; existing detail prefetch may read the database. Approved serif and spacing remain unchanged. Existing Library audit backlog and operational limitations remain unchanged. No backend, database, admin, environment, infrastructure or acquisition changes.

**Owner acceptance and formal closure — 2026-12-04.** The owner explicitly stated: "Phase 04.02 production release accepted." Phase 04.02 is formally closed. The owner authorized recording acceptance, merging documentation-only PR #23 after required checks, and synchronizing local main. Preserve production `33f6664` / `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy`, rollback `80c11b2` / `dpl_49uHej2rLn8Yemn4h238rap33cuS`, all branches and `autoAssignCustomDomains=false`. Outstanding limitations above remain recorded. No further production promotion, application changes or Phase 04.03 work. End the development session.


## 04.02-E01 production release — 2026-12-05

**CLOSED — LIVE — OWNER ACCEPTED.** The owner explicitly authorized this controlled release, including merge and promotion subject to verification gates. Creative direction remained frozen. No unrelated application, backend, database or infrastructure changes; no branch deletion or Phase 04.03 work.

| Item | Result |
|---|---|
| Candidate | `feat/monday-experiment`, approved head `237a772777b8a04d88d1bfd617320837f48c482b`; application `137ca61c876bf0dd2bda315fbd99992909fc8db1` |
| Prior repository / production | `48dbbfb` (PR #23 closed Phase 04.02) / `33f6664`; independently confirmed |
| PR / merge | [PR #24](https://github.com/martindubreuil13-byte/mba-landing/pull/24), `a6c0c1206d75dce108054ea7dbd53334e9011a15` |
| Production | `dpl_FEh873feWxU2gKj81dpaGP469YTK`, [deployment](https://mba-site-6p9ushbue-martindubreuil13-bytes-projects.vercel.app), `mba-site` / `martindubreuil13-bytes-projects` |
| Live | <https://modernbusinessarchitect.com/life>, confirmed Ready / Current and exact merge commit |
| Rollback | `33f6664d7e307617390e2f8c67bc49b085b3b443` / `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy`, [retained Ready deployment](https://mba-site-4brwoxwpc-martindubreuil13-bytes-projects.vercel.app) |
| Safeguard | `autoAssignCustomDomains=false` before merge, after merge/staging, and explicitly restored and visually confirmed off after promotion |
| CI | Head push [47510286783](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47510286783), PR [47510872993](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47510872993), merged commit [47511201889](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47511201889): all passed; both candidate Vercel checks passed |

Verification:

- Reused Claude's clean full validation: 1,688 tests passed, 110 skipped, clean types, lint 0 errors / 37 warnings, successful build. Independently reran 13 focused model/page tests and release guard (224 protected routes, three admin tabs): passed. Diff from application commit to approved tip is documentation only; application tree after merge matches the approved application commit.
- Reviewed the true-map-first paint and timer completion safeguards plus Claude's documented Chrome/WebKit withheld/stalled-frame regression results. Those browser scenarios are documented evidence; no committed animation-stall browser harness was found in the candidate. Independent hosted preview and live screenshot sampling counted actual square colors, not just labels/calculation.
- Default: total 2,452; red 1,774; yellow 542; green 136; remaining 678. Repeated 0/2/5/8/10 scores and reversals passed: yellow 678/542/339/136/0 and green 0/136/339/542/678, red unchanged. Final visible revelation numbers matched yellow pixels in every sampled settled state. Preview and live screenshot pixel results passed. Count-up is intentionally animated when first entering view.
- Reset, legend highlighting/toggle and keyboard control, ages 10/100 with ordered-age adjustment and zero-Monday state passed. Desktop 1440px and mobile 390px checks passed; mobile dock and repeated endpoint controls worked; no horizontal overflow or observed experiment console errors. Temporary viewport overrides reset.
- Staged production build used real published resource data: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1; all filters and return to All passed. The original eight cards' text, cover URLs and destinations exactly matched the recorded previous production catalogue; Monday is the third tool linking to `/life`. Live filters/counts reconfirmed. Existing footer and Pick My Brain remain present on `/resources`.
- Staged invitation navigated to `/lets-talk`; public `/book/complementary-session` loaded actual available dates/times. No forms or bookings submitted. Live destination and booking route returned HTTP 200.
- Twenty-two live read-only smoke requests passed HTTP 200 without server-error content: experiment, Library, home, Knowledge, Publications, Work, Business Re-Architecture, Privacy, Let's Talk, booking, all eight existing resource URLs, sitemap, llms.txt, robots and share image. `/life` canonical is `https://modernbusinessarchitect.com/life`, `index, follow`; Open Graph image and Twitter large-image metadata correct. Sitemap and llms.txt contain `/life`; share image loads.
- Owner separately approved one labelled live search, `Release QA — I dread Monday mornings`. Pick My Brain returned The Monday Experiment (`/life`) as its only result. This creates the existing search analytics record, not a question submission or email. No additional search/click logging tests or IndexNow submission.
- Admin sign-in page is accessible and protected; authenticated tabs were not inspected. Sampled ten-minute deployment error/fatal logs returned no records. Rollback remains Ready.

Remaining limitations: original owner-browser animation trigger is unknown; real Safari inspection was unavailable in this computer session (no accessible Safari window), despite prior WebKit regression evidence. Physical-device, Firefox, screen-reader/color-vision validation and authenticated admin-tab checks remain unverified. No form submission, real booking, email or gated-download test. The prior intermittent unrelated scheduling consent test did not block the successful CI runs and was not changed. No production database configuration or data changes apart from the separately authorized existing search analytics entry; ordinary site analytics may record visits.

**Owner acceptance and formal closure — December 5, 2026.** The owner confirmed: "The Monday Experiment has been personally tested on desktop and mobile and is approved." Status: **CLOSED — LIVE — OWNER ACCEPTED**. This is explicit owner acceptance, distinct from the agent verification limitations retained above. The owner authorized updating these three release documents, merging documentation-only PR #25 after required checks, and synchronizing local main. Preserve live `a6c0c12`, rollback `33f6664`, `autoAssignCustomDomains=false` and every branch. No application changes, additional production promotion or Phase 04.03 implementation. End the session.


## Phase 04.03 production release — 2026-12-05

**ACCEPTED — CLOSED.** The owner authorized this controlled release, including merge and promotion subject to gates. The creative design stayed frozen. Phase 04.04 was not started.

| Item | Result |
|---|---|
| Candidate | `feat/library-resource-presentation`, approved head `9deb0e56e09fc5d109fbde19364880bfcf0dc62e`; application `0fd661f30f55f0496fe30ecd518e53f0c80ee651` |
| Prior baseline | Main `cfaa920`; 04.02-E01 closure and owner acceptance independently confirmed; prior production `a6c0c12` |
| PR / merge | [PR #26](https://github.com/martindubreuil13-byte/mba-landing/pull/26), `c51d1e0c75879fde3f0011f07bccb0fea9b9bfe3` |
| Production | `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V`, [deployment](https://mba-site-hmfxdur4m-martindubreuil13-bytes-projects.vercel.app), project `mba-site` / `martindubreuil13-bytes-projects` |
| Live | <https://modernbusinessarchitect.com/resources>, confirmed Ready / Current with exact merge commit |
| Rollback | `a6c0c1206d75dce108054ea7dbd53334e9011a15` / `dpl_FEh873feWxU2gKj81dpaGP469YTK`, [retained Ready deployment](https://mba-site-6p9ushbue-martindubreuil13-bytes-projects.vercel.app) |
| Safeguard | `autoAssignCustomDomains=false` before merge and on staged build; explicitly restored after promotion and visually confirmed off |
| CI | Head push [47528143105](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47528143105), PR [47529208639](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47529208639), merged commit [47529530851](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47529530851): passed; both candidate Vercel checks passed |

Independent verification:

- Exact references and documentation-only difference after the application commit confirmed. Only eight Library frontend presentation files plus documentation/screenshots changed. Existing full validation reused: 1,688 tests passed /110 skipped, clean types, lint 0 errors /37 warnings, successful build. Independently reran ten Library tests and release guard (224 protected route files, three admin tabs): passed. Clean separate Codex checkout used; unrelated branches and original checkout's untracked Phase 03A screenshot folders were not touched.
- Production-target staged build tested with actual published data, without connecting a preview to production. Counts All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1. Each filter and return to All passed at desktop 1440px and mobile 390px; 768px tablet reviewed. Keyboard Enter/Space activation and visible focus outline confirmed. No horizontal overflow at all three widths; temporary viewport override reset.
- Compact masthead/selector, three distinct tool illustrations, five-guide shelf and worksheet drafting layout reviewed against the approved screenshots. All nine destination URLs, titles/order and six original cover URLs matched the pre-release catalogue exactly. All six images loaded and use `object-fit: contain`; complete artwork shown without stretching/cropping. Existing audience text, descriptions and CTAs preserved in their approved new positions. No cover optimization.
- All nine staged destinations opened with expected content. The six resource acquisition forms/unlock controls remain present; the online Bridge guide and conventional resource detail presentation are unchanged. No form submission, booking, email or download test. Tool entry controls remain present.
- `/life` source/model unchanged; staged and live slider endpoint and reset smoke checks passed (default 1,774 red /542 yellow /136 green; 10/10 gives 1,774 /0 /678). Books & Publications source unchanged; staged and live main text and publication destinations exactly matched the recorded previous production page.
- After promotion, Ready / Current and custom-domain commit confirmed. Live counts/filters, desktop/mobile layout and six loaded contain-fitted covers reconfirmed. Eighteen read-only live smoke requests returned HTTP 200 without server-error content: Library, Monday Experiment, Publications and Architecting Intelligence, home, Knowledge, Work, Let's Talk, inquiry challenge, booking and all eight existing resource URLs.
- `/api/qualify/challenge` returned HTTP 200 in production. The documented local inquiry-disabled 404 was not reproduced on the production build. Staged Library/Let's Talk and live Library console checks showed no errors; sampled ten-minute deployment error/fatal logs returned no records.

Limitations retained: no real Safari/Firefox, physical-device or screen-reader audit; no forms, real bookings, email, gated downloads or database integration tests. Authenticated admin tabs were not reverified in this presentation-only release; release guard preserves all three. Napkin card-viewed analytics code is retained, but event delivery was not inspected or used to create an analytics-specific test. More Resources is empty in production; extra-resource layout evidence comes from Claude's stand-in checks. Large covers (about 2.3 MB and 1.5 MB) remain the documented deferred performance opportunity. Phone guide depth and other accepted presentation characteristics remain in the handover. No backend, database, admin, navigation, acquisition, consent, email or download changes. No production data modifications or unnecessary emails/forms/bookings.

**Owner acceptance and formal closure — December 5, 2026.** The owner personally reviewed the live Library on desktop and mobile and explicitly approved both. Phase 04.03 is **ACCEPTED — CLOSED**. This is owner acceptance, distinct from the agent testing limitations retained above. Owner authorized completing/merging documentation-only PR #27 after required checks and synchronizing local main. Production remains `c51d1e0` / `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V`; preserve rollback `a6c0c12` / `dpl_FEh873feWxU2gKj81dpaGP469YTK`, `autoAssignCustomDomains=false`, all branches and untracked folders. Retain all testing limitations and deferred cover-performance improvements. No application changes, additional promotion or Phase 04.04 work. End the session.


## Phase 04.04-B production release — 2026-12-06

**CLOSED — LIVE — OWNER ACCEPTED.** Released under the owner's risk-proportionate protocol: one consolidated targeted validation of the exact production-target build, then one controlled promotion. No repeated application validation after promotion, unrelated audits or implementation.

| Item | Result |
|---|---|
| Candidate | `feat/library-discovery-architecture`; application `dbb4e819862530286b1dfb28fa8d42f494a3eff8`, approval/audit `277a173027d7900e49d1271d0329a49e6cb20d9c`, handover/head `26f050e1204e1c069b04216e3e009861c95d3d8b` |
| Prior baseline | Main `3ad1894`; production `c51d1e0`; identities and approved scope independently confirmed |
| PR / merge | [PR #28](https://github.com/martindubreuil13-byte/mba-landing/pull/28), `6d2f7f997a0939acade3e24f3a94bc33e8e8268e` |
| Production | `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`, [deployment](https://mba-site-k455yqre2-martindubreuil13-bytes-projects.vercel.app), `mba-site` / `martindubreuil13-bytes-projects` |
| Domain | <https://modernbusinessarchitect.com>; Ready / Current and exact merge commit confirmed after promotion |
| Rollback | `c51d1e0` / `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V`, [retained Ready deployment](https://mba-site-hmfxdur4m-martindubreuil13-bytes-projects.vercel.app) |
| Safeguard | `autoAssignCustomDomains=false` before merge, on staged build, and explicitly restored/confirmed after the single promotion |
| CI | Head push [47645910862](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47645910862), PR [47647014569](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47647014569), merged commit [47647366230](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47647366230): passed; both candidate Vercel checks passed |

Evidence reused from the exact unchanged application candidate: 1,708 tests passed /110 skipped; release guard passed (224 routes, three admin tabs); types, lint (0 errors /37 warnings) and build passed; ranking, publication/unpublication, cache and access-control tests passed. Differences after the application commit were documentation only. No repeat full suite, local build or broad browser regression audit.

Consolidated validation on the exact staged production build, using existing published data:

- `/llms.txt` rendered as `text/plain`, UTF-8. Opening, Services and Discovery text remained. Generated groups: Interactive tools 3, Guides 5, Worksheets and templates 1, Books 3 (12 items total); empty More resources omitted. All Library links are unique absolute canonical-domain URLs; no private/admin/API/download/form paths or tokens found. All 12 item URLs also appear in the sitemap.
- Sitemap: 69 URLs, all unique, including the registry tools and published resources/books.
- Library: All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1; original ordering/destinations preserved. Publications: the same three published book titles and canonical destinations.
- Exactly three logged searches were separately approved by the owner and executed once from the Knowledge Hub on the staged build. "How many sales does my business need to survive?" returned only the Napkin Principle. "How to Eat a Salami" returned only the published book, labelled Book with Read action. "How do I start a consulting business after years in corporate?" returned only the existing consulting Answer. No result clicks, additional searches or question submissions were used.
- No observed search console errors or material response delays during this targeted sample; this is not a load benchmark. Sampled ten-minute deployment error/fatal logs were empty, including no catalogue-load error. No content was published/unpublished or modified to test cache freshness.

After successful validation, promoted only `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`. Confirmed Ready / Current, canonical domain and `6d2f7f9`; restored/confirmed safeguard false and retained rollback Ready. Application checks and searches were not repeated after promotion. No unrelated booking/payment/email/authentication/browser audit, database/environment changes, branch deletion or untracked-folder changes.

Limitations retained: freshness, publication/unpublication, outage and access-control behavior use automated evidence, not production content mutations. Catalogue cache is per-instance, refreshed after five minutes; outage fallback may retain last-good metadata until recovery (retry every 30 seconds), while direct resource/acquisition access remains uncached. Ranking changes in lower results documented in the handover remain. No indexing/ranking/citation guarantee. Deferred Phase 04.04-C/04.05 work, duplicate `/work` search records and large cover files remain untouched.

Standing streamlined protocol is recorded above for subsequent releases. **Owner acceptance and formal closure — December 6, 2026.** The owner explicitly accepted Phase 04.04-B. Status: **CLOSED — LIVE — OWNER ACCEPTED**. Owner authorized finalizing/merging documentation-only PR #29 after required checks and synchronizing local main. No additional production testing, application changes or deployment. Preserve existing rollback `c51d1e0` / `dpl_H5GVkS11aHQTzg2JWb5eLMBSZv2V` and the recorded production safeguards; production remains `6d2f7f9` / `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`. Streamlined policy and documented limitations remain in force. Do not start Phase 04.04-C or Phase 04.05.


## Phase 04.04-C/D production release — 2026-12-07

**CLOSED — LIVE — OWNER ACCEPTED.** The owner authorized the controlled release subject to required checks. Step D's consolidated validation is complete within this release; no independent D deployment. Phase 04.05 remains unauthorized.

| Item | Result |
|---|---|
| PR / merge | [PR #30](https://github.com/martindubreuil13-byte/mba-landing/pull/30), `184a292347f3e4ac0b62cbbfd81bb27566492869` |
| Candidate identity | Application `22f735d` plus homepage correction `e819c7d`; approved tip `8321c8e` had advanced to `bc5d4c7` by 11 handover-evidence lines only. No application difference; main baseline matched `dee54c4` |
| Production | `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`, [validated deployment](https://mba-site-bsxm7i3sk-martindubreuil13-bytes-projects.vercel.app); Ready / Current on [modernbusinessarchitect.com](https://modernbusinessarchitect.com) after one controlled promotion |
| Rollback | `6d2f7f997a0939acade3e24f3a94bc33e8e8268e` / `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`, [retained Ready deployment](https://mba-site-k455yqre2-martindubreuil13-bytes-projects.vercel.app) |
| Required evidence | Candidate push [47655157993](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47655157993), PR [47754307819](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47754307819), merged commit [47754739850](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47754739850): passed; both candidate Vercel previews passed; production-project `mba-site` build passed |
| Safeguards | `autoAssignCustomDomains=false` before merge, after staging and after promotion/restoration. Before promotion, old deployment remained Current and new production-target build was Ready / Staged. No secrets, database, content or other project configuration changed |

One consolidated pass against the staged production-target build and real published data, then promotion identity/safeguard confirmation only:

- All six resource sharing images rendered the correct complete storage-backed covers as 1200×630 PNGs, visually reviewed at full canvas. Sizes: consulting practice 408,359 bytes; Second Act 363,895; Bridge 77,178; Find One 92,487; Business Idea 102,990; Customer Map 78,683. All six legacy `opengraph-image` addresses navigated to their matching `/og` image; the 308 status uses the existing local/automated evidence.
- All six resource pages had canonical production URLs, matching versioned Open Graph/X images, `CreativeWork` with published cover and `Audience`, and a linked `WebPage`. No inherited `CollectionPage`. Library title contains the site name once; only its index emits `CollectionPage`. The three tools had `WebApplication` plus linked `WebPage`; Architecting Intelligence had `Book` plus linked `WebPage` and a cleanly ended description.
- Library remains 9 resources (3 interactive tools, 5 guides, 1 worksheet); Publications remains 3 books. `llms.txt` is plain text with all 12 Library items, canonical links and no private paths. Sitemap has 69 unique URLs and all 12 items. Pick My Brain uses successful unchanged Phase B evidence; no new logged searches or production writes.
- Homepage headline fully visible below navigation in screenshots at 1440×900, 1366×600 and 390×844. Heading tops: 202.5px, 64px and 227px respectively. Desktop navigation ends at 64px; mobile clearance confirmed visually.
- No material load failure observed. Deployment-scoped error/fatal runtime-log scan for the preceding 15 minutes returned no logs. No unrelated browser or operational audit; no full suite manually repeated.

Limitations retained: third-party social caches and actual social-platform previews are not independently verified; no guarantee of indexing/ranking/citation. Five-minute image/catalogue caches and freshness, outage, publication/unpublication and access-control behavior use the retained automated evidence, without production mutations. Unknown/unpublished image behavior uses existing tests, not production content changes. Reality Check/Napkin custom images remain deferred to Phase 07; placeholder cover label, absent book ISBN/workExample, editorial descriptions and deferred large-cover optimization remain unchanged. The owner personally accepted the live desktop and mobile experience on December 7, 2026; this does not alter the agent verification limitations above.

The duplicate, non-production-site `mba-landing` project's merged-commit production build failed its guard because `SCHEDULING_OPERATIONS_ENABLED` is not `true`. Both candidate previews and the actual `mba-site` production build passed. No configuration was changed to repair the duplicate project; this is recorded as an operational limitation, not a failure of the verified production deployment.

**Owner acceptance and formal closure — December 7, 2026.** The owner explicitly confirmed desktop and mobile acceptance. Phase 04.04-C/D is **CLOSED — LIVE — OWNER ACCEPTED**. Documentation-only PR #31 is authorized for finalization and merge after required checks, followed by local main synchronization. Preserve the standing streamlined policy, all documented limitations, production `184a292` / `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`, rollback `6d2f7f9` / `dpl_s6USRDyDfWWM421DH3UNGSSYJmEn`, `autoAssignCustomDomains=false`, unrelated branches and untracked folders. No additional production testing, application changes or promotion. Phase 04.05 remains unauthorized. End the session.


## Phase 04.05 production release — 2026-12-07

**CLOSED — LIVE — OWNER ACCEPTED.** The owner approved the implementation and authorized merge and one controlled promotion subject to required checks. No Phase 04.06.

| Item | Result |
|---|---|
| PR / merge | [PR #32](https://github.com/martindubreuil13-byte/mba-landing/pull/32), `222c26a8831f8bc4bb629dc9f5095bc26830ae42` |
| Candidate | Exact supplied tip `5b851433ab299a45ce875df2d0833ae98135a599`; application `2f5725560325368439243dcf50a584fd95b2c5fd`; later changes documentation only. Main matched `d05ca63`; approved scope confirmed |
| Production | `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`, [deployment](https://mba-site-iiquif8io-martindubreuil13-bytes-projects.vercel.app), Ready / Current on [modernbusinessarchitect.com](https://modernbusinessarchitect.com) |
| Rollback | `184a292347f3e4ac0b62cbbfd81bb27566492869` / `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`, [Ready deployment](https://mba-site-bsxm7i3sk-martindubreuil13-bytes-projects.vercel.app), retained |
| Required evidence | Head push [47769952805](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47769952805), PR [47771361139](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47771361139) and merge [47771839207](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/47771839207): Release checks passed. Both candidate Vercel previews passed; `mba-site` production build passed. Claude's 1,727 passing / 110 skipped tests, types, lint, build and release guard reused; no manual full-suite repeat |
| Safeguards | `autoAssignCustomDomains=false` before merge, after staging and after promotion/restoration. Prior deployment stayed Current until promotion; new build was Ready / Staged. Exactly one promotion; no secret, database or unrelated configuration changes |

Consolidated targeted validation was performed once against the production-target staged build, at 1440×900 and 390×844:

- `/answers#pick-my-brain` lands on the invitation at both widths; its contextual link opens `/knowledge#pick-my-brain` with the central search visible. One search input on the hub, none in the footer invitations.
- `/answers`, `/thinking`, the consulting-after-corporate answer, `/thinking/business-ai-agent-readiness-security`, `/resources` and `/work`: one invitation, correct hub destination, one question action and one dialog per page, no horizontal overflow. Answers and Thinking retain their own action; their footer invitation adds none. Article, essay, Library and commercial pages have footer direct-question access.
- Existing private dialog opens on the article at mobile width and the commercial page at desktop width, with the existing privacy wording; closes normally. Desktop/mobile screenshots reviewed; central search, invitation and dialog presentation clean after page reveal. No browser console errors observed.
- No search executed, no question submitted, no email or production data write. Unchanged search ranking/discovery, submission/storage/admin and access-control behavior use retained evidence; this release did not independently retest them. Only identity/Ready/Current and safeguard confirmation followed promotion, without duplicated application validation.

Limitations: no physical devices, real Safari or screen-reader validation by the agent; owner reviewed the live interface, including the contextual invitation and private question dialog, in desktop Safari and accepted Phase 04.05 on December 7, 2026. This owner review is distinct from agent verification limitations. Effects on article-origin searches/questions remain observational, not guaranteed; admin reporting may show them. The unused PickMyBrain site layout remains deferred. Existing submission limitation (provider acceptance established earlier, inbox delivery not independently verified) remains. The duplicate `mba-landing` merged production build again failed its existing `SCHEDULING_OPERATIONS_ENABLED=true` guard; both candidate previews and the actual `mba-site` production build passed. Duplicate-project configuration was not changed.

**Owner acceptance and formal closure — December 7, 2026.** The owner explicitly accepted Phase 04.05 after reviewing the live interface, including the contextual invitation and private question dialog in desktop Safari. Status: **CLOSED — LIVE — OWNER ACCEPTED**. Owner authorized finalizing/merging documentation-only PR #33 after required checks and synchronizing local main. Preserve the streamlined policy, documented limitations, production `222c26a` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`, rollback `184a292` / `dpl_GW2pJcHVPSYwb1K3CBTtz27F81Am`, `autoAssignCustomDomains=false`, unrelated branches and untracked folders. No further production testing, application changes, deployment or regression audits. Phase 04.06 remains unauthorized. End the session.


## Phase 04.06 production release — 2026-12-12

**CLOSED — LIVE — OWNER ACCEPTED.** The owner approved the visual implementation and authorized merge and one controlled promotion subject to required release gates. No design changes or Phase 05 work.

| Item | Result |
|---|---|
| PR / merge | [PR #34](https://github.com/martindubreuil13-byte/mba-landing/pull/34), `530c5a02e543793d22aa898e8b8ac7f816ae8610` |
| Candidate | Exact tip `47bd6422c972bba9c9076e568375b35a6bff82f4`; application `d3a97544324da6b86827340529eb7b74d27e5e1f`; later commits documentation only; main matched `cb2ec1f`. Scope: two Publications presentation files plus documentation/screenshots |
| Production | `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L`, [deployment](https://mba-site-i51w1pqm3-martindubreuil13-bytes-projects.vercel.app), Ready / Current on [modernbusinessarchitect.com](https://modernbusinessarchitect.com) |
| Rollback | `222c26a8831f8bc4bb629dc9f5095bc26830ae42` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`, [retained Ready deployment](https://mba-site-iiquif8io-martindubreuil13-bytes-projects.vercel.app) |
| Required evidence | Head push [48951252897](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/48951252897), PR [48951878422](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/48951878422) and merge [48952238371](https://github.com/martindubreuil13-byte/mba-landing/actions/runs/48952238371): Release checks passed. Both candidate Vercel previews passed; actual `mba-site` production build passed. Claude's 1,727 passing / 110 skipped tests, types, lint, build and release guard reused; no manual full-suite repeat |
| Safeguards | `autoAssignCustomDomains=false` before merge, after staging and after promotion/restoration. Previous deployment remained Current until the single promotion; no database, content, secret or unrelated configuration changes |

One consolidated targeted pass against the staged production-target build with real published data, at 1440×900 and 390×844:

- Publications shows three available books in the existing order: Architecting Intelligence, The Next Business Discipline, and How to Eat a Salami (and Grow Your Business Too). All three real storage-backed covers loaded, whole and uncropped (`object-fit: contain`); masthead, serif content, stone panels and mobile cover/title rows match the approved direction. No horizontal overflow.
- Clicked each About the publication link and confirmed its individual page, correct title/canonical and existing retailer links. No retailer purchases or external checkout audit; retailer destination logic/data and book-page code are unchanged.
- Free Resources presentation remains intact at desktop/mobile widths. Actual published data currently shows 10 resources (3 tools, 6 guides, 1 worksheet), including The One-Person Consulting Advantage; this release changes no resource content or catalogue code. Resource panels and existing footer invitation remain clean.
- Library menu opens and its Books & Publications destination works; footer Free Resources link works, commercial CTA and other navigation/footer destinations remain present. No material navigation/footer regression or browser console error observed. No logged search or form submission, and no unrelated regression audit.
- Only Ready/Current, deployment identity, rollback and safeguard status were confirmed after promotion; application validation was not repeated.

Limitations retained: agent validation did not cover real Safari, physical devices, screen readers or browser views of empty, single-title and missing-cover states. Smaller phone covers and four-line introduction truncation remain approved behavior. Martin confirmed visual acceptance of the live implementation on December 12, 2026; this owner acceptance does not change the agent verification limitations above. The duplicate `mba-landing` merged production build failed its existing `SCHEDULING_OPERATIONS_ENABLED=true` guard; both candidate previews and the real `mba-site` production build passed. No duplicate-project configuration changes were made.

**Owner acceptance and formal closure — December 12, 2026.** Martin confirmed visual acceptance of the live Phase 04.06 implementation and directed that **Phase 04.06 and overall Phase 04 be recorded CLOSED — LIVE — OWNER ACCEPTED**. Owner authorized updating/merging documentation-only PR #35 after required checks and synchronizing local main with a clean working tree. Preserve the standing streamlined policy, all technical limitations, production `530c5a0` / `dpl_BTxQRp4ymTYCyiVMZan8WSC2FJ1L`, rollback `222c26a` / `dpl_HgBozaoEZ5z4pFSFUxEbvEkwLjE9`, `autoAssignCustomDomains=false`, unrelated branches and untracked folders. No additional production testing, deployment, application changes or unrelated audits. Phase 05 remains unauthorized. End the session.

## Authority Architecture 2027, Phase 02A: identity and authority

Local preview only; not pushed, not released. Preserves URLs, the minimalist design and the admin; uses only facts the site already substantiates.

- **Positioning, stated once** in `app/lib/identity.ts`: Business Architect & Business Coach, specializing in entrepreneurship and AI-enabled businesses. Visible copy and structured data both read from it.
- **Homepage:** a short identity section below the hero (`HomeIdentity`). The hero is unchanged.
- **About (`/martin`):** an "At a glance" section, a profile-page structured-data type with the person as main entity, and a new title and description.
- **Author attribution** on every Answer and essay (`AuthorAttribution`, shown by the section layouts only on article pages).
- **Structured data:** the site-wide Person and ProfessionalService nodes are richer (job title, description, topics, employer link, LinkedIn and Substack). The `/answers` page node is now emitted once, by the Answers index only; before, a hand-written copy and a component copy sat in the section layout and landed on every Answer.
- **Not included until the owner confirms:** certification and its body, degree, years of experience, named ventures, location, any AI-coaching offer, any MINDRA relationship. Existing wording on `/martin` that mentions some of these is unchanged.
- Phase 02B (knowledge architecture), 03A, 03B and 04 of the Authority program are not authorized.

## Independent knowledge enrichment: Answer 020, "How can I bring property buyers and sellers together?"

**Built on `feat/answer-020-property-buyers-sellers` (from `main` `1571043`) on 2026-12-25, as a local preview, subsequently approved for publication by Martin on 2026-12-25.** An independent content initiative, outside the Website Architecture phases and separate from Authority Architecture Phase 02A.

- The Answer, [`/answers/how-to-bring-property-buyers-and-sellers-together`](../app/answers/how-to-bring-property-buyers-and-sellers-together/page.tsx), built like Answers 018 and 019: `content.ts`, `layout.tsx`, a server-rendered `page.tsx`, `approved-article.md` and `content.test.tsx`, which fails if the published text differs from the approved article by anything other than link markup.
- Two additions outside the original article, both approved by the owner for publication: a one-sentence direct-answer standfirst under the headline, and a short "A practical next step" note after the signature (Business Idea Reality Check and `/lets-talk`).
- The question as it was submitted, and the identity of the person who asked it, are not in the repository (public) and not on the page. A test guards this. The owner confirmed the publication consent requirement on 2026-12-25; the private submission and submitter details remain excluded.
- Link map, inside the article: viability (Answer 003), target audience (Answer 008), delivery of value (Answer 001), economics (the Napkin Principle tool), go-to-market (Answer 019) and Architected Intelligence (Answer 011). Two reciprocal links, one sentence each: Answer 009 ("an intermediary") and Answer 011 ("understand what the business itself should do").
- Registration: Answers catalogue (020, featured; 019 no longer featured), publications related-reading index, sitemap, Pick My Brain, `llms.txt`. `robots.txt` and every crawler policy are unchanged.
- The publication date is set to 2026-12-25 for the planned release; update it if the release date changes.

## Independent improvement: conversation entry points (`/lets-talk`, `/transition`)

Approved by Martin and built 2026-12-27 on `feat/customer-journey-design` (from `main` `27de116`). **Local only: not pushed, merged or deployed; release needs separate approval.** Outside the numbered phases; it authorizes none of them. Details: [implemented handover](design/customer-journey/IMPLEMENTED-HANDOVER.md).

## Homepage 2027 — owner feedback (2027-01-02)

Local candidate after the initial homepage release: the ribbon holds for two seconds and morphs once to the M over two seconds without pinning or intercepting page scrolling. Reduced-motion and no-script visitors retain a static M. The personal introduction uses the owner’s revised title and promise; other homepage visuals, navigation, links and metadata are unchanged. No further page redesign or release is implied.

## Homepage motion refinement (2027-01-02)

Local-only candidate after owner review: immediate five-second M formation replaces the two-second hold. The opening ribbon is server-rendered for scripting-enabled browsers before hydration; no-JS/reduced-motion visitors retain a static M. Normal scrolling, headline, copy, styling and all other interactions remain unchanged.

Homepage continuation: local owner-review candidate adds two fine decorative strands across the dark-to-light boundary and a once-only gentle introduction reveal. Five-second M motion, ordinary scrolling, all approved copy, links, metadata and static reduced-motion/no-JS behavior are retained. No other pages changed.

Owner-feedback refinement: replace the decorative connecting thread with an asymmetric ivory surface that unfolds as the intro enters view, then stage the real headline lines, supporting text, promise and CTA with clipped reveals. Static HTML is always readable before enhancement; only targets below the viewport arm, focused controls are immediately visible, and no-JS/reduced-motion stays static.

Owner-approved cinematic candidate (local-only, separate branch): ordinary scrolling directs a single 100svh scene across a short sticky track. The original ribbon progresses from loose form to M, moves to the measured font-glyph position, hands off to the actual M in Martin Dubreuil, then name, role and promise unfold on plum before the supporting passages on ivory. Static and reduced-motion HTML remains readable, no scroll interception or new services.

## 2027 Let’s Talk candidate (2027-01-02)

Local-only entry-page redesign based on the approved desktop/mobile Let’s Talk mockups: plum, powder-blue and modern type, the separate smiling portrait with metadata stripped, restrained waveform/speech bubble and both immediately available contact actions. All existing program, inquiry, form-token, idempotency, attribution, booking, email, navigation and metadata contracts remain unchanged; no calendar/backend changes.

## 2027 My Story and reading destination (2027-01-02)

Local candidate from the approved 2027 handoff. The unedited square portrait and complete owner-approved story replace the earlier narrative; identity context, existing real paths and ProfilePage metadata are retained. See how I think opens /martin/read with three real destinations and decorative motion. LinkedIn is explicitly labeled personal profile pending confirmation of its Posts activity deep link; no social integration. No backend or production change.

## Let’s Talk follow-up (2027-01-02)

Owner-requested local follow-up: omit the shared Pick My Brain invitation only on `/lets-talk`. Preserve the contact page, booking and message paths, query parameters, footer links, and the existing private-question deep link. The Knowledge Hub and other pages remain unchanged. No inbound `/lets-talk#pick-my-brain` links are maintained in the site.

## 2027 Work With Me candidate (2027-01-02)

Local-only redesign: three optional pathways, restrained compass, compact linked group and all-program indexes, and a real native, keyboard-operable drag/tap range selector directly below the opening. The catalog remains the sole source of program scope, fees, durations, IDs and CTAs. Existing deep hashes/history, dedicated program URLs, inquiry routing, analytics, disclosures, navigation and metadata remain intact. No new offer, pricing, form or backend change.

## My Story refinement (2027-01-02)

Owner-requested refinement: reflective portrait and a fragment of the final fingerprint on the opening, credentials folded into the first-person narrative, no repeated biography or social links near the portrait, and a clearer mobile reading destination with horizontal threads and full-width destinations. Existing internal links, metadata, private-question deep links, footer and approved destinations are retained. The shared discovery invitation is omitted only on My Story and its reading destination in addition to existing exclusions. No backend changes.

## 2027 Knowledge Hub candidate (2027-01-02)

Approved search-first entrance: the plum/ivory/powder-blue palette, desktop ribbon and mobile question mark, compact independent routes to Answers and Thinking, and a separate private question invitation. Original search, analytics attribution, results, recipient privacy and question dialog behavior preserved. No contextual pairing, new search intelligence or other page redesign. Local candidate only.

## 2027 Questions & Answers candidate (2027-01-02)

Approved pale-blue folded leaf and compact newest-first live list; the Q morphs into A only when a reader opens an optional existing published discovery overview, not on a timer. Direct article links, dates, latest designation, show-all, private question entry and metadata remain; no generated answers, canonical article changes or backend changes. Local candidate only.

## iPhone layout refinement (2027-01-02)

Owner-requested mobile-only scope: a smaller asymmetrically placed Story portrait with visible fine fingerprint drawing over five seconds and restrained continuing decorative motion; a left branching motif aligned with full-height destination rows in the reading page; and a complete compass in a reserved grid cell beside the Work opening title. Desktop styles, copy, destinations, program state, footer choices and backend remain unchanged. Reduced motion and no-script keep complete static geometry.

## Work With Me editorial refinement (2027-01-02)

Owner-requested scoped refinement: powder-blue progress track and plum compass-style marker on the same native eight-position selector; replace the four generic approach boxes with a clearly labeled illustrative exchange, a three-step quote, extra work and margin walkthrough and a concrete next-job quotation test. The actual catalog, all program IDs, fees, duration, deliverables, disclosure and CTA, hashes/history, keyboard behavior and tracking remain unchanged. Retain coaching, co-design and the separate written implementation engagement. The illustration is not a client outcome. Decorative finite drawing respects reduced motion/no-script and does not block reading. No backend change.

## 2027 Story refinement — desktop portrait and narrative journey (2027-01-02)

The desktop Story portrait is deliberately smaller; the adjacent fingerprint begins drawing at once over roughly five seconds, matching the approved mobile pace without changing the portrait itself. A restrained editorial thread carries the existing story through its five businesses, twenty-plus years and ten countries, with brief progressive reveals of off-screen passages. All narrative wording, destinations, metadata, final signature, mobile opening and separate Reading page remain unchanged. Standard scrolling, no script and reduced motion retain the full readable story.

## Pick My Brain: Hub-only invitation (2027-01-02)

Owner-selected Hub-only scope. The full search/invitation is rendered only by the Knowledge Hub; the shared footer no longer repeats the promotion. A single ordinary Knowledge Hub footer link also resolves older #pick-my-brain bookmarks without redirects or new analytics. Existing page-owned and footer-owned private #ask dialogs and previously offered private question links retain their behavior. Focused contact and Story pages do not advertise the private question. Navigation, footer privacy/preferences, Hub search, submission/privacy behavior and content discovery are unchanged.

## 2027 Thinking index candidate (2027-01-02)

Approved ivory folded lead essay presentation, finite decorative quotes, exact published lead extract keyed by its route with a separate editorial deck; future lead uses its title and standfirst. Actual lead number/date/title/author and full canonical archive preserved, including mobile show-all and direct links. No article edits, title/metadata changes, contextual pairing or backend changes. Local candidate only.

## Work With Me: seven-reason book (2027-01-02)

Owner-approved replacement of the quote dialogue and order illustration with the reviewed physical book study. The cover and seven short statements use the exact approved original vector illustrations, finite turning and incoming ink state; no new offer or body copy. Desktop has a spread, phones a single page. All reasons are server-rendered, with native static reading if scripts are unavailable and instant reduced-motion navigation. Previous/next/direct buttons, scoped keyboard and horizontal touch gestures never capture document scrolling or the preceding selector's keyboard. The #why-heading deep link, original written implementation/coaching scope, definition link, all eight program records, pricing, compass, slider, Hub-only footer and contact routes are preserved. No backend or tracking changes.

## 2027 Case Studies candidate (2027-01-02)

Approved branch-to-five decision index, compact shared opening on each original case URL, finite decorative marks and direct full-body anchors. The original anonymized situation/tension/discovery summaries, detailed narratives, qualification of the US$10–20 million estimated proof-of-concept/pilot cost, no launch or savings claims, canonical links, consent and metadata remain. No client identities, new metrics or backend changes. Local candidate only.

## 2027 public legal strip and Work refinements

Owner-selected compact public legal strip with current site-year and existing privacy/preferences control. Repeated visible social and menu destinations removed from the public footer; the admin shell is unchanged. An explicit legacy #pick-my-brain fragment or keyboard focus reveals the accessible Hub link, without auto-navigation. A restrained private question link remains outside the legal line where previously offered; native dialog routes and the Hub remain intact. The distinct enterprise Business Re-Architecture page is now a separate native link immediately beneath the existing-business pathway on Work, not one of the eight programs or a menu destination. Its canonical route, wording, metadata and contact behavior are unchanged. The seven-reason book is fitted to the available screen height including its page arrows and index, with no scroll trapping or change to the existing turn gestures. Static reading and reduced motion remain.

### 2027 booking calendar
- The local booking visual refresh uses the established meeting type and scheduling service, with a branded session panel, real selected-time dial, visitor timezone and 12/24-hour controls above the calendar, and readable selected date/time states. The new CSS is scoped to the public booking flow; the admin reschedule picker retains its own styling.
- The free introductory label applies only to the existing 45-minute introductory meeting when its fee is empty or explicitly complimentary. Other meeting types retain their real names, durations and price labels. Existing privacy, eligibility, provenance, availability, form, confirmation, integration gates and routes remain unchanged. Preview fixtures use mock calendar/Zoom/email; no reservations are made during design review. The current compact public legal strip, legacy Hub target and native private-question access are retained without adding a promotional panel.

### 2027 publications
- The public catalogue uses the same published-only query, order and metadata. The shelf uses the existing cover derivatives and presents the active publication's real title, subtitle, author, availability and introduction. Every publication is present in server-rendered HTML with its direct link; no script leaves the complete readable cover-and-description list.
- The user chooses the active book (no auto-rotation); small screens wrap future entries and reduced motion removes shelf transitions. Book detail pages, retail destinations, assets, publication permissions and administration are unchanged.

### 2027 resources index
- The public resources index retains the tool registry, published resource query, existing categories/counts and no-script anchor navigation. The three featured tool rows put the real title first, preserve their single direct links, explanation and duration, and use a decorative 13-question dial, clearly labelled example break-even arithmetic and an illustrative 52-Monday calendar. Those illustrations are not personal results, defaults or new tool inputs.
- The guides/worksheets keep published cover images and resource landing destinations, order, audience and descriptions. The Napkin viewport event remains one per mount. Tool calculations, resource access, subscriber consent, downloads, private records and administration are unchanged.

## 2027 publication detail candidate (2027-01-02)

The public per-title reading template adopts the powder-blue cover stage, plum/ivory navigation, modern display face and equally weighted retailer rows. Original cover dimensions, all body paragraphs, facts, availability, actual retailer URLs, labels, related links, metadata and structured data stay unchanged. The library index and shared admin preview body are untouched. No JavaScript is needed for content or links.

### 2027 interactive tools
- The Napkin Principle and Business Idea Reality Check use a shared presentation-only frame retaining the original client flows, values, result and consent controls. The decorative Napkin artwork uses the existing coffee-shop worked example (not participant values or defaults); Reality Check displays the existing question count, not a score.
- The standalone Monday Experiment retains its canvas model, category colours, control ranges, legend, reset and closing/consent journey. Its presentation now uses the 2027 palette, display type, compact opening and a branded map panel without changing a calculation or persisting information.
- All tool states, units, calculations, API contracts, private result routes, consent, persistence and SEO remain as before; the public entry routes and resource index are unchanged.

## 2027 resource reading candidate (2027-01-02)

The resource detail route has its own plum, ivory and powder-blue reading surface, original cover aspect ratio, complete server-rendered online chapters and distinct worksheet request form. No content, form, consent, member eligibility, confirmation, delivery, analytics or metadata changed. Reading remains available without joining or enabling scripts; printable and worksheet actions retain their former requirements.
