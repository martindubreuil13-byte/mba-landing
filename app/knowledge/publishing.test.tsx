import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AnswersPage from "@/app/answers/page";
import ThinkingPage from "@/app/thinking/page";
import { ANSWERS, type AnswerEntry } from "@/app/lib/knowledge/answers";
import { THINKING_ARTICLES, type ThinkingEntry } from "@/app/lib/knowledge/thinking";

/** Publishing: adding a piece to the top of its shared list is all it takes to lead its page and head its index. No layout is edited by hand. */
vi.mock("next/navigation", () => ({ usePathname: () => "/answers" }));
vi.mock("next/font/google", () => ({ DM_Sans: () => ({variable:"dm-sans"}), Inter: () => ({variable:"inter"}), Space_Grotesk: () => ({variable:"space-grotesk"}) }));
vi.mock("@/app/lib/knowledge/answers", async (original) => {
  const real = await original<typeof import("@/app/lib/knowledge/answers")>();
  const next: AnswerEntry = { href: "/answers/a-future-question", number: "999", title: "A question not yet asked", date: "January 1, 2030", featured: false };
  return { ...real, ANSWERS: [next, ...real.ANSWERS] };
});
vi.mock("@/app/lib/knowledge/thinking", async (original) => {
  const real = await original<typeof import("@/app/lib/knowledge/thinking")>();
  const next: ThinkingEntry = { href: "/thinking/a-future-essay", category: "Business Architecture", number: "999", title: "An essay not yet written", standfirst: "A standfirst from the future.", date: "January 1, 2030", featured: false };
  return { ...real, THINKING_ARTICLES: [next, ...real.THINKING_ARTICLES] };
});

describe("new content", () => {
  it.each([
    ["Questions & Answers", AnswersPage, ANSWERS, "question-index"],
    ["Thinking", ThinkingPage, THINKING_ARTICLES, "thinking-index"],
  ] as const)("takes the lead on %s and heads the index, with everything earlier still listed", (_name, Page, list, id) => {
    const html = renderToStaticMarkup(<Page />);
    const featured = /<article[\s\S]*?<\/article>/.exec(html)![0];
    expect(featured).toContain(`href="${list[0].href}"`);
    expect(featured).toContain(list[0].title);
    expect(featured).not.toContain(`href="${list[1].href}"`);
    const index = new RegExp(`<ol id="${id}"[\\s\\S]*?</ol>`).exec(html)![0];
    expect([...index.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(list.map((entry) => entry.href));
    const rows = index.split("<li").slice(1);
    const leadLabel = id === "question-index" ? "Latest ·" : "Leading here";
    expect(rows[0]).toContain(leadLabel);
    expect(rows.filter((row) => row.includes(leadLabel))).toHaveLength(1);
    if (id === "question-index") expect(rows[0]).not.toContain("Open overview:");
    expect(html).toContain(`Show all ${list.length}`);
  });
});
