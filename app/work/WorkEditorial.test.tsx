import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import WorkEditorial from "./WorkEditorial";

describe("Work With Me book",()=>{
  it("keeps all seven exact approved short statements readable in the server markup, with the existing deep link and separate scope",()=>{
    const html=renderToStaticMarkup(<WorkEditorial/>);
    expect(html).toContain('id="why-heading"');
    expect([...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map(match=>match[1])).toEqual([
      "See the whole business.",
      "Design a business model that fits you.",
      "Test assumptions before you invest.",
      "Understand your customer’s journey.",
      "Connect every step, from sourcing to support.",
      "Find your route to market.",
      "Build the tools to make it happen.",
    ]);
    expect(html.match(/data-work-book-page="/g)).toHaveLength(8);
    expect(html).not.toContain("We need more customers.");
    expect(html).not.toContain("Before you buy another ad");
    expect(html).not.toContain("Your customer experiences one business.");
    expect(html).not.toContain('data-book-ready="true"');
    expect(html).not.toContain('aria-label="Book pages"');
    expect(html).toContain("Design and implementation are separate engagements.");
    expect(html).toContain('href="/answers/what-is-business-architecture"');
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)!.length).toBeGreaterThanOrEqual(8);
  });
});
