import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import { CLOSING_INVITATION, CLOSING_QUESTION, CTA_HREF, DIRECT_ANSWER, HEADLINE, INTRO, META_TITLE, PATH, RELATED, SECTIONS, STANDFIRST } from "./content";

const read = (file: string) => readFileSync(`${process.cwd()}/${file}`, "utf8");
const approved = read(`app${PATH}/approved-article.md`).trimEnd();
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const bodies: string[] = [INTRO, ...SECTIONS.map((section) => section.body)];
const inlineLinks = bodies.flatMap((body) => [...body.matchAll(LINK)].map((match) => match[2]));

describe("answer: starting a consulting business after corporate", () => {
  it("publishes the approved article word for word: internal links only wrap existing words", () => {
    const rebuilt = [
      `# ${HEADLINE}`, `*${STANDFIRST}*`, INTRO,
      ...SECTIONS.flatMap((section) => [`## ${section.heading}`, section.body]),
      "---", `*${CLOSING_QUESTION}*`, `*${CLOSING_INVITATION}*`,
    ].join("\n\n").replace(LINK, "$1");
    assert.equal(rebuilt, approved);
  });

  it("opens with the direct answer and gives every section a stable, unique address", () => {
    assert.ok(INTRO.startsWith(DIRECT_ANSWER));
    const ids = SECTIONS.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/);
  });

  it("links only to pages that are published in the sitemap or are published resources", () => {
    const sitemap = read("app/sitemap-data.ts");
    // Resources come from the database, so they are listed here; each was confirmed in the production sitemap on 2026-12-03.
    const resources = ["/resources/architect-your-consulting-practice", "/resources/build-the-bridge-first"];
    for (const href of [...inlineLinks, ...RELATED.map((item) => item.href), CTA_HREF]) {
      if (href.startsWith("/resources/")) assert.ok(resources.includes(href), href);
      else {
        assert.ok(sitemap.includes(`"${href}"`), `${href} is not in the sitemap`);
        assert.ok(existsSync(`${process.cwd()}/app${href}/page.tsx`), `${href} has no page`);
      }
    }
    assert.ok(RELATED.length >= 3 && RELATED.length <= 4);
    assert.equal(CTA_HREF, "/lets-talk");
  });

  it("is discoverable: index page, sitemap, llms.txt, site search and the reciprocal links", () => {
    for (const file of ["app/lib/knowledge/answers.ts", "app/sitemap-data.ts"]) assert.ok(read(file).includes(`"${PATH}"`), file);
    assert.ok(read("app/llms.txt/route.ts").includes(PATH));
    assert.ok(STATIC_DISCOVERY_RECORDS.some((record) => record.href === PATH && record.title === HEADLINE));
    for (const file of [
      "app/answers/how-do-i-turn-my-years-of-experience-into-a-business/page.tsx",
      "app/answers/what-kind-of-business-can-i-start-with-the-skills-i-already-have/page.tsx",
      "app/answers/how-to-start-a-restaurant-consulting-business/page.tsx",
      "app/thinking/your-corporate-experience-may-be-working-against-you/page.tsx",
    ]) assert.ok(read(file).includes(`"${PATH}"`), file);
    assert.equal(META_TITLE, "How to Start a Consulting Business After Corporate Life");
  });

  it("stays a server component, so the article is in the initial HTML and nothing starts hidden", () => {
    const page = read(`app${PATH}/page.tsx`);
    assert.doesNotMatch(page, /^\s*["']use client["']/m);
    assert.doesNotMatch(page, /framer-motion/);
  });
});
