import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Navigation from "./Navigation";
import WorkPathways from "../work/WorkPathways";
import { NAV_CATEGORIES, NAV_CTA, activeCategory } from "./navigation-structure";

/** The public navigation: structure, destinations, current-page marking. Opening and closing menus needs a real browser and is not covered here. */
const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

const APP = path.resolve(__dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(APP, file), "utf8");
const render = (pathname: string) => {
  route.pathname = pathname;
  return renderToStaticMarkup(<Navigation />);
};
const nav = (html: string, label: string) => new RegExp(`<nav[^>]*aria-label="${label}"[\\s\\S]*?</nav>`).exec(html)![0];
const links = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: /href="([^"]*)"/.exec(m[1])![1],
    text: m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").trim(),
    current: /aria-current="([^"]*)"/.exec(m[1])?.[1],
  }));
const allLinks = NAV_CATEGORIES.flatMap((category) => category.links);

beforeEach(() => {
  route.pathname = "/";
});

describe("structure", () => {
  it("is exactly the approved menu", () => {
    expect(NAV_CATEGORIES.map((c) => [c.label, c.links.map((l) => [l.label, l.href])])).toEqual([
      ["ARCHITECTURE", [["Business Architecture", "/answers/what-is-business-architecture"], ["My Approach", "/work#why-heading"], ["Work With Me", "/work"], ["Case Studies", "/cases"]]],
      ["KNOWLEDGE", [["Knowledge Hub", "/knowledge"]]],
      ["LIBRARY", [["Books & Publications", "/publications"], ["Free Resources & Tools", "/resources"]]],
      ["ABOUT", [["My Story", "/martin"]]],
    ]);
    expect(NAV_CTA).toEqual({ href: "/lets-talk", label: "LET'S TALK" });
  });

  it("still answers the old Pick My Brain address, now outside the menu", () => {
    expect(read("components/PickMyBrain.tsx")).toMatch(/id="pick-my-brain"[\s\S]{0,120}scroll-mt-/);
  });

  it("keeps the distinct Business Re-Architecture page out of the primary navigation, discoverable from the existing-business pathway without script", () => {
    expect(render("/")).not.toContain('href="/business-rearchitecture"');
    const opening = renderToStaticMarkup(<WorkPathways>{null}</WorkPathways>);
    expect(opening).toMatch(/I already run a business\.[\s\S]*?<\/a><a[^>]*href="\/business-rearchitecture"/);
    expect(opening.match(/href="\/business-rearchitecture"/g)).toHaveLength(1);
    expect(opening).toContain('Enterprise advisory');
    expect(read("components/PublicLegalFooter.tsx")).not.toContain('href="/business-rearchitecture"');
  });

  it.each([...allLinks, NAV_CTA].map((l) => l.href))("leads somewhere real: %s", (href) => {
    const [pathname, anchor] = href.split("#");
    expect(fs.existsSync(path.join(APP, pathname.slice(1), "page.tsx")), pathname).toBe(true);
    if (anchor === "why-heading") {
      expect(read("work/page.tsx")).toContain("<WorkEditorial />");
      expect(read("work/WorkEditorial.tsx")).toContain('id="why-heading"');
      expect(read("work/workEditorial.module.css")).toMatch(/\.section h2\s*\{[^}]*scroll-margin-top:84px/);
    }
    else expect(anchor).toBeUndefined();
  });
});

describe("desktop navigation", () => {
  it("has the logo as Home, four categories in order and the call to action; every destination is a link in the page", () => {
    const html = nav(render("/privacy"), "Primary navigation");
    expect(links(html).map((l) => l.href)).toEqual(["/", ...allLinks.map((l) => l.href), "/lets-talk"]);
    expect([...html.matchAll(/tracking-\[0\.14em\]">([^<]+)</g)].map((m) => m[1])).toEqual(["ARCHITECTURE", "KNOWLEDGE", "LIBRARY", "ABOUT"]);
    expect(links(html).some((l) => l.text === "HOME")).toBe(false);
  });

  it("gives a submenu button to categories with several destinations, and a direct link to a category with one", () => {
    const html = nav(render("/"), "Primary navigation");
    expect([...html.matchAll(/<button[^>]*aria-expanded="false" aria-controls="navigation-panel-([a-z]+)"/g)].map((m) => m[1])).toEqual(["architecture", "library"]);
    expect(links(html).find((l) => l.href === "/knowledge")!.text).toBe("KNOWLEDGE");
    expect(links(html).find((l) => l.href === "/martin")!.text).toBe("ABOUT");
    expect(html).not.toContain("navigation-panel-knowledge");
  });

  it.each([
    ["/work", "architecture"],
    ["/work/business-re-architecture", "architecture"],
    ["/cases/kill-it", "architecture"],
    ["/business-rearchitecture", undefined],
    ["/answers/what-is-business-architecture", "architecture"],
    ["/knowledge", "knowledge"],
    ["/answers", "knowledge"],
    ["/answers/how-do-i-find-a-business-idea", "knowledge"],
    ["/thinking", "knowledge"],
    ["/thinking/the-being-economy", "knowledge"],
    ["/publications/some-book", "library"],
    ["/resources/napkin-principle", "library"],
    ["/martin", "about"],
    ["/", undefined],
    ["/lets-talk", undefined],
    ["/privacy", undefined],
    ["/workshop", undefined],
  ])("%s belongs to %s", (pathname, id) => {
    expect(activeCategory(pathname)?.id).toBe(id);
  });

  it("marks the category and the exact page, never a section anchor", () => {
    const html = nav(render("/work"), "Primary navigation");
    expect(html).toMatch(/aria-controls="navigation-panel-architecture" aria-current="true"/);
    expect(html.match(/<button[^>]*aria-current/g)).toHaveLength(1);
    expect(links(html).filter((l) => l.current).map((l) => [l.href, l.current])).toEqual([["/work", "page"]]);
  });

  it.each([
    ["/knowledge", "page"],
    ["/answers", "true"],
    ["/answers/how-do-i-find-a-business-idea", "true"],
    ["/thinking", "true"],
    ["/thinking/the-being-economy", "true"],
  ])("marks the direct Knowledge link on %s", (pathname, current) => {
    expect(links(nav(render(pathname), "Primary navigation")).filter((l) => l.current).map((l) => [l.href, l.current])).toEqual([["/knowledge", current]]);
  });
});

describe("mobile and tablet bar", () => {
  it("shows the logo and the Let's Talk call to action", () => {
    const bar = nav(render("/thinking"), "Mobile navigation").replace(/<details[\s\S]*?<\/details>/, "");
    expect(links(bar).map((l) => l.href)).toEqual(["/", "/lets-talk"]);
  });

  it.each([
    ["/work", "ARCHITECTURE"],
    ["/thinking", "KNOWLEDGE"],
    ["/resources", "LIBRARY"],
    ["/martin", "ABOUT"],
    ["/business-rearchitecture", "RE-ARCHITECTURE"],
    ["/", null],
    ["/privacy", null],
    ["/lets-talk", null],
  ])("names the category on %s: %s", (pathname, label) => {
    expect(/<span data-section-name[^>]*>([^<]*)<\/span>/.exec(render(pathname))?.[1] ?? null).toBe(label);
  });
});

describe("server-rendered page, before or without JavaScript", () => {
  // Static rendering is exactly what a crawler, or a visitor whose scripts do not run, receives.
  it("contains every destination as an ordinary link, with nothing hidden inside <noscript>", () => {
    const html = render("/");
    for (const { href } of [...allLinks, NAV_CTA]) expect(html, href).toContain(`href="${href}"`);
    expect(html).not.toContain("<noscript");
  });

  it("offers every destination in a native disclosure on small screens, without a dead button", () => {
    const mobile = nav(render("/cases"), "Mobile navigation");
    const fallback = /<details[\s\S]*?<\/details>/.exec(mobile)![0];
    expect(links(fallback).map((l) => l.href)).toEqual(allLinks.map((l) => l.href));
    expect(links(fallback).filter((l) => l.current).map((l) => l.href)).toEqual(["/cases"]);
    expect(mobile).not.toContain("<button");
  });

  it("offers Knowledge there as a direct link under its own name, with no list beneath it", () => {
    const fallback = /<details[\s\S]*?<\/details>/.exec(render("/thinking"))![0];
    expect(links(fallback).filter((l) => l.href === "/knowledge")).toEqual([{ href: "/knowledge", text: "KNOWLEDGE", current: "true" }]);
    expect(fallback).not.toContain("Knowledge Hub");
    expect(fallback).not.toMatch(/<p[^>]*>KNOWLEDGE<\/p>/);
  });

  it("opens the desktop submenus with CSS on hover and keyboard focus", () => {
    const panels = [...render("/").matchAll(/<div id="navigation-panel-[a-z]+" data-nav-panel="true" class="([^"]*)"/g)];
    expect(panels).toHaveLength(2);
    for (const [, classes] of panels) {
      expect(classes).toContain("group-hover/item:visible");
      expect(classes).toContain("group-focus-within/item:visible");
    }
  });
});
