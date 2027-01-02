/** Existing anonymized case summaries; short display labels are from the approved 2027 design. */
export const CASES = [
    {
      number: "01",
      outcome: "KILL IT",
      slug: "kill-it",
      situation: "A business model that had already worked in another market.",
      tension: "The assumption was that it could be introduced here.",
      discovery: "Market structure and economics changed the answer.",
      keyline: "The opportunity did not survive scrutiny.",
    },
    {
      number: "02",
      outcome: "FIND IT",
      slug: "find-it",
      situation: "A large Asian retailer examining international expansion opportunities across Southeast Asia.",
      tension: "Several markets were obvious candidates. One had received considerably less attention.",
      discovery: "An initially overlooked market became a credible expansion opportunity supported by evidence.",
      keyline: "Sometimes the opportunity is sitting somewhere everyone else walked past.",
    },
    {
      number: "03",
      outcome: "VALIDATE IT",
      slug: "validate-it",
      situation: "An entrepreneur with a product idea wanted to create an import business from Vietnam to Canada.",
      tension: "The obvious reaction was to teach him how to import. We asked a different question first: should he?",
      discovery: "The idea survived validation. The economics supported a business. The architecture was developed.",
      keyline: "First determine whether there is a business. Then earn the right to build it.",
    },
    {
      number: "04",
      outcome: "EVOLVE IT",
      slug: "evolve-it",
      situation: "An entrepreneur carried an unusually ambitious vision for several years but couldn't translate it into something testable.",
      tension: "The first route failed. The lesson was not that the vision was wrong, but that the first move was.",
      discovery: "The ambition survived. The architecture changed. A narrower first business emerged that could move toward the larger vision.",
      keyline: "You don't need to shrink the ambition. You need to shrink the first move.",
    },
    {
      number: "05",
      outcome: "CREATE IT",
      slug: "create-it",
      situation: "An investor was considering land acquisition and wanted to become an entrepreneur. There was no business idea, just an asset and ambition.",
      tension: "Research and market work supported the concept. Architecture exposed a critical location-specific constraint that threatened the project viability.",
      discovery: "The property was rejected. But the business concept was not. The investigation had separated the opportunity from the original asset.",
      keyline: "We killed the property. Not the business. Sometimes the thing you start with isn't the business. It's simply how you discover it.",
    },
  ];

export const SHORT:Record<string,string>={
  "kill-it":"A proven model in a different market.",
  "find-it":"A market the retailer nearly missed.",
  "validate-it":"Should he import from Vietnam?",
  "evolve-it":"An idea too big to test in one go.",
  "create-it":"A plot of land. No business idea.",
};

export type CaseSlug="kill-it"|"find-it"|"validate-it"|"evolve-it"|"create-it";
