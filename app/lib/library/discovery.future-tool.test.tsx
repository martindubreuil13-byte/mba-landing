import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FakeDb } from "@/app/lib/test/fake-supabase";

/** A future interactive tool: one registry entry, and no other change, makes it appear in every discovery mechanism. */
const { FUTURE } = vi.hoisted(() => ({ FUTURE: {
  id: "runway-calculator",
  path: "/resources/runway-calculator",
  title: "The Runway Calculator",
  description: "Work out how many months of cash your business has left at its current spending.",
  intents: ["How long will my cash last?", "How many months of runway do I have?"],
  topics: ["runway", "cash", "burn rate"],
} }));
vi.mock("@/app/lib/library/tools", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/lib/library/tools")>();
  return { ...actual, LIBRARY_TOOLS: [...actual.LIBRARY_TOOLS, FUTURE] };
});
vi.mock("server-only", () => ({}));
vi.mock("next/font/google", () => ({ DM_Sans: () => ({variable:"dm-sans"}), Inter: () => ({variable:"inter"}), Space_Grotesk: () => ({variable:"space-grotesk"}) }));
const empty = vi.hoisted(() => ({ client: null as unknown as { client: () => unknown } }));
vi.mock("@/app/lib/supabase/service", () => ({ getServiceClient: () => empty.client.client() }));
vi.mock("@/app/components/Navigation", () => ({ default: () => null }));

import { GET as llms } from "@/app/llms.txt/route";
import ResourcesPage from "@/app/resources/page";
import sitemap from "@/app/sitemap-data";
import { getSearchIndex } from "@/app/lib/pick-my-brain";
import { search } from "@/app/lib/pick-my-brain/search";
import { resetLibraryCatalogue } from "./catalogue";

beforeEach(() => {
  const store = new FakeDb();
  store.tables.publications = [];
  empty.client = store;
  vi.stubEnv("VERCEL_ENV", "production");
  resetLibraryCatalogue();
});

describe("a tool added to the registry", () => {
  it("is on the Library page, in order, and in the counts", async () => {
    const html = renderToStaticMarkup(await ResourcesPage());
    const tools = /<section aria-labelledby="interactive-tools-heading"[\s\S]*?<\/section>/.exec(html)![0];
    expect([...tools.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(["/resources/business-idea-reality-check", "/resources/napkin-principle", "/life", FUTURE.path]);
    expect(tools).toContain(FUTURE.title);
    expect(tools).toContain(FUTURE.description);
    const selector = /<nav aria-label="Resource collections"[\s\S]*?<\/nav>/.exec(html)![0].replace(/<!-- -->|<[^>]+>/g, "");
    expect(selector).toContain("All (4)");
    expect(selector).toContain("Interactive Tools (4)");
  });

  it("is in the sitemap, llms.txt and Pick My Brain, once each", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.filter((u) => u.endsWith(FUTURE.path))).toHaveLength(1);
    expect(new Set(urls).size).toBe(urls.length);

    const text = await (await llms()).text();
    expect(text.match(new RegExp(`\\]\\(https://modernbusinessarchitect.com${FUTURE.path}\\)`, "g"))).toHaveLength(1);
    expect(text).toMatch(/### Interactive tools\n(?:.*\n)*- \[The Runway Calculator\]/);

    const index = await getSearchIndex();
    expect(index.records.filter((r) => r.record.href === FUTURE.path)).toHaveLength(1);
    expect(search("How many months of runway do I have?", index).hits[0]?.record.href).toBe(FUTURE.path);
  });

  it("does not disturb how the existing tools are found", async () => {
    const index = await getSearchIndex();
    for (const [query, href] of [["Is my business idea viable?", "/resources/business-idea-reality-check"], ["I dread Monday mornings", "/life"], ["How many sales do I need to break even?", "/resources/napkin-principle"]]) {
      expect(search(query, index).hits.slice(0, 2).map((h) => h.record.href), query).toContain(href);
    }
  });
});
