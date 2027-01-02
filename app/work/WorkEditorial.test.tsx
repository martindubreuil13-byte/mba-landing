import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import WorkEditorial from "./WorkEditorial";

describe("Work editorial illustration",()=>{
  it("keeps the example hypothetical, concrete, and complete before motion",()=>{
    const html=renderToStaticMarkup(<WorkEditorial/>);
    expect(html).toContain('id="why-heading"');
    expect(html).toContain("Say you tell me");
    expect(html).toContain("We need more customers.");
    expect(html).toContain("If I sent you ten more tomorrow");
    expect(html).toContain("You price the job for one round of revisions.");
    expect(html).toContain("The customer asks for three. You absorb the extra two.");
    expect(html).toContain("What did you earn once you counted those hours?");
    expect(html).toContain("a price for each extra round.");
    expect(html).not.toContain('data-armed="true"');
    expect(html).not.toContain('data-shown="true"');
    expect(html).toContain("Design and implementation are separate engagements.");
    expect(html).toContain('href="/answers/what-is-business-architecture"');
  });
});
