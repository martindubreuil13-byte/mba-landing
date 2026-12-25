import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { describe, it, vi } from "vitest";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import AnswerPage from "./page";
import { DIRECT_ANSWER, HEADLINE, INTRO, META_DESCRIPTION, META_TITLE, NEXT_STEP, PATH, PUBLISHED, SECTIONS, SIGNATURE, STANDFIRST } from "./content";

vi.mock("next/navigation", () => ({ usePathname: () => PATH }));

const read = (file: string) => readFileSync(`${process.cwd()}/${file}`, "utf8");
const approved = read(`app${PATH}/approved-article.md`).trimEnd();
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const bodies: string[] = [INTRO, ...SECTIONS.map((section) => section.body), NEXT_STEP.body];
const links = bodies.flatMap((body) => [...body.matchAll(LINK)].map((match) => match[2]));

describe("answer: how can I bring property buyers and sellers together?", () => {
  it("publishes the approved article word for word: links only wrap existing words", () => {
    // The standfirst and the next step are additions outside the approved text; everything else must match.
    const rebuilt = [`# ${HEADLINE}`, INTRO, ...SECTIONS.flatMap((section) => [`## ${section.heading}`, section.body]), SIGNATURE.join("\n")].join("\n\n").replace(LINK, "$1");
    assert.equal(rebuilt, approved);
  });

  it("keeps the person who asked, and the submitted question, out of the public repository", () => {
    // Held back until the person has confirmed permission. The approved text itself is anonymous.
    const everything = [approved, ...bodies, STANDFIRST, META_DESCRIPTION, read(`app${PATH}/page.tsx`), read(`app${PATH}/layout.tsx`)].join("\n");
    assert.doesNotMatch(everything, /^#*\s*The question\s*$|submitted by|asked by|\S+@\S+\.\S+/im);
  });

  it("opens with a short direct answer, kept separate from the approved narrative, and gives every section a stable address", () => {
    assert.equal(DIRECT_ANSWER, STANDFIRST);
    assert.ok(STANDFIRST.length <= 300 && !INTRO.includes(STANDFIRST));
    const ids = SECTIONS.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/);
    assert.equal(META_TITLE, HEADLINE);
    assert.ok(META_DESCRIPTION.length <= 160);
    assert.match(PUBLISHED, /^\d{4}-\d{2}-\d{2}$/);
  });

  it("links to the six chosen pages, only to published pages, with no link that is not in the link map", () => {
    const sitemap = read("app/sitemap-data.ts");
    // Resources come from tools.ts / the database; these two are published tools.
    const resources = ["/resources/napkin-principle", "/resources/business-idea-reality-check"];
    const internal = links.filter((href) => href.startsWith("/"));
    assert.deepEqual([...internal].sort(), [
      "/answers/how-do-i-define-my-ideal-customer-profile",
      "/answers/how-do-i-know-if-my-business-idea-is-actually-viable",
      "/answers/how-should-i-use-ai-in-my-business",
      "/answers/how-to-reach-more-potential-customers",
      "/answers/what-is-business-architecture",
      "/lets-talk",
      "/resources/business-idea-reality-check",
      "/resources/napkin-principle",
    ]);
    for (const href of internal) {
      if (href.startsWith("/resources/")) assert.ok(resources.includes(href), href);
      else {
        assert.ok(sitemap.includes(`"${href}"`), `${href} is not in the sitemap`);
        assert.ok(existsSync(`${process.cwd()}/app${href}/page.tsx`), `${href} has no page`);
      }
    }
    for (const href of links.filter((link) => !link.startsWith("/"))) assert.match(href, /^https:\/\//);
  });

  it("is discoverable: index page (featured), sitemap, llms.txt, site search and the reciprocal links", () => {
    assert.equal(ANSWERS[0].href, PATH);
    assert.equal(ANSWERS[0].featured, true);
    assert.equal(ANSWERS.filter((answer) => answer.featured).length, 1);
    assert.equal(ANSWERS[0].title, HEADLINE);
    assert.ok(read("app/sitemap-data.ts").includes(`"${PATH}"`));
    assert.ok(read("app/llms.txt/route.ts").includes(PATH));
    const record = STATIC_DISCOVERY_RECORDS.find((candidate) => candidate.href === PATH);
    assert.ok(record && record.title === HEADLINE);
    assert.ok(record.intents.includes("How can I bring property buyers and sellers together?"));
    for (const file of ["app/answers/how-do-i-find-a-business-idea/page.tsx", "app/answers/how-should-i-use-ai-in-my-business/content.ts"]) {
      assert.ok(read(file).includes(PATH), file);
    }
  });

  it("renders the whole article as text in the server HTML, with one h1 and the next step after the signature", () => {
    const html = renderToStaticMarkup(<AnswerPage />);
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
    assert.ok(text.includes(STANDFIRST));
    for (const section of SECTIONS) assert.ok(html.includes(`id="${section.id}"`) && text.includes(section.heading), section.id);
    assert.ok(text.indexOf("The Modern Business Architect™") < text.indexOf(NEXT_STEP.heading));
    assert.doesNotMatch(html, /noindex/i);
    assert.doesNotMatch(html, /\*\*|\]\(/, "no markdown syntax leaks into the page");
  });

  it("stays a server component, so the article is in the initial HTML and nothing starts hidden", () => {
    const page = read(`app${PATH}/page.tsx`);
    assert.doesNotMatch(page, /^\s*["']use client["']/m);
    assert.doesNotMatch(page, /framer-motion/);
  });
});
