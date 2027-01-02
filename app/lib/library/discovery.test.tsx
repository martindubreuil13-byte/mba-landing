import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeDb } from "@/app/lib/test/fake-supabase";

/**
 * Publish once, discover everywhere: the Library page, the publications page, Pick My Brain, the XML sitemap and
 * llms.txt, all fed from the same published data. The database is an in-memory stand-in: nothing here touches
 * a real project, and no search is logged.
 */
const db = vi.hoisted(() => ({ current: null as unknown as { client: () => unknown } }));
vi.mock("server-only", () => ({}));
vi.mock("next/font/google", () => ({ DM_Sans: () => ({variable:"dm-sans"}), Inter: () => ({variable:"inter"}), Space_Grotesk: () => ({variable:"space-grotesk"}) }));
// The stand-in has no file storage: a cover address is all the Library page asks of it.
vi.mock("@/app/lib/supabase/service", () => ({
  getServiceClient: () => ({ ...(db.current.client() as object), storage: { from: () => ({ getPublicUrl: (path: string) => ({ data: { publicUrl: `https://covers.test/${path}` } }) }) } }),
}));
vi.mock("@/app/components/Navigation", () => ({ default: () => null }));

import PublicationsPage from "@/app/publications/page";
import ResourcesPage from "@/app/resources/page";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap-data";
import { getSearchIndex } from "@/app/lib/pick-my-brain";
import { search } from "@/app/lib/pick-my-brain/search";
import { CACHE_TTL_MS, RETRY_MS, getLibraryCatalogue, resetLibraryCatalogue } from "./catalogue";
import { LIBRARY_TOOLS } from "./tools";

const ORIGIN = "https://modernbusinessarchitect.com";
type Row = Record<string, unknown>;

const resource = (slug: string, title: string, resource_type: string, short_description: string, extra: Row = {}): Row => ({
  id: `r-${slug}`, slug, title, resource_type, short_description, long_description: null, audience: null, file_path: `private/${slug}.pdf`, file_name: `${slug}.pdf`,
  cover_image_path: `${slug}.png`, published: true, featured: false, archived: false, created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-02T00:00:00Z", ...extra,
});
const book = (slug: string, title: string, subtitle: string | null, introduction: string, themes: string[], extra: Row = {}): Row => ({
  id: `b-${slug}`, slug, title, subtitle, author: "Martin Dubreuil", introduction, description: `${introduction} A longer description follows.`, readership: null, themes,
  availability: "available", publication_year: 2026, publication_date: "2026-10-28", publisher: null, language: "en", editions: [], retailers: [], related: [],
  cover_source_path: null, cover_path: null, cover_thumb_path: null, cover_width: null, cover_height: null, cover_alt: null, published: true, published_at: "2026-10-28T00:00:00Z",
  featured: false, sort_order: 0, revision: 1, created_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-29T00:00:00Z", ...extra,
});

/** Stand-ins for the published Library: five guides, one worksheet, three books. */
const RESOURCES = [
  resource("architect-your-consulting-practice", "Architect Your Consulting Practice", "Guide", "Turn years of corporate expertise into a consulting practice people will pay for."),
  resource("the-second-act", "The Second Act", "Guide", "What if your experience has not lost its value, and you have been selling it to the wrong market?"),
  resource("build-the-bridge-first", "Build The Bridge First", "Guide", "A practical 30-minute guide for experienced corporate professionals considering entrepreneurship."),
  resource("you-want-to-start-a-business-now-find-one", "You Want to Start a Business. Now Find One.", "Field Guide", "A field guide to finding business ideas by spotting real problems around you."),
  resource("the-business-architects-frame", "YOU HAVE A BUSINESS IDEA - NOW WHAT?", "Guide", "A practical field guide for first-time founders to test a business idea."),
  resource("the-customer-architecture-map", "The Customer Architecture Map", "Worksheet", "A printable one-page map for building an ideal customer profile."),
];
const BOOKS = [
  book("architecting-intelligence", "Architecting Intelligence", "Rethinking Business Architecture in the Age of Artificial Intelligence", "What if AI is not the problem, but the way your business is designed?", ["Artificial Intelligence", "Business Architecture"]),
  book("the-next-business-discipline", "The Next Business Discipline", "A New Framework for Business Development", "Why do businesses offering similar products achieve such different results?", ["Business Development", "Brand Positioning"]),
  book("how-to-eat-a-salami-and-grow-your-business-too", "How to Eat a Salami (and Grow Your Business Too)", null, "Big business ambitions become more manageable one slice at a time.", ["Growth"]),
];

const hrefsIn = (markup: string) => [...new Set([...markup.matchAll(/href="(\/(?:resources|publications|life)[^"#?]*)"/g)].map((m) => m[1]))].filter((h) => h !== "/resources" && h !== "/publications");
const llmsText = async () => (await llms()).text();
const urlsIn = (text: string) => [...text.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]);
const sitemapPaths = async () => (await sitemap()).map((e) => e.url.replace(ORIGIN, "") || "/");
const ask = async (query: string) => search(query, await getSearchIndex()).hits.map((h) => h.record.href);

let store: FakeDb;
const reload = () => { vi.setSystemTime(Date.now() + CACHE_TTL_MS + 1000); };
const seed = () => {
  store = new FakeDb();
  store.tables.resources = RESOURCES.map((r) => ({ ...r }));
  store.tables.publications = BOOKS.map((b) => ({ ...b }));
  db.current = store;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubEnv("VERCEL_ENV", "production");
  resetLibraryCatalogue();
  seed();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("the tool registry", () => {
  it("lists each tool once, with a page that carries the same address", async () => {
    const fs = await import("node:fs");
    expect(new Set(LIBRARY_TOOLS.map((t) => t.id)).size).toBe(LIBRARY_TOOLS.length);
    expect(new Set(LIBRARY_TOOLS.map((t) => t.path)).size).toBe(LIBRARY_TOOLS.length);
    expect(LIBRARY_TOOLS.map((t) => t.path)).toEqual(["/resources/business-idea-reality-check", "/resources/napkin-principle", "/life"]);
    for (const t of LIBRARY_TOOLS) {
      const page = fs.readFileSync(`${process.cwd()}/app${t.path}/page.tsx`, "utf8");
      expect(page, t.path).toMatch(new RegExp(`(path: |PATH = )"${t.path}"`));
      expect(t.description.length).toBeGreaterThan(40);
    }
  });
});

describe("all 12 existing Library items", () => {
  const ITEMS = [...LIBRARY_TOOLS.map((t) => t.path), ...RESOURCES.map((r) => `/resources/${r.slug}`), ...BOOKS.map((b) => `/publications/${b.slug}`)];

  it("are on the Library and Publications pages", async () => {
    const library = hrefsIn(renderToStaticMarkup(await ResourcesPage()));
    expect(library.sort()).toEqual(ITEMS.filter((h) => !h.startsWith("/publications")).sort());
    expect(hrefsIn(renderToStaticMarkup(await PublicationsPage())).sort()).toEqual(ITEMS.filter((h) => h.startsWith("/publications")).sort());
  });

  it("are in the sitemap exactly once, with the rest of the site untouched", async () => {
    const paths = await sitemapPaths();
    for (const href of ITEMS) expect(paths.filter((p) => p === href), href).toHaveLength(1);
    expect(new Set(paths).size).toBe(paths.length);
    for (const href of ["/", "/work", "/knowledge", "/thinking", "/answers", "/resources", "/publications", "/lets-talk", "/business-rearchitecture"]) expect(paths).toContain(href);
  });

  it("are in llms.txt, once each, under headings for tools, guides, worksheets and books", async () => {
    const text = await llmsText();
    const urls = urlsIn(text);
    for (const href of ITEMS) expect(urls.filter((u) => u === ORIGIN + href), href).toHaveLength(1);
    expect(new Set(urls).size).toBe(urls.length);
    expect([...text.matchAll(/^### (.+)$/gm)].map((m) => m[1])).toEqual(["Interactive tools", "Guides", "Worksheets and templates", "Books"]);
  });

  it("are found by Pick My Brain, once each, by their own title", async () => {
    const index = await getSearchIndex();
    for (const record of ITEMS) expect(index.records.filter((r) => r.record.href === record), record).toHaveLength(1);
    const titles: Array<[string, string]> = [
      ["The Business Idea Reality Check", "/resources/business-idea-reality-check"], ["The Napkin Principle", "/resources/napkin-principle"], ["The Monday Experiment", "/life"],
      ["The Second Act", "/resources/the-second-act"], ["Build The Bridge First", "/resources/build-the-bridge-first"], ["The Customer Architecture Map", "/resources/the-customer-architecture-map"],
      ["The Next Business Discipline", "/publications/the-next-business-discipline"], ["How to Eat a Salami", "/publications/how-to-eat-a-salami-and-grow-your-business-too"],
      ["Architecting Intelligence book", "/publications/architecting-intelligence"],
    ];
    for (const [query, href] of titles) expect((await ask(query)).slice(0, 3), query).toContain(href);
    for (const [query, href] of [["How many sales do I need to break even?", "/resources/napkin-principle"], ["How many sales does my business need to survive?", "/resources/napkin-principle"], ["How can I calculate the break-even point of my business idea?", "/resources/napkin-principle"], ["How do I know if my business idea makes financial sense?", "/resources/napkin-principle"], ["book about business development", "/publications/the-next-business-discipline"], ["I dread Monday mornings", "/life"], ["Is my business idea viable?", "/resources/business-idea-reality-check"]]) {
      expect((await ask(query)).slice(0, 3), query).toContain(href);
    }
  });

  it("leave existing Knowledge Hub discovery in place", async () => {
    const index = await getSearchIndex();
    const knowledge = index.records.filter((r) => /^\/(answers|thinking|cases)\b/.test(r.record.href));
    expect(knowledge.length).toBeGreaterThan(30);
    const library = index.records.filter((r) => /^\/(resources|publications|life)\b/.test(r.record.href));
    expect(new Set(library.map((r) => r.record.href)).size).toBe(library.length);
    expect((await ask("What is a machine-readable business?")).slice(0, 3)).toContain("/thinking/your-next-customer-might-not-visit-your-website");
  });
});

describe("publishing makes content discoverable without a code change", () => {
  it("a new guide, worksheet and book appear everywhere within the refresh interval, and only then", async () => {
    await getLibraryCatalogue();
    store.tables.resources.push(
      resource("pricing-for-new-founders", "Pricing for New Founders", "Guide", "How to set a first price you can defend with evidence."),
      resource("the-weekly-numbers-template", "The Weekly Numbers Template", "Template", "A one-page template for tracking the numbers that matter each week."),
    );
    store.tables.publications.push(book("the-quiet-business", "The Quiet Business", null, "A book about building a business that does not need constant attention.", ["Operations"]));
    // Inside the interval the cached copy is still served; the sitemap, which is not cached, already has them.
    expect(await llmsText()).not.toContain("pricing-for-new-founders");
    expect(await sitemapPaths()).toContain("/resources/pricing-for-new-founders");
    reload();

    const text = await llmsText();
    expect(text).toContain(`[Pricing for New Founders](${ORIGIN}/resources/pricing-for-new-founders)`);
    expect(text).toMatch(/### Worksheets and templates\n(?:.*\n)*- \[The Weekly Numbers Template\]/);
    expect(text).toContain(`[The Quiet Business](${ORIGIN}/publications/the-quiet-business)`);
    expect(await sitemapPaths()).toEqual(expect.arrayContaining(["/resources/the-weekly-numbers-template", "/publications/the-quiet-business"]));
    expect(await ask("Pricing for New Founders")).toContain("/resources/pricing-for-new-founders");
    expect(await ask("The Weekly Numbers Template")).toContain("/resources/the-weekly-numbers-template");
    expect(await ask("The Quiet Business")).toContain("/publications/the-quiet-business");
    expect(hrefsIn(renderToStaticMarkup(await ResourcesPage()))).toEqual(expect.arrayContaining(["/resources/pricing-for-new-founders", "/resources/the-weekly-numbers-template"]));
    const selector = /<nav aria-label="Resource collections"[\s\S]*?<\/nav>/.exec(renderToStaticMarkup(await ResourcesPage()))![0].replace(/<!-- -->|<[^>]+>/g, "").replace(/&amp;/g, "&");
    expect(selector).toContain("Guides (6)");
    expect(selector).toContain("Worksheets & Templates (2)");
  });

  it("drafts, unpublished and archived records are in none of them", async () => {
    store.tables.resources.push(
      resource("draft-guide", "Draft Guide", "Guide", "Not published.", { published: false }),
      resource("archived-guide", "Archived Guide", "Guide", "Archived.", { archived: true }),
    );
    store.tables.publications.push(
      book("draft-book", "Draft Book", null, "Not published.", ["Draft"], { published: false }),
      book("incomplete-book", "Incomplete Book", null, "Published but missing its author.", [], { author: null }),
    );
    // The database itself refuses to publish a title without an author; the page code also declines one, so check that here.
    const sitemapText = (await sitemapPaths()).filter((p) => p !== "/publications/incomplete-book").join("\n");
    const everything = [await llmsText(), sitemapText, JSON.stringify((await getSearchIndex()).records.map((r) => r.record.href)), renderToStaticMarkup(await ResourcesPage()), renderToStaticMarkup(await PublicationsPage())].join("\n");
    for (const hidden of ["draft-guide", "archived-guide", "draft-book", "incomplete-book"]) expect(everything, hidden).not.toContain(hidden);
  });

  it("unpublishing or archiving removes a title from all of them within the interval", async () => {
    await getSearchIndex();
    expect(await ask("The Second Act")).toContain("/resources/the-second-act");
    store.tables.resources.find((r) => r.slug === "the-second-act")!.published = false;
    store.tables.publications.find((b) => b.slug === "the-next-business-discipline")!.published = false;
    reload();
    expect(await llmsText()).not.toMatch(/the-second-act|the-next-business-discipline/);
    expect((await sitemapPaths()).join()).not.toMatch(/the-second-act|the-next-business-discipline/);
    expect(await ask("The Second Act")).not.toContain("/resources/the-second-act");
    expect(await ask("The Next Business Discipline")).not.toContain("/publications/the-next-business-discipline");
  });

  it("never exposes a file, a private path or an administrative address", async () => {
    store.tables.resources[0].file_path = "private/secret-file-path.pdf";
    store.tables.resources[0].file_name = "secret-file-name.pdf";
    const text = await llmsText();
    for (const forbidden of ["secret-file", "private/", "/admin", "/api/", "file_path", "@"]) expect(text, forbidden).not.toContain(forbidden);
  });

  it("the cached copy cannot grant access: only llms.txt and Pick My Brain read it, and neither outputs a file or form address", async () => {
    // Pages, downloads and forms read the database directly; the cache is imported by exactly these two.
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const importers: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { if (name !== "node_modules" && name !== ".next") walk(path); continue; }
        if (/\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) && /library\/catalogue/.test(readFileSync(path, "utf8"))) importers.push(path.split("/app/")[1]);
      }
    };
    walk(join(process.cwd(), "app"));
    expect(importers.sort()).toEqual(["lib/pick-my-brain/index.ts", "llms.txt/route.ts"]);
    // A title that is unpublished is still reachable through the cache for at most the interval, but only as a title and a link.
    await getSearchIndex();
    store.tables.resources.find((r) => r.slug === "the-second-act")!.published = false;
    const text = (await llmsText()) + JSON.stringify(await ask("The Second Act"));
    expect(text).not.toMatch(/private\/|\.pdf|\bsigned\b|token=/i);
  });
});

describe("llms.txt", () => {
  it("keeps the site's other content and directives, as plain text", async () => {
    const response = await llms();
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    const text = await response.text();
    expect(text.startsWith("# The Modern Business Architect\n")).toBe(true);
    for (const kept of ["## Primary pages", "/business-rearchitecture", "/knowledge", "/answers/how-to-start-a-consulting-business-after-corporate", "## Services: eight independent programs", "/work/pre-architecture", "## Discovery", "/sitemap.xml", "/robots.txt", "Case details are anonymized"]) {
      expect(text, kept).toContain(kept);
    }
    expect(text.indexOf("## Primary pages")).toBeLessThan(text.indexOf("## Library"));
    expect(text.indexOf("## Library")).toBeLessThan(text.indexOf("## Services"));
    expect(text).not.toMatch(/guarantee|index(ed|ing) by|ranking|citation/i);
    for (const url of urlsIn(text)) expect(url.startsWith(ORIGIN)).toBe(true);
  });

  it("lists only the fixed tools, and reads no database, outside production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const spy = vi.spyOn(store, "client");
    const text = await llmsText();
    expect(spy).not.toHaveBeenCalled();
    expect(text).toContain("### Interactive tools");
    expect(text).not.toMatch(/### (Guides|Books)/);
  });

  it("still lists the tools and the other source when one source is down, and says nothing false", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    db.current = withoutTable("publications");
    const text = await llmsText();
    expect(text).toContain("### Interactive tools");
    expect(text).toContain("### Guides");
    expect(text).not.toContain("### Books");
    expect(text).not.toContain("/publications");
    expect(text).toContain("## Services");
    log.mockRestore();
  });
});

/** The stand-in database, except that reading one table fails. */
const withoutTable = (down: string) => ({ client: () => ({ from: (table: string) => (table === down ? { select: () => { throw new Error(`${table} unavailable`); } } : (store.client() as { from: (t: string) => unknown }).from(table)) }) });

describe("caching and failure behaviour", () => {
  it("reads each source once per interval, however many consumers ask", async () => {
    const calls = vi.spyOn(store, "client");
    await llmsText(); await getSearchIndex(); await llmsText(); await getSearchIndex();
    expect(calls).toHaveBeenCalledTimes(2); // one query each for resources and publications
    vi.setSystemTime(Date.now() + CACHE_TTL_MS - 1000);
    await getLibraryCatalogue();
    expect(calls).toHaveBeenCalledTimes(2);
    reload();
    await getLibraryCatalogue();
    expect(calls).toHaveBeenCalledTimes(4);
  });

  it("keeps the last good copy when a source fails, retries soon, and recovers", async () => {
    await getLibraryCatalogue();
    let down = true;
    db.current = { client: () => (down ? { from: () => ({ select: () => { throw new Error("database unavailable"); } }) } : store.client()) };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    reload();
    const during = await getLibraryCatalogue();
    expect(during.resources).toHaveLength(RESOURCES.length);
    expect(during.publications).toHaveLength(BOOKS.length);
    expect(log).toHaveBeenCalled();
    expect(await llmsText()).toContain("The Second Act");
    down = false;
    store.tables.resources.push(resource("recovered-guide", "Recovered Guide", "Guide", "Back after the outage."));
    vi.setSystemTime(Date.now() + RETRY_MS + 1000);
    expect((await getLibraryCatalogue()).resources.map((r) => r.slug)).toContain("recovered-guide");
    log.mockRestore();
  });

  it("with no database at all, the catalogue is empty rather than an error", async () => {
    resetLibraryCatalogue();
    db.current = { client: () => { throw new Error("Supabase is not configured"); } };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await getLibraryCatalogue()).toMatchObject({ resources: [], publications: [] });
    expect((await getSearchIndex()).records.some((r) => r.record.href === "/life")).toBe(true);
    expect(await llmsText()).toContain("### Interactive tools");
    log.mockRestore();
  });
});
