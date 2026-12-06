# Phase 04.04, Step A: Library discoverability audit

For the owner, and for the agents that implement the follow-up. Prepared by Claude Code on 2026-12-05. **Audit only: no application change, commit, deployment, database change or new dependency.** Nothing here authorizes a fix.

**Status, 2026-12-06:** Step B, local and awaiting approval, addresses recommendations 1 to 3 (tool registry, books in Pick My Brain, generated `llms.txt` section). Recommendations 4 to 10 remain open; 4 to 6 are planned as Step C. See the [architecture record](../website-architecture-v2.md#phase-0404-library-discoverability). The findings below are as delivered on 2026-12-05.

## Summary

All 12 Library items are public and indexable with correct canonical URLs. The gaps are in how they get found:

- **The Napkin Principle is close to invisible:** not in the sitemap, `llms.txt` or Pick My Brain, and no content page links to it apart from the Library index.
- **No book is in Pick My Brain.**
- **`llms.txt` lists one Library item of twelve** (The Monday Experiment).
- **All six resource pages share a generic "Free Resources" image** instead of their cover.
- **Structured data is wrong on the two older tools** and duplicated on resource pages.

Most fixes are small and need no database change.

## Method and baseline

- Code: `origin/main` `c51d1e0` (Phase 04.03 application).
- Public site, 2026-12-05: read-only GET of `robots.txt`, `sitemap.xml` (67 URLs), `llms.txt`, every sitemap URL plus the two older tool pages (69 pages), share images and redirects. Server-rendered HTML; no scripts run, nothing submitted.
- Pick My Brain: the site's own index and ranking code run locally with the six published resources copied from the public page. **No production search was made**, because searches are recorded.
- Earlier work reused: the accepted Phase 04 Library audit already reported both older tools missing from the sitemap, `llms.txt` listing no resources, books or tools, Pick My Brain omitting books and the Napkin Principle, and the Napkin Principle being hard to find. All were rechecked; `/life` has since been added with full listing.

**Phase 04.03 closure:** the owner accepted the live release, and Codex recorded it **ACCEPTED — CLOSED** on `docs/phase-04-03-production-release` (`12d2c45`). That record is in [PR #27](https://github.com/martindubreuil13-byte/mba-landing/pull/27), **still open when this was written**, so `main` still describes 04.03 as not deployed.

## Discovery matrix

✅ works, ⚠️ works with a defect or weakness, ❌ missing. "Content links" counts pages linking to the item from their main content, **excluding its own index** (`/resources` or `/publications`), navigation and footer.

| Item | Pick My Brain | Sitemap | `llms.txt` | Indexable and canonical | Title and description | Structured data | Share image | Content links |
|---|---|---|---|---|---|---|---|---|
| Reality Check | ✅ hand-written | ❌ | ❌ | ✅ | ✅ | ⚠️ describes `/resources` | ⚠️ generic site image | 6 |
| Napkin Principle | ❌ | ❌ | ❌ | ✅ | ✅ | ⚠️ describes `/resources` | ⚠️ generic site image | 0 |
| The Monday Experiment | ✅ hand-written | ✅ hand-listed | ✅ hand-listed | ✅ | ✅ | ❌ none for the page | ✅ own | 0 |
| Architect Your Consulting Practice | ✅ automatic | ✅ automatic | ❌ | ✅ | ⚠️ 233 characters | ⚠️ duplicated | ❌ generic card | 1 |
| The Second Act | ✅ automatic | ✅ automatic | ❌ | ✅ | ⚠️ 246 characters | ⚠️ duplicated | ❌ generic card | 0 |
| Build The Bridge First | ✅ automatic | ✅ automatic | ❌ | ✅ | ⚠️ 300 characters | ⚠️ duplicated | ❌ generic card | 1 |
| You Want to Start a Business. Now Find One. | ✅ automatic | ✅ automatic | ❌ | ✅ | ⚠️ 212 characters | ⚠️ duplicated | ❌ generic card | 1 |
| You Have a Business Idea, Now What? | ✅ automatic, with hints | ✅ automatic | ❌ | ✅ | ✅ | ⚠️ duplicated | ❌ generic card | 0 |
| The Customer Architecture Map (worksheet) | ✅ automatic, with hints | ✅ automatic | ❌ | ✅ | ✅ | ⚠️ duplicated | ❌ generic card | 1 |
| Book: Architecting Intelligence | ❌ | ✅ automatic | ❌ | ✅ | ⚠️ cut mid-sentence | ✅ `Book` | ✅ own | 0 |
| Book: How to Eat a Salami | ❌ | ✅ automatic | ❌ | ✅ | ⚠️ cut mid-sentence | ✅ `Book` | ✅ own | 0 |
| Book: The Next Business Discipline | ❌ | ✅ automatic | ❌ | ✅ | ⚠️ cut mid-sentence | ✅ `Book` | ✅ own | 0 |

The index pages `/resources` and `/publications` are indexable, canonical, in the sitemap and linked from navigation and footer. Neither is in `llms.txt`.

## 1. What already works (verified)

- All 12 items and both index pages return 200, `index, follow`, no `X-Robots-Tag`, and a self-referencing canonical. No sitemap URL is non-indexable or canonicalised elsewhere.
- `robots.txt` allows everything except `/api/` and `/admin`, and names the sitemap. It has no rule against any AI crawler. Non-production deployments are `noindex` by code.
- `http`, `www` and trailing-slash variants redirect to the canonical form (`www` uses a temporary 307).
- The sitemap reads published resources and books from the database on each request, with modification dates.
- Published resources enter Pick My Brain without a deploy, within the five-minute cache.
- Book pages have their own title, canonical, share image and `Book` and `WebPage` structured data.
- Library listings are in the server-rendered HTML, so they can be followed without JavaScript.
- Private Reality Check result pages are marked `noindex` in code.

## 2. What is missing or inconsistent

Verified unless marked otherwise.

**Sitemap.** `/resources/business-idea-reality-check` and `/resources/napkin-principle` are absent although both are linked and indexable. The static list in [sitemap-data.ts](../../app/sitemap-data.ts) includes neither.

**Pick My Brain.** No record for the Napkin Principle or any book; there is no publication type. Local ranking:

| Query | Result |
|---|---|
| "The Napkin Principle", "How many sales do I need to break even?" | no match |
| Each book's title, and a plain "book about …" query | the book is never returned; five of six queries return no match, "Architecting Intelligence" returns the essay and an answer |
| Each other item's own title | returned first, except Architect Your Consulting Practice (second, after the restaurant consulting answer) |
| "Starting a business after 50", "Should I leave my corporate job…", "How do I find a business idea?" | answers and essays only; The Second Act, Build The Bridge First and Now Find One are not returned |

Only two resources have hand-written question hints (`RESOURCE_HINTS` in [content.ts](../../app/lib/pick-my-brain/content.ts)).

**`llms.txt`.** [The file](../../app/llms.txt/route.ts) is hand-written. It omits `/resources`, `/publications`, both older tools, all six resources and all three books.

**Share images.** The image route of all six resources returns the same bytes: a card reading "Guide, Free Resources". Each page points to that route. *Inferred cause:* [opengraph-image.tsx](../../app/resources/%5Bslug%5D/opengraph-image.tsx) reads `params.slug` without awaiting `params`, which is a promise in this Next.js version, so no resource is found and the fallback is drawn. The code would then crop the portrait cover to 1200×630, so fixing the lookup alone may not give a good image.

**Structured data.**
- [resources/layout.tsx](../../app/resources/layout.tsx) emits a `WebPage` for `/resources` on every page beneath it. On both older tools it is the only page-level entity; on resource pages it sits beside the correct `WebPage` and `CreativeWork`.
- `/life` has only the site-wide entities.
- Book data has no `workExample` or ISBN. *Inferred:* no editions with a format or ISBN are entered in admin; the code emits only what is entered.

**Titles and descriptions.** `/resources` repeats the site name in its title (so does `/privacy`, outside the Library). Book descriptions are cut at exactly 200 characters, mid-sentence. Four resource descriptions exceed 200 characters, so search snippets will probably be truncated (assumption). The `/publications` description is generic.

**Internal links.** The Napkin Principle, The Monday Experiment, The Second Act, You Have a Business Idea and all three books receive no content link outside their index. Most resource pages link onward only to Privacy, and book pages only back to Publications and out to retailers.

**Outside the Library, noticed in passing.** `https://mba-landing.vercel.app` publicly serves an older copy of the site marked `index, follow`; `/life` is 404 there and `/resources` returns 500. Its canonical tags point to the real domain, which limits the harm. This is a hosting decision, not a Library fix.

## 3. Manual work when new content is published

| Mechanism | Resource (admin) | Book (admin) | Interactive tool (code) |
|---|---|---|---|
| Library listing | automatic | automatic | manual |
| Detail page metadata, canonical | automatic | automatic | manual |
| Sitemap | automatic | automatic | manual |
| Pick My Brain | automatic; question hints manual, in code | **not possible without code** | manual |
| `llms.txt` | manual (currently never done) | manual (never done) | manual |
| Structured data | automatic; online-guide extras need code | automatic; format and ISBN depend on data entry | manual |
| Share image | automatic, currently broken | automatic | manual |
| Links from answers and essays | manual | manual | manual |
| IndexNow submission | manual (`npm run indexnow`) | manual | manual |

A new tool must be added in five separate places, which is how the Napkin Principle was missed.

## 4. Recommended fixes

Effort: XS under an hour, S a few hours, M a day or more. None needs a database change or dependency.

| # | Fix | Impact | Effort |
|---|---|---|---|
| 1 | One list of interactive tools in code, feeding the sitemap, Pick My Brain and `llms.txt`, with a test that fails if a tool is missing from any. Adds both older tools to the sitemap and the Napkin Principle to Pick My Brain | High | S |
| 2 | Add published books to Pick My Brain automatically, read and cached like resources, failing soft | High | S |
| 3 | Generate the Library section of `llms.txt` from the same sources, keeping the rest of the text. Needs care: the route would start reading the database, so it must fail soft and respect preview isolation | High for AI systems | S |
| 4 | Fix resource share images, with a layout that shows the whole portrait cover | High for sharing | S |
| 5 | Move the `/resources` `WebPage` entity from the layout to the page, and fix the doubled title | Medium | XS |
| 6 | Add page-level structured data to the three tools | Medium | S |
| 7 | End search descriptions at a sentence or word boundary (books first) | Low to medium | XS |
| 8 | Question hints for the four resources without them. Needs wording the owner agrees with | Medium | XS |
| 9 | Related links from answers and essays to guides, tools and books, and onward links from detail pages. Editorial choices | Medium to high | M |
| 10 | Owner data entry: book formats and ISBNs in admin | Low to medium | owner |

**Suggested Step B:** fixes 1 to 5, with 6 to 8 if the owner wants them in the same release. Treat 9 as a separate editorial task. Phase 04.05 is reserved for Pick My Brain centralization: fixes 1 and 2 add records to the existing index and should not grow into that work. Keep IndexNow manual, after owner approval.

## Not verified

- Whether Google, Bing or any AI system has indexed or cites these pages: no Search Console, Bing Webmaster or analytics access.
- Whether hosting firewall or bot settings treat AI crawlers differently from the requests made here.
- Production Pick My Brain ranking: the local run had no long descriptions and no live search was made, so positions may differ. Missing records are certain.
- Whether IndexNow has been submitted for any Library URL.
- How social platforms currently display cached share images.
- The content behind acquisition forms and the downloadable files, which were not opened.
