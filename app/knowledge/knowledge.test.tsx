import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Footer from "@/app/components/Footer";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import KnowledgePage, { metadata } from "./page";

/** The Knowledge Hub as served, before any script runs. Searching and sending need a real browser and are not covered here. */
const route = vi.hoisted(() => ({ pathname: "/knowledge" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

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
    for (const line of ["Before you build, consider this.", "Questions worth asking.", "Perspectives worth exploring.", "Knowledge worth building on.", "What are you trying to figure out?"]) {
      expect(words).toContain(line);
    }
  });

  it("presents the four experiences in order, each reachable from the entrance", () => {
    const html = main();
    const ids = ["questions", "thinking", "pick-my-brain", "ask"];
    const positions = ids.map((id) => html.search(new RegExp(`<section[^>]* id="${id}"`)));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    for (const id of ids) expect(html).toContain(`href="#${id}"`);
  });

  it("shows real, published pieces as ordinary links", () => {
    const html = main();
    const links = [...html.matchAll(/href="(\/[^"#]*)"/g)].map((match) => match[1]);
    for (const href of links) expect(fs.existsSync(path.join(APP, href.slice(1), "page.tsx")), href).toBe(true);
    expect(links).toContain(ANSWERS[0].href);
    expect(links).toContain(THINKING_ARTICLES.find((article) => article.featured)!.href);
    expect(links).toEqual(expect.arrayContaining(["/answers", "/thinking"]));
    expect(text(html)).not.toMatch(/most popular|trending|\bviews\b|\breaders\b/i);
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

  it("has one Pick My Brain: its own, not a second one from the footer", () => {
    const page = render();
    const footer = renderToStaticMarkup(<Footer />);
    expect(page.match(/id="pick-my-brain"/g)).toHaveLength(1);
    expect(footer).not.toContain('id="pick-my-brain"');
    route.pathname = "/answers";
    expect(renderToStaticMarkup(<Footer />)).toContain('id="pick-my-brain"');
  });

  it("never offers a button that cannot work yet, and keeps ids unique", () => {
    const html = main();
    expect(html).toMatch(/<button type="submit" disabled=""[^>]*>Search/);
    expect(html).toMatch(/<button type="submit" disabled=""[^>]*>Send it/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is a canonical, discoverable page", () => {
    expect(metadata.alternates?.canonical).toBe("/knowledge");
    for (const file of ["sitemap-data.ts", "llms.txt/route.ts"]) expect(fs.readFileSync(path.join(APP, file), "utf8")).toContain("/knowledge");
  });
});
