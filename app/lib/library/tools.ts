/**
 * The Library's interactive tools: the one place that says which tools exist and how they are found.
 *
 * Each entry feeds the Library page (order and count), Pick My Brain, the XML sitemap and llms.txt. A new tool is
 * listed here once. Its page, and its own card if it has one (see app/resources/page.tsx), stay hand-made:
 * this file holds discovery metadata only, never a tool's look or behaviour.
 *
 * Published resources and books are not listed here. They come from the database and are discovered
 * automatically (see ./catalogue.ts).
 */

export type LibraryTool = {
  /** Stable key. The Library page uses it to pick the tool's own card. */
  id: string;
  /** Canonical path of the tool's page. */
  path: string;
  title: string;
  /** One plain, factual sentence: shown in Pick My Brain results and llms.txt. */
  description: string;
  /** Questions the tool answers, as a visitor would ask them. Pick My Brain weights these most. */
  intents: string[];
  /** Short keywords and phrases the tool is about. */
  topics: string[];
  /** schema.org applicationCategory for the tool's structured data. Leave out when none is clearly right. */
  applicationCategory?: string;
};

/** In Library order. */
export const LIBRARY_TOOLS: readonly LibraryTool[] = [
  {
    id: "reality-check",
    path: "/resources/business-idea-reality-check",
    title: "The Business Idea Reality Check",
    description: "13 questions, 4–6 minutes: how much evidence exists that there may be a viable business inside your idea.",
    intents: ["Is my business idea viable?", "Assess my business idea", "Test my business idea"],
    topics: ["assessment", "quiz", "score", "viability", "evidence", "reality check"],
    applicationCategory: "BusinessApplication",
  },
  {
    id: "napkin-principle",
    path: "/resources/napkin-principle",
    title: "The Napkin Principle",
    description: "Calculate how many profitable transactions your business needs, and whether that number appears possible in the real world.",
    intents: [
      "How many sales does my business need to survive?",
      "How can I calculate the break-even point of my business idea?",
      "How do I know if my business idea makes financial sense?",
    ],
    topics: ["calculator", "break even", "survival number", "profitable transactions", "unit economics", "viability"],
    applicationCategory: "BusinessApplication",
  },
  {
    id: "monday-experiment",
    path: "/life",
    title: "The Monday Experiment",
    description: "How many more Mondays will you spend wishing it was Friday? A free interactive experiment about time, work and the life you still have the opportunity to create.",
    intents: ["How many Mondays do I have left before retirement?", "I dread Monday mornings", "Why do I keep wishing it was Friday?"],
    topics: ["Mondays", "Monday experiment", "interactive tool", "working life", "time"],
  },
];
