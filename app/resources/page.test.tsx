import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { classifyResources } from "@/app/lib/resources/collections";
import { RESOURCE_TYPES } from "@/app/lib/resources/types";
import ResourcesPage from "./page";

/** How /resources groups what it shows. Data is a stand-in: no database is read. */
const published = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock("@/app/lib/resources/queries", () => ({ listPublishedResources: async () => published.rows }));
vi.mock("@/app/lib/resources/storage", () => ({ getResourceCoverUrl: (r: { slug: string }) => `/cover/${r.slug}` }));
vi.mock("@/app/components/Navigation", () => ({ default: () => null }));

const row = (slug: string, resource_type: string) => ({ slug, resource_type, title: `Title ${slug}`, short_description: `About ${slug}`, audience: null });
const TOOLS = ["business-idea-reality-check", "napkin-principle"];

const render = async (rows: ReturnType<typeof row>[]) => {
  published.rows = rows;
  const html = renderToStaticMarkup(await ResourcesPage());
  const collections = [...html.matchAll(/<section aria-labelledby="[^"]*-heading"[^>]*><h2[^>]*>([^<]*)<\/h2>([\s\S]*?)<\/section>/g)];
  const linksIn = (markup: string) => [...markup.matchAll(/href="\/resources\/([^"]+)"/g)].map((m) => m[1]);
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
    expect(page.links).toHaveLength(8);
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
