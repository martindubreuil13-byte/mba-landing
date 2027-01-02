import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Footer from "@/app/components/Footer";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import AnswersPage from "@/app/answers/page";
import ThinkingPage from "@/app/thinking/page";
import KnowledgePage, { metadata } from "./page";

/** The Knowledge Hub as served, before any script runs. Searching and sending need a real browser and are not covered here. */
const route = vi.hoisted(() => ({ pathname: "/knowledge" }));
// Exercise the actual preferences link as it appears where GA is configured. No tracking occurs in this SSR test.
vi.mock("@/app/components/ConsentManager", () => ({ GA_AVAILABLE: true, OPEN_CONSENT_EVENT: "test-consent-preferences" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/font/google", () => ({ DM_Sans: () => ({variable:"dm-sans"}), Inter: () => ({variable:"inter"}), Space_Grotesk: () => ({variable:"space-grotesk"}) }));

const APP = path.resolve(__dirname, "..");
const render = () => {
  route.pathname = "/knowledge";
  return renderToStaticMarkup(<KnowledgePage />);
};
const main = () => /<main[\s\S]*<\/main>/.exec(render())![0];
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("Knowledge Hub", () => {
  it("opens with the approved words", () => {
    const words = text(main());
    for (const line of [
      "The Knowledge Hub", "Pick my brain.", "Start with a question.", "I may have answered it already.",
      "01 / Questions & Answers", "What people ask me.", "02 / Thinking", "How I see things.",
      "Search the Knowledge Hub", "What’s on your mind?", "Want to skip the search?", "Ask me privately",
    ]) {
      expect(words).toContain(line);
    }
  });

  it("is a gateway: two pages to read, one search, and no archive of its own", () => {
    const html = main();
    expect([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]).filter((href) => href !== "/privacy" && href !== "/lets-talk")).toEqual(["/answers", "/thinking", "#ask"]);
    expect(html.indexOf('role="search"')).toBeLessThan(html.indexOf('href="/answers"'));
    expect([...html.matchAll(/<section[^>]* id="([^"]+)"/g)].map((match) => match[1])).toEqual(["pick-my-brain"]);
    expect(html.match(/role="search"/g)).toHaveLength(1);
    for (const { title } of [...ANSWERS, ...THINKING_ARTICLES]) expect(text(html)).not.toContain(title);
  });

  it("keeps its drawing lines silent: decoration that is never read out or clicked", () => {
    const drawings = [...main().matchAll(/<svg [^>]*>/g)].map((match) => match[0]);
    expect(drawings.length).toBeGreaterThanOrEqual(4);
    for (const drawing of drawings) expect(drawing).toContain('aria-hidden="true"');
    for (const drawing of drawings.filter((tag) => tag.includes("kh-draw"))) expect(drawing).toContain("pointer-events-none");
  });

  it.each([
    ["Questions & Answers", AnswersPage, ANSWERS, "question-index", "Questions& Answers."],
    ["Thinking", ThinkingPage, THINKING_ARTICLES, "thinking-index", "Thinking."],
  ] as const)("gives %s its own page: the latest piece, then every piece, then a private way to answer back", (_name, Page, list, id, heading) => {
    const html = renderToStaticMarkup(<Page />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(text(/<h1[\s\S]*?<\/h1>/.exec(html)![0])).toBe(heading);
    expect(/<article[\s\S]*?<\/article>/.exec(html)![0]).toContain(`href="${list[0].href}"`);
    const index = new RegExp(`<ol id="${id}"[\\s\\S]*?</ol>`).exec(html)![0];
    expect([...index.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(list.map((entry) => entry.href));
    expect(html).toMatch(/<a href="#ask"/);
    expect(html.match(/<dialog /g)).toHaveLength(1);
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) expect(fs.existsSync(path.join(APP, href.slice(1), "page.tsx")), href).toBe(true);
  });

  it("keeps the private question in a closed dialog, not on the page", () => {
    const html = main();
    expect(html.match(/<dialog /g)).toHaveLength(1);
    expect(/<dialog[^>]*>/.exec(html)![0]).not.toMatch(/\sopen(=|\s|>)/);
    expect(html.replace(/<dialog[\s\S]*<\/dialog>/, "")).not.toMatch(/<textarea/);
  });

  it("tells a sender the approved thing: private, and nothing published without permission", () => {
    const note = "Your question is sent privately. I may contact you about answering it publicly, but nothing will be published without your permission.";
    for (const html of [render(), renderToStaticMarkup(<AnswersPage />), renderToStaticMarkup(<ThinkingPage />)]) {
      expect(text(/<dialog[\s\S]*<\/dialog>/.exec(html)![0])).toContain(note);
    }
    // The Hub search’s own question follow-up uses the same sentence.
    expect(fs.readFileSync(path.join(APP, "components/PickMyBrain.tsx"), "utf8")).toContain("intro={PRIVATE_NOTE}");
  });

  it.each([
    ["answers", ANSWERS],
    ["thinking", THINKING_ARTICLES],
  ] as const)("lists every published piece under /%s, with its sitemap entry and search record", (section, list) => {
    const published = fs.readdirSync(path.join(APP, section), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(APP, section, entry.name, "page.tsx")))
      .map((entry) => `/${section}/${entry.name}`);
    expect(list.map((entry) => entry.href).sort()).toEqual(published.sort());
    const sitemap = fs.readFileSync(path.join(APP, "sitemap-data.ts"), "utf8");
    for (const href of published) expect(sitemap, href).toContain(`"${href}"`);
    const unsearchable = published.filter((href) => !STATIC_DISCOVERY_RECORDS.some((record) => record.href === href));
    expect(unsearchable).toEqual([]);
  });

  it("relies on both shared lists being newest first", () => {
    for (const list of [ANSWERS, THINKING_ARTICLES]) {
      const numbers = list.map((entry) => Number(entry.number));
      expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
      expect(new Set(numbers).size).toBe(numbers.length);
    }
  });

  it("keeps every question at a permanent address that names no category", () => {
    for (const { href } of ANSWERS) expect(href).toMatch(/^\/answers\/[a-z0-9-]+$/);
  });

  it("renders the full Pick My Brain experience only on the Knowledge Hub", () => {
    const page = render();
    const footer = renderToStaticMarkup(<Footer />);
    expect(page.match(/id="pick-my-brain"/g)).toHaveLength(1);
    expect(footer).not.toContain('id="pick-my-brain"');
    expect(footer).not.toContain('id="pick-my-brain-query"');
  });

  it.each(["/", "/work", "/answers", "/thinking", "/answers/what-is-business-architecture",
    "/thinking/architecting-intelligence", "/cases", "/resources", "/publications", "/book/intro",
    "/lets-talk", "/martin", "/martin/read", "/privacy"])("keeps an explicit legacy anchor and legal-only footer, not a repeated invitation, on %s", (pathname) => {
    route.pathname = pathname;
    const footer = renderToStaticMarkup(<Footer />);
    expect(footer.match(/id="pick-my-brain"/g)).toHaveLength(1);
    expect(footer).toMatch(/<a[^>]*id="pick-my-brain"[^>]*href="\/knowledge#pick-my-brain"[^>]*>Knowledge Hub<\/a>/);
    expect(footer).not.toContain('<section id="pick-my-brain"');
    expect(footer).not.toContain("Something specific on your mind?");
    expect(footer).not.toContain("Search the Knowledge Hub");
    expect(footer).not.toContain("pick-my-brain-query");
    const legal = /<footer[\s\S]*?<\/footer>/.exec(footer)![0];
    expect(text(legal)).toContain("© 2027 Martin Dubreuil");
    expect(legal).toContain('href="/privacy"');
    expect(legal).toContain("Analytics preferences");
    expect(legal.match(/href="/g)).toHaveLength(1);
    expect(legal).not.toContain("LinkedIn");
    expect(legal).not.toContain("Substack");
    const css=fs.readFileSync(path.join(APP,"components/publicLegalFooter.module.css"),"utf8");
    expect(css).toMatch(/\.legacy\s*\{[^}]*clip-path:inset\(50%\)/);
    expect(css).toMatch(/\.legacy:target,\.legacy:focus\s*\{[^}]*clip-path:none/);
  });

  it.each(["/lets-talk", "/martin", "/martin/read"])("keeps %s focused while preserving a small legacy link and private question deep-link", (pathname) => {
    route.pathname = pathname;
    const footer = renderToStaticMarkup(<Footer />);
    expect(footer).not.toContain('<section id="pick-my-brain"');
    expect(footer).not.toContain('href="#ask"');
    expect(footer).toContain('<footer');
    expect(footer).toContain('href="/privacy"');
    expect(footer).toMatch(/<dialog[^>]* id="ask"/);
  });

  it("preserves private question links and one dialog owner per route", async () => {
    const own = (pathname: string) => { route.pathname = pathname; return renderToStaticMarkup(<Footer />); };
    for (const pathname of ["/answers", "/thinking"]) {
      const footer = own(pathname);
      expect(footer, pathname).not.toContain('href="#ask"');
      expect(footer).not.toContain('id="ask"');
    }
    for (const pathname of ["/answers/what-is-business-architecture", "/thinking/architecting-intelligence", "/resources", "/work"]) {
      const footer = own(pathname);
      expect(footer.match(/href="#ask"/g), pathname).toHaveLength(1);
      expect(footer.match(/<dialog[^>]* id="ask"/g)).toHaveLength(1);
      expect(footer).toContain("Ask me directly");
    }
    // The list of pages with their own dialog is exactly the pages that mount one.
    const { PAGES_WITH_OWN_ASK } = await import("@/app/components/Footer");
    const mounting: string[] = [];
    const walk = (dir: string) => {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        if (fs.statSync(full).isDirectory()) walk(full);
        else if (name === "page.tsx" && fs.readFileSync(full, "utf8").includes("<AskDialog")) mounting.push("/" + path.relative(APP, dir).split(path.sep).join("/"));
      }
    };
    walk(APP);
    expect(mounting.sort()).toEqual([...PAGES_WITH_OWN_ASK].sort());
  });

  it("never offers a button that cannot work yet, and keeps ids unique", () => {
    const html = main();
    expect(html).toMatch(/<button type="submit" disabled=""[^>]*>Send it/);
    expect(html).toMatch(/<button type="submit" aria-label="Search" disabled=""/);
    expect(renderToStaticMarkup(<AnswersPage />)).toMatch(/<button type="button" data-expander="true" disabled=""/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is a canonical, discoverable page", () => {
    expect(metadata.alternates?.canonical).toBe("/knowledge");
    for (const file of ["sitemap-data.ts", "llms.txt/route.ts"]) expect(fs.readFileSync(path.join(APP, file), "utf8")).toContain("/knowledge");
  });
});
