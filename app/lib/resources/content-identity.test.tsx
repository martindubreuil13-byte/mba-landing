import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeDb } from "@/app/lib/test/fake-supabase";

/**
 * Content identity: each published Library item states who it is the same way everywhere (page title and description,
 * canonical address, share image, structured data), and a newly published item gets the same without further code.
 * The database is an in-memory stand-in; nothing here touches a real project.
 */
const db = vi.hoisted(() => ({ current: null as unknown as { client: () => unknown } }));
vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "dm-sans" }),
  Inter: () => ({ variable: "inter" }),
  Space_Grotesk: () => ({ variable: "space-grotesk" }),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/app/lib/supabase/service", () => ({
  getServiceClient: () => ({ ...(db.current.client() as object), storage: { from: () => ({ getPublicUrl: (path: string) => ({ data: { publicUrl: `https://covers.test/${path}` } }) }) } }),
}));
vi.mock("@/app/components/Navigation", () => ({ default: () => null }));

import ResourcesLayout, { metadata as resourcesMetadata } from "@/app/resources/layout";
import ResourcesPage from "@/app/resources/page";
import ResourceLayout, { generateMetadata as resourceMetadata } from "@/app/resources/[slug]/layout";
import { GET as shareImage } from "@/app/resources/[slug]/og/route";
import { generateMetadata as bookMetadata } from "@/app/publications/[slug]/page";
import PublicationPage from "@/app/publications/[slug]/page";
import NapkinPage, { metadata as napkinMetadata } from "@/app/resources/napkin-principle/page";
import RealityCheckPage, { metadata as realityMetadata } from "@/app/resources/business-idea-reality-check/page";
import LifePage, { metadata as lifeMetadata } from "@/app/life/page";
import { LIBRARY_TOOLS } from "@/app/lib/library/tools";
import { concise } from "@/app/lib/library/discovery";
import { resetLibraryCatalogue } from "@/app/lib/library/catalogue";

type Row = Record<string, unknown>;
const resource = (slug: string, title: string, resource_type: string, short_description: string, extra: Row = {}): Row => ({
  id: `r-${slug}`, slug, title, resource_type, short_description, long_description: null, audience: "Founders thinking about a first business", file_path: `private/${slug}.pdf`, file_name: `${slug}.pdf`,
  cover_image_path: `${slug}/cover.png`, published: true, featured: false, archived: false, created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-02T00:00:00Z", ...extra,
});
const book = (slug: string, title: string, subtitle: string | null, introduction: string, extra: Row = {}): Row => ({
  id: `b-${slug}`, slug, title, subtitle, author: "Martin Dubreuil", introduction, description: `${introduction} More follows.`, readership: null, themes: ["Business"],
  availability: "available", publication_year: 2026, publication_date: "2026-10-28", publisher: null, language: "en", editions: [], retailers: [], related: [],
  cover_source_path: null, cover_path: null, cover_thumb_path: null, cover_width: null, cover_height: null, cover_alt: null, published: true, published_at: "2026-10-28T00:00:00Z",
  featured: false, sort_order: 0, revision: 1, created_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-29T00:00:00Z", ...extra,
});
const LONG = "A deliberately long introduction that goes past the two hundred character mark so that it has to be shortened for a search result. It keeps going with a second sentence that ends here. And then a third sentence that should never be reached by a snippet of this size at all.";

const RESOURCES = [
  resource("architect-your-consulting-practice", "Architect Your Consulting Practice", "Guide", "Turn years of corporate expertise into a consulting practice."),
  resource("the-second-act", "The Second Act", "Guide", "What if your experience has not lost its value?"),
  resource("build-the-bridge-first", "Build The Bridge First", "Guide", "A practical 30-minute guide for experienced corporate professionals."),
  resource("you-want-to-start-a-business-now-find-one", "You Want to Start a Business. Now Find One.", "Field Guide", "A field guide to finding business ideas."),
  resource("the-business-architects-frame", "YOU HAVE A BUSINESS IDEA - NOW WHAT?", "Guide", "A practical field guide for first-time founders."),
  resource("the-customer-architecture-map", "The Customer Architecture Map", "Worksheet", "A printable one-page map for building an ideal customer profile.", { audience: null }),
];
const BOOKS = [
  book("architecting-intelligence", "Architecting Intelligence", "Rethinking Business Architecture in the Age of Artificial Intelligence", LONG),
  book("the-next-business-discipline", "The Next Business Discipline", "A New Framework for Business Development", "Why do businesses offering similar products achieve such different results?"),
  book("how-to-eat-a-salami-and-grow-your-business-too", "How to Eat a Salami (and Grow Your Business Too)", null, "Big business ambitions become more manageable one slice at a time."),
];

let store: FakeDb;
beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");
  resetLibraryCatalogue();
  store = new FakeDb();
  store.tables.resources = RESOURCES.map((r) => ({ ...r }));
  store.tables.publications = BOOKS.map((b) => ({ ...b }));
  db.current = store;
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const ldIn = (markup: string): Row[] => [...markup.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/\\u003c/g, "<")));
const ofType = (blocks: Row[], type: string) => blocks.filter((b) => b["@type"] === type);
const resourceMarkup = async (slug: string) => renderToStaticMarkup(await ResourceLayout({ children: null, ...params(slug) }));
const bookMarkup = async (slug: string) => renderToStaticMarkup(await PublicationPage(params(slug)));
const FORBIDDEN = ["aggregateRating", "review", "offers", "price", "isbn", "datePublished", "ratingValue"];

type Meta = { title?: unknown; description?: string | null; alternates?: { canonical?: unknown }; openGraph?: { title?: unknown; description?: string | null; url?: unknown; images?: unknown }; twitter?: { images?: unknown } };
const imageUrl = (images: unknown): string => {
  const first = Array.isArray(images) ? images[0] : images;
  return typeof first === "string" ? first : (first as { url: string }).url;
};

describe("metadata of the twelve Library items", () => {
  it("each resource has its own title, description, canonical and share image, the same on every platform", async () => {
    for (const r of RESOURCES) {
      const m = (await resourceMetadata(params(r.slug as string))) as Meta;
      expect(m.title, r.slug as string).toBe(`${r.title} | The Modern Business Architect`);
      expect(m.description).toBe(r.short_description);
      expect(m.alternates?.canonical).toBe(`/resources/${r.slug}`);
      expect(m.openGraph?.title).toBe(m.title);
      expect(m.openGraph?.description).toBe(m.description);
      const og = imageUrl(m.openGraph?.images);
      expect(og).toMatch(new RegExp(`^/resources/${r.slug}/og\\?v=[0-9a-f]{8}$`));
      expect(imageUrl(m.twitter?.images)).toBe(og);
    }
  });

  it("the share-image address changes when the cover is replaced, so platforms fetch it again", async () => {
    const before = imageUrl(((await resourceMetadata(params("the-second-act"))) as Meta).openGraph?.images);
    store.tables.resources.find((r) => r.slug === "the-second-act")!.cover_image_path = "the-second-act/new-cover.png";
    expect(imageUrl(((await resourceMetadata(params("the-second-act"))) as Meta).openGraph?.images)).not.toBe(before);
  });

  it("a resource that is not published has no metadata and no share image", async () => {
    store.tables.resources.find((r) => r.slug === "the-second-act")!.published = false;
    expect(await resourceMetadata(params("the-second-act"))).toEqual({ robots: { index: false, follow: false } });
    expect((await shareImage(new Request("https://x.test"), params("the-second-act"))).status).toBe(404);
    expect((await shareImage(new Request("https://x.test"), params("not-a-resource"))).status).toBe(404);
  });

  it("each book has its title with subtitle, a description that ends cleanly, canonical and book type", async () => {
    for (const b of BOOKS) {
      const m = (await bookMetadata(params(b.slug as string))) as Meta & { openGraph?: { type?: string } };
      expect(m.title).toBe(b.subtitle ? `${b.title}: ${b.subtitle}` : b.title);
      expect(m.alternates?.canonical).toBe(`/publications/${b.slug}`);
      expect(m.openGraph?.type).toBe("book");
      expect((m.description ?? "").length).toBeLessThanOrEqual(201);
    }
    const long = (await bookMetadata(params("architecting-intelligence"))) as Meta;
    expect(long.description).toBe(concise(LONG));
    expect(long.description).toMatch(/\.$/);
  });

  it("the Library index has one site name in its title, and the tools keep their own", () => {
    expect(resourcesMetadata.title).toBe("Free Resources");
    for (const m of [napkinMetadata, realityMetadata]) expect(String(m.title).match(/The Modern Business Architect/g)).toHaveLength(1);
    expect(napkinMetadata.alternates?.canonical).toBe("/resources/napkin-principle");
    expect(realityMetadata.alternates?.canonical).toBe("/resources/business-idea-reality-check");
    expect(lifeMetadata.alternates?.canonical).toBe("/life");
    expect(imageUrl((lifeMetadata.openGraph as Meta["openGraph"])?.images)).toBe("/og/monday-experiment.png");
  });
});

describe("structured data of the twelve Library items", () => {
  it("each resource is one CreativeWork, and its page says that page is about it", async () => {
    for (const r of RESOURCES) {
      const blocks = ldIn(await resourceMarkup(r.slug as string));
      const url = `https://modernbusinessarchitect.com/resources/${r.slug}`;
      const work = ofType(blocks, "CreativeWork");
      const page = ofType(blocks, "WebPage");
      expect(work, r.slug as string).toHaveLength(1);
      expect(page).toHaveLength(1);
      expect(blocks).toHaveLength(2); // nothing about the Library index or any other page
      expect(work[0]["@id"]).toBe(`${url}#resource`);
      expect(page[0]["@id"]).toBe(`${url}#webpage`);
      expect(page[0].mainEntity).toEqual({ "@id": `${url}#resource` });
      expect(page[0]).not.toHaveProperty("about");
      expect(work[0].mainEntityOfPage).toEqual({ "@id": `${url}#webpage` });
      expect(work[0].image).toBe(`https://covers.test/${r.slug}/cover.png`);
      expect(page[0].primaryImageOfPage).toEqual({ "@type": "ImageObject", url: `https://covers.test/${r.slug}/cover.png` });
      expect(work[0].audience).toEqual(r.audience ? { "@type": "Audience", audienceType: r.audience } : undefined);
      expect(work[0].isAccessibleForFree).toBe(true);
      for (const key of FORBIDDEN) expect(JSON.stringify(blocks), key).not.toContain(`"${key}"`);
    }
  });

  it("an online guide keeps its reading time and sections", async () => {
    const work = ofType(ldIn(await resourceMarkup("build-the-bridge-first")), "CreativeWork")[0];
    expect(work.timeRequired).toBe("PT30M");
    expect((work.hasPart as unknown[]).length).toBeGreaterThan(3);
    expect(ofType(ldIn(await resourceMarkup("the-second-act")), "CreativeWork")[0]).not.toHaveProperty("hasPart");
  });

  it("the Library index is a CollectionPage, and only that page says so", async () => {
    const index = ldIn(renderToStaticMarkup(await ResourcesPage()));
    expect(ofType(index, "CollectionPage")).toHaveLength(1);
    expect(index[0]["@id"]).toBe("https://modernbusinessarchitect.com/resources#webpage");
    expect(renderToStaticMarkup(await ResourcesLayout({ children: null }))).not.toContain("ld+json");
    for (const slug of ["the-second-act", "architecting-intelligence"]) {
      expect(JSON.stringify(ldIn(slug.startsWith("arch") ? await bookMarkup(slug) : await resourceMarkup(slug)))).not.toContain("CollectionPage");
    }
  });

  it("each tool is one WebApplication with its own page, never a page about the Library index", () => {
    const pages = { "/resources/business-idea-reality-check": RealityCheckPage(), "/resources/napkin-principle": NapkinPage(), "/life": LifePage() };
    for (const tool of LIBRARY_TOOLS) {
      const blocks = ldIn(renderToStaticMarkup(pages[tool.path as keyof typeof pages]));
      const url = `https://modernbusinessarchitect.com${tool.path}`;
      const app = ofType(blocks, "WebApplication");
      expect(app, tool.id).toHaveLength(1);
      expect(app[0]).toMatchObject({ "@id": `${url}#tool`, name: tool.title, url, isAccessibleForFree: true });
      expect(app[0].applicationCategory).toBe(tool.applicationCategory);
      expect(ofType(blocks, "WebPage")[0]).toMatchObject({ "@id": `${url}#webpage`, mainEntity: { "@id": `${url}#tool` } });
      expect(JSON.stringify(blocks)).not.toContain("/resources#webpage");
      for (const key of FORBIDDEN) expect(JSON.stringify(blocks), key).not.toContain(`"${key}"`);
    }
  });

  it("each book is one Book, its page says the page is about it, and nothing unpublished is claimed", async () => {
    for (const b of BOOKS) {
      const blocks = ldIn(await bookMarkup(b.slug as string));
      const url = `https://modernbusinessarchitect.com/publications/${b.slug}`;
      const books = ofType(blocks, "Book");
      expect(books, b.slug as string).toHaveLength(1);
      expect(books[0]["@id"]).toBe(`${url}#book`);
      expect(ofType(blocks, "WebPage")[0]).toMatchObject({ "@id": `${url}#webpage`, mainEntity: { "@id": `${url}#book` } });
      expect(books[0]).not.toHaveProperty("isbn");
      expect(books[0]).not.toHaveProperty("workExample"); // no edition was entered
      expect(JSON.stringify(blocks)).not.toMatch(/aggregateRating|"review"|offers|price/);
    }
  });

  it("every tool in the registry has a page that emits its structured data", async () => {
    const { readFileSync } = await import("node:fs");
    for (const tool of LIBRARY_TOOLS) {
      const source = readFileSync(`app${tool.path}/page.tsx`, "utf8");
      expect(source, tool.id).toContain("LibraryToolStructuredData");
    }
  });
});

describe("publishing makes identity automatic", () => {
  it("a new resource, with or without a cover, and a new book, get metadata, a share image address and structured data", async () => {
    store.tables.resources.push(
      resource("new-worksheet", "A New Worksheet", "Worksheet", "A worksheet published after this release."),
      resource("no-cover-guide", "A Guide Without a Cover", "Guide", "No cover has been uploaded yet.", { cover_image_path: null, audience: null }),
    );
    store.tables.publications.push(book("new-book", "A New Book", "With a Subtitle", "A book published after this release."));
    for (const slug of ["new-worksheet", "no-cover-guide"]) {
      const m = (await resourceMetadata(params(slug))) as Meta;
      expect(imageUrl(m.openGraph?.images)).toContain(`/resources/${slug}/og`);
      const blocks = ldIn(await resourceMarkup(slug));
      expect(ofType(blocks, "CreativeWork")).toHaveLength(1);
      expect(ofType(blocks, "WebPage")[0].mainEntity).toEqual({ "@id": `https://modernbusinessarchitect.com/resources/${slug}#resource` });
    }
    const noCover = ofType(ldIn(await resourceMarkup("no-cover-guide")), "CreativeWork")[0];
    expect(noCover).not.toHaveProperty("image");
    expect(noCover).not.toHaveProperty("audience");
    expect(((await resourceMetadata(params("no-cover-guide"))) as Meta).openGraph?.images).toBeDefined();
    expect(((await bookMetadata(params("new-book"))) as Meta).title).toBe("A New Book: With a Subtitle");
    expect(ofType(ldIn(await bookMarkup("new-book")), "Book")).toHaveLength(1);
  });
});

describe("links shared before this release", () => {
  it("the previous share-image address forwards to the resource's own image, which is made in one place", async () => {
    const { default: nextConfig } = await import("../../../next.config");
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({ source: "/resources/:slug/opengraph-image", destination: "/resources/:slug/og", permanent: true });
  });
});

describe("the share image", () => {
  const png = (width: number, height: number, colour: string) => sharp({ create: { width, height, channels: 3, background: colour } }).png().toBuffer();
  // Only the cover's address is answered here; the image renderer's own requests pass through.
  const serveCover = (bytes: Buffer | null) => {
    const real = globalThis.fetch;
    vi.stubGlobal("fetch", async (input: Parameters<typeof fetch>[0], init?: RequestInit) =>
      String(input).startsWith("https://covers.test/")
        ? bytes ? new Response(new Uint8Array(bytes), { status: 200 }) : new Response("no", { status: 404 })
        : real(input, init));
  };

  it.each([
    ["a portrait cover", 800, 1200],
    ["a landscape cover", 1600, 900],
    ["a small square cover", 300, 300],
  ])("%s becomes a 1200 by 630 PNG", async (_name, w, h) => {
    serveCover(await png(w, h, "#6b1f1f"));
    const response = await shareImage(new Request("https://x.test"), params("the-second-act"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    const meta = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  }, 20000);

  it("a resource with no cover, or a cover that cannot be read, still gets the branded card", async () => {
    store.tables.resources.find((r) => r.slug === "the-second-act")!.cover_image_path = null;
    const none = await shareImage(new Request("https://x.test"), params("the-second-act"));
    expect(none.status).toBe(200);
    serveCover(null);
    expect((await shareImage(new Request("https://x.test"), params("build-the-bridge-first"))).status).toBe(200);
    serveCover(Buffer.from("not an image"));
    expect((await shareImage(new Request("https://x.test"), params("build-the-bridge-first"))).status).toBe(200);
  }, 20000);
});
