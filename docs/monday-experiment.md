# The Monday Experiment

A permanent free interactive tool at `/life`, listed in the Library.

**Release:** Phase 04 (Library), independent addition **04.02-E01**, between Phase 04.02 and Phase 04.03. It does not start or authorize Phase 04.03.

**State (2026-12-05): CLOSED — LIVE — OWNER ACCEPTED.** Owner-authorized PR #24 merged at `a6c0c1206d75dce108054ea7dbd53334e9011a15`. Verified production deployment `dpl_FEh873feWxU2gKj81dpaGP469YTK` is Ready / Current at <https://modernbusinessarchitect.com/life>. Rollback `33f6664` / `dpl_Ge55ovM4dXx1sf2oym9bv5R4nDEy` retained Ready; `autoAssignCustomDomains=false` restored and confirmed. See the [release record](website-architecture-v2.md#0402-e01-production-release--2026-12-05) for independent rendered-pixel, real-data Library, discovery and live regression evidence and remaining limitations. Owner personally tested desktop and mobile and explicitly accepted on December 5, 2026. 04.02-E01 is formally closed. Preserve the documented agent testing limitations; do not start Phase 04.03.

## Purpose

One question, asked personally: *how many more Mondays will you spend wishing it was Friday?* The visitor answers four questions, sees their working life as one square per Monday, and is invited to a conversation.

Signature: **One square. One Monday. One life.**

## Why the model changed from days to Mondays

The first version drew every **day** of a working life and asked five questions, including the number of working days in a week and how many of them were enjoyed.

- The headline asks about Mondays, but the page counted days, working days, weekends and days off. The final Monday figure had to be derived from a share of working days and explained in a footnote.
- About 17,000 very small squares in four colors showed arithmetic more than meaning.
- Visitors had to describe a typical week before they could feel anything.

Now **one square is one Monday** and the same unit is used everywhere. About 2,450 larger squares in three colors, one question about how Mondays feel, and the number in the black section is simply the yellow territory. *Less calculation. More realization.*

## What a visitor sets

| Question | Default |
|---|---|
| At what age did you start working? | 18 |
| How old are you today? | 52 |
| When do you expect to retire? | 65 |
| Out of ten Monday mornings, how many do you genuinely look forward to? (0 to 10) | 2 |

Ages run from 10 to 100. Starting later or growing older carries the later ages forward.

## Model

[app/lib/life/model.ts](../app/lib/life/model.ts) is the only calculation, used by the map, the legend, the statistics and the black section.

| Value | Rule | Default |
|---|---|---|
| Total Mondays | `round((retire − start) × 365.2425 / 7)` | 2,452 |
| Already lived (red `#9B2335`) | `round((today − start) × 365.2425 / 7)` | 1,774 |
| Still ahead | total − lived | 678 |
| Looked forward to (green `#00633E`) | `round(ahead × mornings / 10)` | 136 |
| Not looked forward to (yellow `#FFB000`) | ahead − green | 542 |
| Journey completed | lived / total, never 100% while a Monday remains | 72% |

The map is three unbroken territories, red then yellow then green. **It shows quantities, not dates:** it does not predict which Mondays will be which, and the page says so. Estimates use whole-year ages, ignore holidays and assume today's relationship with Monday mornings continues until retirement.

## Page order

Opening, sliders beside the Monday map, statistics, black section, closing, personal invitation, reset and assumptions.

- **Black section:** one enormous yellow number only. With no yellow Mondays it shows 0 and "Imagine looking forward to every Monday." With no Mondays remaining it states that, with no number. "Don't wait for retirement to start living." is said once, in the closing.
- **Invitation:** links to `/lets-talk`, the established journey that leads to the free first conversation. No form, offer, pop-up or tracking of its own.
- **Lived boundary:** a fine line through the gaps marks where the lived Mondays end, so red and green can be told apart without color.

## Map rendering defect, found in owner testing and fixed

**Reported:** at the default values the legend showed 1,774 / 542 / 136 but the map showed everything ahead in green.

**Cause:** when only the Monday slider changed, the canvas first repainted the *previous* yellow/green line and relied on animation frames to move it to the new one. If frames were delayed or never delivered, the old picture stayed while the legend had already updated. After a visit to 10/10, that picture is exactly all green. The black section's count-up had the same dependency.

**Reproduced** in Chrome 158 and WebKit 27.2 by withholding animation frames: legend 1,774 / 542 / 136, screen 1,774 / 0 / 678; a stalled animation left 1,774 / 98 / 580. Under normal frame delivery the defect did not appear, and what held frames back in the owner's browser is **not known**.

**Fix:** the true map is painted first on every change and the glide is drawn over it; a timer finishes a stalled glide; each repaint redraws the whole map. The count-up also lands on its true value by timer.

## Library and discovery

- Library → Free Resources → Interactive Tools, third card: [FeaturedMondayCard.tsx](../app/components/resources/FeaturedMondayCard.tsx). Counts remain computed from what the page holds.
- Indexable in production (non-production stays `noindex`), canonical `/life`, own title, description and share image.
- In the sitemap, `llms.txt` and the Pick My Brain index; added to the release guard's protected routes.
- Not in the main navigation.

The earlier decision to keep the page unlisted and `noindex` is superseded.

## Boundaries

- Calculated in the browser. Slider values are not collected, sent or stored. No database, API, AI, new dependency or new analytics.
- The site's **existing** analytics apply to this page as to any other.
- The experiment's own files: `app/life/`, `app/components/life/`, `app/lib/life/`, `public/og/monday-experiment.png`.
- The global footer and question form are hidden on this page only, through its scoped stylesheet. A privacy and analytics-preferences line remains.

## Verification (local, 2026-12-05)

Results on the committed code are in the [release handover](website-architecture-v2/phase-04-02-e01-release-handover.md#verification).

- **Rendered colors, read from screenshots** in GPU-accelerated Chrome 158 and WebKit 27.2: 41 of 41 in each. All five scores in the table below, mouse drags in both directions, rapid reversals, keyboard, reset mid-animation, age changes, highlighting, hidden tab, window resize, and withheld or stalled animation frames; black-section number equal to the yellow squares drawn.

  | Score | Red | Yellow | Green |
  |---|---:|---:|---:|
  | 0/10 | 1,774 | 678 | 0 |
  | 2/10 | 1,774 | 542 | 136 |
  | 5/10 | 1,774 | 339 | 339 |
  | 8/10 | 1,774 | 136 | 542 |
  | 10/10 | 1,774 | 0 | 678 |

- **Experiment, headless Chrome:** 104 of 104 at 320, 390, 768, 1024, 1280×720, 1440 and 1920: edge cases, mouse, touch and keyboard, reduced motion, no requests while experimenting, no console errors, slider-to-paint about 17 ms.
- **Library, Chrome and WebKit** with a read-only stand-in for the database: counts All 9, Interactive Tools 3, Guides 5, Worksheets & Templates 1; every filter; card order, text and destination; keyboard and touch; Let's Have a Talk; Back; no sideways scroll at 1440, 768, 390 and 320. The one failing item in each engine is the "no console errors" check: four 404s from `/api/qualify/challenge` on `/lets-talk`, which that route returns while stored inquiries are switched off, as they are locally.
- **Discovery, local production-mode build:** `index, follow`, canonical, sitemap, robots, `llms.txt`; Pick My Brain returns `/life` first for Monday questions and unchanged leading results elsewhere.

### Intermittent scheduling test (unrelated, not modified)

On 2026-12-05 one full run had a single failure: `app/lib/scheduling/community-leads.test.ts`, "a later 'yes' from a second booking after withdrawal does NOT re-subscribe", consent status `opted_out` where `pending` was expected. The file then passed 6 of 6 runs alone and the next full runs passed. Neither the test nor the code it covers is changed by this release. Cause not investigated.

## Limitations

- Real Safari was not tested: it requires "Allow remote automation", which was left off. WebKit through Playwright stands in. Firefox is not installed. No physical device or screen reader; accessible names and the map's text alternative were checked in Chrome's accessibility tree.
- Red and deep green remain close for red-green color blindness; the lived boundary line, category highlighting, labels and counts carry the distinction. Not tested with an affected visitor.
- `/life` has no site navigation or footer. Visitors leave through the invitation, the privacy link or Back.
- Library previews used a stand-in built from the public page, not the real database.
- Admin analytics label `/life` as "Other".

## Screenshots

In [monday-experiment/](monday-experiment/):

- Map at each score, 1440: [0](monday-experiment/1440-score-0.jpg), [2](monday-experiment/1440-score-2.jpg), [5](monday-experiment/1440-score-5.jpg), [10](monday-experiment/1440-score-10.jpg); highlight [1440](monday-experiment/1440-highlight.jpg)
- Mobile map: [default](monday-experiment/390-monday-map-default.jpg), [all yellow](monday-experiment/390-monday-map-all-yellow.jpg), [all green](monday-experiment/390-monday-map-all-green.jpg), [controls](monday-experiment/390-map-with-dock.jpg)
- Full page: [1440](monday-experiment/1440-full.jpg), [390](monday-experiment/390-full.jpg)
- Black section: [1440](monday-experiment/1440-revelation.jpg), [390](monday-experiment/390-revelation.jpg), [all green](monday-experiment/1440-revelation-all-green.jpg)
- Invitation: [1440](monday-experiment/1440-invitation.jpg), [390](monday-experiment/390-invitation.jpg)
- Library, 1440: [full](monday-experiment/1440-library-full.jpg), [tools](monday-experiment/1440-library-tools.jpg), [card](monday-experiment/1440-library-card.jpg)
- Library, 390: [full](monday-experiment/390-library-full.jpg), [tools](monday-experiment/390-library-tools.jpg), [card](monday-experiment/390-library-card.jpg)
