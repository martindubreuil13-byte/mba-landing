import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("next/font/google", () => ({ DM_Sans:()=>({variable:"body"}), Space_Grotesk:()=>({variable:"display"}) }));
import { INTRO_BOOKING_PATH } from "@/app/lib/booking";
import { NAV_CATEGORIES, NAV_CTA } from "@/app/components/navigation-structure";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import { buildIndex, search } from "@/app/lib/pick-my-brain/search";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap-data";
import LifePage from "./page";

/** /life is a public, listed tool: self-contained and silent about what a visitor sets. */
// The sitemap reads published content from the database; these tests do not.
vi.mock("server-only", () => ({}));
vi.mock("@/app/lib/resources/queries", () => ({ listPublishedResources: async () => [] }));
vi.mock("@/app/lib/publications/queries", () => ({ listPublishedForSitemap: async () => [], listPublishedPublications: async () => [] }));
const APP = path.resolve(__dirname, "..");
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const OWN = [path.join(APP, "life"), path.join(APP, "components/life"), path.join(APP, "lib/life")];

describe("/life", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("renders the opening, the illustrative figures and the revelation on the server", () => {
    const html = renderToStaticMarkup(<LifePage />);
    for (const text of [
      "The Monday", "Experiment.", "How many more Mondays will you spend wishing it was Friday?", "Every square is one Monday.",
      "When do you expect to retire?", "Out of ten Monday mornings, how many do you genuinely look forward to?", "Never.", "Every single one.",
      "2,452", "1,774", "678", "136", "542", "72%",
      "You cannot change these.", "You don’t have to accept these.", "You can create more of these.",
      "Make the remaining Mondays count.", "Squares are grouped by category, not by predicted dates.",
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toMatch(/<span>One square\.<\/span> <span>One Monday\.<\/span> <span>One life\.<\/span>/);
    expect(html.match(/type="range"/g)).toHaveLength(5); // four sliders, and the small-screen control that moves one of them
    expect(html.match(/data-tile="dreaded"/g)).toHaveLength(8);
    expect(html.match(/data-tile="enjoyed"/g)).toHaveLength(2);
    expect(html).not.toMatch(/working day|weekend|days off/i);
    expect([...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1])).toEqual(["/lets-talk", "/privacy"]);
    expect(html).not.toMatch(/type="(email|text)"|<textarea/);
  });

  it("keeps the black revelation to one number, the Mondays not looked forward to", () => {
    const html = renderToStaticMarkup(<LifePage />);
    const revelation = /<section[^>]*data-revelation[\s\S]*?<\/section>/.exec(html)![0];
    const order = ["If nothing changes", "542", "More Mondays you might spend wishing it was Friday.", "Out of approximately 678 Mondays before retirement.", "Is that really how you want to spend them?"];
    const at = order.map((text) => revelation.indexOf(text));
    expect(at.every((position) => position > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(revelation).not.toContain("136");
    // Said once, in the closing words, not in the black section.
    expect(revelation).not.toContain("start living");
    expect(html.match(/Don’t wait for retirement to start living\./g)).toHaveLength(1);
  });

  it("ends with a personal invitation that leads to the established Let's Talk journey, after the closing words", () => {
    const html = renderToStaticMarkup(<LifePage />);
    expect(NAV_CTA.href).toBe("/lets-talk");
    expect(INTRO_BOOKING_PATH).toBe("/book/complementary-session"); // the free first conversation that journey offers
    const order = ["Architect a life you", "A personal invitation", "about your Mondays.", "You. The entrepreneur.", "Curious about how I work?", "First conversation on me.", "Reset the experiment"];
    const at = order.map((text) => html.lastIndexOf(text));
    expect(at.every((position) => position > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html).not.toContain("<form action");
  });

  it("offers each legend category as a control that starts unpressed", () => {
    const html = renderToStaticMarkup(<LifePage />);
    const legend = /<ul[^>]*aria-label="Show one kind of Monday"[\s\S]*?<\/ul>/.exec(html)![0];
    expect(legend.match(/<button type="button" aria-pressed="false"/g)).toHaveLength(3);
  });

  it("can be indexed in production only, under its own address and sharing text", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.resetModules();
    const live = (await import("./page")).metadata;
    expect(live.robots).toEqual({ index: true, follow: true });
    expect(live.title).toEqual({ absolute: "The Monday Experiment — The Modern Business Architect" });
    expect(live.description).toContain("How many more Mondays");
    expect(live.alternates?.canonical).toBe("/life");
    expect(live.openGraph).toMatchObject({ url: "/life", images: [{ url: "/og/monday-experiment.png", width: 1200, height: 630 }] });
    expect(live.twitter).toMatchObject({ card: "summary_large_image" });
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.resetModules();
    expect((await import("./page")).metadata.robots).toMatchObject({ index: false });
    expect(fs.existsSync(path.resolve(APP, "../public/og/monday-experiment.png"))).toBe(true);
  });

  it("is listed in the sitemap, llms.txt and Pick My Brain, and not in the main navigation", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await sitemap()).map((entry) => entry.url)).toContain("https://modernbusinessarchitect.com/life");
    expect(await (await llms()).text()).toContain("(https://modernbusinessarchitect.com/life)");
    const index = buildIndex(STATIC_DISCOVERY_RECORDS);
    expect(STATIC_DISCOVERY_RECORDS.filter((record) => record.href === "/life")).toHaveLength(1);
    for (const query of ["The Monday Experiment", "How many Mondays do I have left before retirement?", "I dread Monday mornings", "wishing it was Friday"]) {
      expect(search(query, index).hits[0]?.record.href).toBe("/life");
    }
    // It does not crowd out the pages that answer other questions.
    for (const query of ["Is my business idea viable?", "How do I start a consulting business after years in corporate?", "Am I too old to start a business?", "Can I start a business without risking my retirement?"]) {
      expect(search(query, index).hits[0]?.record.href).not.toBe("/life");
    }
    expect(JSON.stringify(NAV_CATEGORIES)).not.toContain("/life");
  });

  it("sends and stores nothing", () => {
    for (const file of OWN.flatMap(files).filter((f) => !/\.test\./.test(f) && /\.tsx?$/.test(f))) {
      expect(fs.readFileSync(file, "utf8")).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie|trackEvent|supabase/i);
    }
  });
});
