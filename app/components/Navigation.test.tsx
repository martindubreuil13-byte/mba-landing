import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Navigation from "./Navigation";

/** The public navigation shell: destinations, current-page marking and section labels. Menu behaviour needs a real browser and is not covered here. */
const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

const DESTINATIONS: [string, string][] = [
  ["/", "HOME"],
  ["/work", "WORK"],
  ["/martin", "MARTIN"],
  ["/cases", "CASES"],
  ["/thinking", "THINKING"],
  ["/publications", "PUBLICATIONS"],
  ["/lets-talk", "LET&#x27;S TALK"],
];

const render = (pathname: string) => {
  route.pathname = pathname;
  return renderToStaticMarkup(<Navigation />);
};
const nav = (html: string, label: string) => new RegExp(`<nav[^>]*aria-label="${label}"[\\s\\S]*?</nav>`).exec(html)![0];
const links = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: /href="([^"]*)"/.exec(m[1])![1],
    text: m[2].replace(/<[^>]+>/g, "").trim(),
    current: m[1].includes('aria-current="page"'),
    inner: m[2],
  }));
const section = (html: string) => /<span data-section-name[^>]*>([^<]*)<\/span>/.exec(html)![1];

beforeEach(() => {
  route.pathname = "/";
});

describe("desktop navigation", () => {
  it("keeps the logo, every destination, their labels and their order", () => {
    const all = links(nav(render("/"), "Primary navigation"));
    expect(all.map((l) => [l.href, l.text])).toEqual([["/", "MBA"], ...DESTINATIONS]);
  });

  it("gives every destination except the call to action a decorative icon", () => {
    for (const link of links(nav(render("/"), "Primary navigation")).slice(1)) {
      if (link.href === "/lets-talk") expect(link.inner).not.toContain("<svg");
      else expect(link.inner, link.href).toMatch(/<svg[^>]*aria-hidden="true"/);
    }
  });

  it.each([
    ["/", "/"],
    ["/work/idea-validation", "/work"],
    ["/martin", "/martin"],
    ["/cases/kill-it", "/cases"],
    ["/thinking/the-being-economy", "/thinking"],
    ["/publications", "/publications"],
    ["/lets-talk", "/lets-talk"],
  ])("marks only the matching destination as current on %s", (pathname, href) => {
    expect(links(nav(render(pathname), "Primary navigation")).filter((l) => l.current).map((l) => l.href)).toEqual([href]);
  });

  it("marks nothing as current outside the listed destinations", () => {
    expect(links(nav(render("/answers"), "Primary navigation")).some((l) => l.current)).toBe(false);
  });
});

describe("mobile and tablet bar", () => {
  it("shows the logo and the Let's Talk call to action, with the menu closed", () => {
    const bar = nav(render("/thinking"), "Mobile navigation");
    expect(links(bar).map((l) => [l.href, l.text])).toEqual([["/", "MBA"], ["/lets-talk", "LET&#x27;S TALK"]]);
    expect(bar).toContain('aria-expanded="false"');
    expect(bar).not.toContain("aria-controls");
  });

  it.each([
    ["/", "HOME"],
    ["/work/idea-validation", "WORK"],
    ["/martin", "MARTIN"],
    ["/cases", "CASES"],
    ["/thinking", "THINKING"],
    ["/publications/some-book", "PUBLICATIONS"],
    ["/lets-talk", "LET&#x27;S TALK"],
    ["/answers", "ANSWERS"],
    ["/answers/how-do-i-find-a-business-idea", "ANSWERS"],
    ["/resources", "RESOURCES"],
    ["/resources/napkin-principle", "RESOURCES"],
    ["/business-rearchitecture", "RE-ARCHITECTURE"],
    ["/privacy", "HOME"],
  ])("names the current section on %s", (pathname, expected) => {
    expect(section(render(pathname))).toBe(expected);
  });
});
