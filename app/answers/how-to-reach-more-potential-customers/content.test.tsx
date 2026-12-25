import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { describe, it, vi } from "vitest";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import AnswerPage from "./page";
import { ABOUT, CLOSING_INVITATION, CLOSING_QUESTION, CTA_HREF, DIRECT_ANSWER, DISTRIBUTION, FRAMEWORK, JOURNEY, HEADLINE, INTRO, META_DESCRIPTION, META_TITLE, PATH, RELATED, SECTIONS, STANDFIRST } from "./content";

vi.mock("next/navigation", () => ({ usePathname: () => PATH }));

const read = (file: string) => readFileSync(`${process.cwd()}/${file}`, "utf8");
const approved = read(`app${PATH}/approved-article.md`).trimEnd();
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const bodies: string[] = [INTRO, ...SECTIONS.flatMap((section) => [section.body, section.bodyAfter ?? ""]), ABOUT.body, FRAMEWORK.intro];
const links = bodies.flatMap((body) => [...body.matchAll(LINK)].map((match) => match[2]));

/** How each diagram reads as text: the same words the approved article carries, in the same order. */
const diagramText: Record<string, string> = {
  distribution: [...DISTRIBUTION.models.flatMap((model) => [model.intro, model.steps.map((step, i) => `${i + 1}. ${step}`).join("\n")]), `*${DISTRIBUTION.caption}*`].join("\n\n"),
  journey: [JOURNEY.steps.map((step) => `- ${step.channel}${step.function ? ` — ${step.function}` : ""}`).join("\n"), `*${JOURNEY.caption}*`].join("\n\n"),
};
const expandDiagrams = (text: string) => text.replace(/\[\[diagram:(\w+)\]\]/g, (_, name: string) => diagramText[name]);

const frameworkText = [
  `### ${FRAMEWORK.heading}`, FRAMEWORK.intro,
  ...FRAMEWORK.dimensions.flatMap((d) => [`**Dimension ${d.number} — ${d.name}**`, `*${d.question}*`, d.considerations.map((c) => `- ${c}`).join("\n")]),
  `${FRAMEWORK.outcomeLabel}: ${FRAMEWORK.outcome}`, `*${FRAMEWORK.caption}*`,
];

describe("answer: how do I reach more potential customers?", () => {
  it("publishes the approved article word for word: links only wrap existing words", () => {
    const rebuilt = [
      `# ${HEADLINE}`, `*${STANDFIRST}*`, INTRO,
      ...SECTIONS.flatMap((section) => [`## ${section.heading}`, expandDiagrams(section.body), ...(section.figure ? frameworkText : []), ...(section.bodyAfter ? [section.bodyAfter] : [])]),
      `## ${ABOUT.heading}`, ABOUT.body,
      "---", `*${CLOSING_QUESTION}*`, `*${CLOSING_INVITATION}*`,
    ].join("\n\n").replace(LINK, "$1").replace(/^> /gm, "");
    assert.equal(rebuilt, approved);
  });

  it("opens with the direct answer and gives every section a stable, unique address", () => {
    assert.ok(INTRO.startsWith(DIRECT_ANSWER));
    const ids = SECTIONS.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/);
    assert.equal(SECTIONS.filter((section) => section.figure).length, 1);
    assert.equal(META_TITLE, "How do I reach more potential customers?");
    assert.ok(META_DESCRIPTION.length <= 160);
  });

  it("links only to pages that are published in the sitemap or are published resources", () => {
    const sitemap = read("app/sitemap-data.ts");
    // Resources come from the database; this one was confirmed public, and in the production sitemap, on 2026-12-22.
    const resources = ["/resources/build-the-bridge-first"];
    const internal = [...links.filter((href) => href.startsWith("/")), ...RELATED.map((item) => item.href), CTA_HREF];
    assert.ok(internal.length >= 10);
    for (const href of internal) {
      if (href.startsWith("/resources/")) assert.ok(resources.includes(href), href);
      else {
        assert.ok(sitemap.includes(`"${href}"`), `${href} is not in the sitemap`);
        assert.ok(existsSync(`${process.cwd()}/app${href}/page.tsx`), `${href} has no page`);
      }
    }
    for (const href of links.filter((link) => !link.startsWith("/"))) assert.match(href, /^https:\/\//);
    assert.ok(RELATED.length >= 3 && RELATED.length <= 4);
    assert.equal(CTA_HREF, "/lets-talk");
  });

  it("is discoverable: index page, sitemap, llms.txt, site search and the reciprocal links", () => {
    const entry = ANSWERS.find((answer) => answer.href === PATH);
    assert.ok(entry);
    assert.equal(entry.featured, false);
    assert.equal(ANSWERS.filter((answer) => answer.featured).length, 1);
    assert.equal(entry.title, HEADLINE);
    assert.ok(read("app/sitemap-data.ts").includes(`"${PATH}"`));
    assert.ok(read("app/llms.txt/route.ts").includes(PATH));
    const record = STATIC_DISCOVERY_RECORDS.find((candidate) => candidate.href === PATH);
    assert.ok(record && record.title === HEADLINE);
    assert.ok(record.intents.includes("Why is my social media reach declining?"));
    assert.ok(record.intents.includes("How can I improve my customer acquisition strategy?"));
    for (const file of [
      "app/thinking/how-to-define-your-ideal-customer/page.tsx",
      "app/answers/how-do-i-define-my-ideal-customer-profile/page.tsx",
      "app/answers/how-to-start-a-restaurant-consulting-business/content.ts",
      "app/answers/can-i-start-a-business-without-risking-my-financial-future/content.ts",
      "app/thinking/the-being-economy/page.tsx",
    ]) assert.ok(read(file).includes(`"${PATH}"`) || read(file).includes(`(${PATH})`), file);
  });

  it("renders the whole article, the framework and the pull quotes as text in the server HTML", () => {
    const html = renderToStaticMarkup(<AnswerPage />);
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
    for (const section of SECTIONS) assert.ok(html.includes(`id="${section.id}"`) && text.includes(section.heading), section.id);
    assert.ok(text.includes("Attention is a finite resource."));
    assert.ok(text.includes("The objective is connectivity."));
    assert.equal(text.split("The objective is connectivity.").length, 2, "a pull quote is the paragraph itself, not a repeat");
    assert.equal((html.match(/<figure/g) ?? []).length, 3, "three diagrams, each a figure with a caption");
    assert.equal((html.match(/<figcaption/g) ?? []).length, 3);
    for (const model of DISTRIBUTION.models) for (const item of [model.intro, ...model.steps]) assert.ok(text.includes(item), item);
    for (const step of JOURNEY.steps) for (const item of [step.channel, step.function ?? ""]) assert.ok(text.includes(item), item);
    assert.ok(text.includes(JOURNEY.caption) && text.includes(DISTRIBUTION.caption));
    assert.doesNotMatch(html, /\[\[diagram/, "no diagram token leaks into the page");
    for (const d of FRAMEWORK.dimensions) for (const item of [`Dimension ${d.number}`, d.name, d.question, ...d.considerations]) assert.ok(text.includes(item), item);
    assert.ok(text.includes(`${FRAMEWORK.outcomeLabel} ${FRAMEWORK.outcome}`));
    assert.ok(text.includes(FRAMEWORK.caption));
    assert.ok(text.includes("A hypothetical example, not a client case."));
    const article = /<article[\s\S]*<\/article>/.exec(html)![0];
    assert.doesNotMatch(article, /<img/, "nothing in the article is an image");
    // The only graphics are fine lines and arrows, drawn in SVG and hidden from assistive technology: every word is HTML text.
    for (const svg of article.match(/<svg[^>]*>/g) ?? []) assert.match(svg, /aria-hidden="true"/);
    assert.doesNotMatch(article, /<svg[^>]*>(?:(?!<\/svg>)[\s\S])*<text/, "no text is drawn inside an SVG");
    assert.doesNotMatch(html, /noindex/i);
  });

  it("stays a server component, so the article is in the initial HTML and nothing starts hidden", () => {
    const page = read(`app${PATH}/page.tsx`);
    assert.doesNotMatch(page, /^\s*["']use client["']/m);
    assert.doesNotMatch(page, /framer-motion/);
  });
});
