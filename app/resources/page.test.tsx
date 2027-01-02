import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ALL, CollectionsView } from "@/app/components/resources/LibraryCollections";
import { classifyResources } from "@/app/lib/resources/collections";
import { RESOURCE_TYPES } from "@/app/lib/resources/types";
import ResourcesPage from "./page";

/** How /resources groups and filters what it shows. Data is a stand-in: no database is read. */
const published = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock("@/app/lib/resources/queries", () => ({ listPublishedResources: async () => published.rows }));
vi.mock("@/app/lib/resources/storage", () => ({ getResourceCoverUrl: (r: { slug: string }) => `/cover/${r.slug}` }));
vi.mock("@/app/components/Navigation", () => ({ default: () => null }));
vi.mock("next/font/google", () => ({ DM_Sans:()=>({variable:"body"}), Inter:()=>({variable:"label"}), Space_Grotesk:()=>({variable:"display"}) }));

const row = (slug: string, resource_type: string) => ({ slug, resource_type, title: `Title ${slug}`, short_description: `About ${slug}`, audience: null });
const TOOLS = ["business-idea-reality-check", "napkin-principle", "/life"];

const render = async (rows: ReturnType<typeof row>[]) => {
  published.rows = rows;
  const html = renderToStaticMarkup(await ResourcesPage());
  const collections = [...html.matchAll(/<section aria-labelledby="[^"]*-heading"[^>]*><h2[^>]*>([^<]*)<\/h2>([\s\S]*?)<\/section>/g)];
  // A tool is known by its slug under /resources, or by its own address.
  const linksIn = (markup: string) => [...markup.matchAll(/href="(?:\/resources\/([^"]+)|(\/life))"/g)].map((m) => m[1] ?? m[2]);
  return { html, headings: collections.map((c) => c[1]), grouped: Object.fromEntries(collections.map((c) => [c[1], linksIn(c[2])])), links: linksIn(html) };
};

describe("classifyResources", () => {
  it("places every admin type, and any unknown value, in exactly one collection", () => {
    const rows = [...RESOURCE_TYPES, "Podcast", "guide", ""].map((resource_type) => ({ resource_type }));
    const { guides, worksheets, other } = classifyResources(rows);
    expect(guides.map((r) => r.resource_type)).toEqual(["Guide", "Field Guide"]);
    expect(worksheets.map((r) => r.resource_type)).toEqual(["Checklist", "Worksheet", "Template"]);
    expect(other.map((r) => r.resource_type)).toEqual(["Report", "Tool", "Other", "Podcast", "guide", ""]);
  });
});

describe("/resources", () => {
  it("groups resources under headings and keeps the incoming order inside each", async () => {
    const page = await render([row("newest-guide", "Guide"), row("sheet", "Worksheet"), row("field", "Field Guide"), row("older-guide", "Guide"), row("template", "Template"), row("list", "Checklist")]);
    expect(page.headings).toEqual(["Interactive Tools", "Guides", "Worksheets &amp; Templates"]);
    expect(page.grouped).toEqual({ Guides: ["newest-guide", "field", "older-guide"], "Interactive Tools": TOOLS, "Worksheets &amp; Templates": ["sheet", "template", "list"] });
    expect(page.links).toHaveLength(9);
  });

  it("offers The Monday Experiment as a free tool that needs no registration, counted from what is published", async () => {
    const page = await render([...["a", "b", "c", "d", "e"].map((slug) => row(slug, "Guide")), row("sheet", "Worksheet")]);
    expect(selectorOf(page.html).map((o) => o.label)).toEqual(["All (9)", "Interactive Tools (3)", "Guides (5)", "Worksheets & Templates (1)"]);
    const card = /<a[^>]*href="\/life"[\s\S]*?<\/a>/.exec(page.html)![0].replace(/<!-- -->|<[^>]+>/g, "");
    for (const text of ["The Monday Experiment", "How many more Mondays will you spend wishing it was Friday?", "An interactive experiment about time, work and the life you still have the opportunity to create.", "Free · No registration required", "Try the experiment"]) {
      expect(card).toContain(text);
    }
  });

  it("keeps a resource of any other type visible, including a downloadable Tool", async () => {
    const page = await render([row("report", "Report"), row("misc", "Other"), row("download", "Tool"), row("mystery", "Something New")]);
    expect(page.headings).toEqual(["Interactive Tools", "More Resources"]);
    expect(page.grouped["More Resources"]).toEqual(["report", "misc", "download", "mystery"]);
    expect(page.grouped["Interactive Tools"]).toEqual(TOOLS);
  });

  it("shows no empty collection, and keeps the waiting note when there is nothing to download", async () => {
    const page = await render([]);
    expect(page.headings).toEqual(["Interactive Tools"]);
    expect(page.html).toContain("The first resource is on its way.");
    expect((await render([row("g", "Guide")])).html).not.toContain("on its way");
  });
});

const selectorOf = (html: string) =>
  [...(/<nav aria-label="Resource collections"[\s\S]*?<\/nav>/.exec(html)![0]).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: /href="([^"]*)"/.exec(m[1])![1],
    label: m[2].replace(/<!-- -->|<[^>]+>/g, "").replace(/&amp;/g, "&"),
    pressed: /aria-pressed="([^"]*)"/.exec(m[1])?.[1],
  }));

describe("collection selector", () => {
  it("counts what is published, in page order, and omits empty collections", async () => {
    const page = await render([row("a", "Guide"), row("b", "Field Guide"), row("c", "Template")]);
    expect(selectorOf(page.html).map((o) => o.label)).toEqual(["All (6)", "Interactive Tools (3)", "Guides (2)", "Worksheets & Templates (1)"]);
    const more = await render([row("a", "Guide"), row("r", "Report"), row("t", "Tool")]);
    expect(selectorOf(more.html).map((o) => o.label)).toEqual(["All (6)", "Interactive Tools (3)", "Guides (1)", "More Resources (2)"]);
    expect(selectorOf((await render([])).html).map((o) => o.label)).toEqual(["All (3)", "Interactive Tools (3)"]);
  });

  it("works as links to each collection before scripts run, with everything visible", async () => {
    const { html } = await render([row("a", "Guide"), row("s", "Worksheet")]);
    for (const option of selectorOf(html)) {
      expect(html).toContain(`id="${option.href.slice(1)}"`);
      expect(option.pressed).toBeUndefined();
    }
    expect(html).not.toMatch(/<section[^>]*hidden=""/);
  });

  const view = (selected: string) =>
    renderToStaticMarkup(
      <CollectionsView
        selected={selected}
        enhanced
        onSelect={() => {}}
        note={<p>waiting note</p>}
        collections={[
          { id: "interactive-tools", title: "Interactive Tools", count: 2, content: <a href="/tool">tool</a> },
          { id: "guides", title: "Guides", count: 1, content: <a href="/guide">guide</a> },
        ]}
      />,
    );
  const visible = (html: string) => [...html.matchAll(/<section aria-labelledby="([^"]*)-heading"([^>]*)>/g)].filter((m) => !m[2].includes('hidden=""')).map((m) => m[1]);

  it.each([
    [ALL, ["interactive-tools", "guides"], "All (3)"],
    ["guides", ["guides"], "Guides (1)"],
    ["interactive-tools", ["interactive-tools"], "Interactive Tools (2)"],
  ])("selecting %s shows only its collections and keeps every link in the page", (selected, shown, pressed) => {
    const html = view(selected);
    expect(visible(html)).toEqual(shown);
    expect(selectorOf(html).filter((o) => o.pressed === "true").map((o) => o.label)).toEqual([pressed]);
    expect(html).toContain('href="/tool"');
    expect(html).toContain('href="/guide"');
    expect(html.includes("waiting note")).toBe(selected === ALL);
  });
});
