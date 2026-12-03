import { describe, expect, it } from "vitest";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { STATIC_DISCOVERY_RECORDS } from "./content";
import { buildIndex, search } from "./search";

const index = buildIndex(STATIC_DISCOVERY_RECORDS);

describe("published Thinking discovery", () => {
  it.each(THINKING_ARTICLES)("indexes $title exactly once and retrieves its title", ({ href, title }) => {
    const records = STATIC_DISCOVERY_RECORDS.filter((record) => record.href === href);
    expect(records).toHaveLength(1);
    expect(records[0].title).toBe(title);
    expect(search(title, index).hits.map((hit) => hit.record.href)).toContain(href);
  });

  it.each([
    ["Are security systems blocking AI agents?", "/thinking/business-ai-agent-readiness-security"],
    ["What is Business-to-Agent commerce?", "/thinking/your-next-customer-might-not-be-human"],
    ["How can a business anticipate change and stay relevant?", "/thinking/anticipatory-business-architecture"],
    ["What intelligence does my business need?", "/thinking/architecting-intelligence"],
    ["What is a machine-readable business?", "/thinking/your-next-customer-might-not-visit-your-website"],
  ])("retrieves the relevant essay for %s", (query, href) => {
    const outcome = search(query, index);
    expect(outcome.matched).toBe(true);
    expect(outcome.hits.slice(0, 3).map((hit) => hit.record.href)).toContain(href);
  });

  it("still declines an unrelated query", () => {
    expect(search("volcanic basalt mineral crystallization", index).matched).toBe(false);
  });
});
