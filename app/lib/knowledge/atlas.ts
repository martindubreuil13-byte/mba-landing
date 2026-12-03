/**
 * The Knowledge Atlas: a presentation-layer map of provisional territories over the published Answers and Thinking pieces.
 *
 * This is not a taxonomy and nothing is stored: no address, record or search depends on it. Territories can be renamed, added, merged or
 * removed here, and a piece may sit in several. Two territories are connected on the plan only when they share a piece.
 * When something new is published, add it to at least one territory (a test fails until it is).
 */
import { ANSWERS, type AnswerEntry } from "./answers";
import { THINKING_ARTICLES, type ThinkingEntry } from "./thinking";

export type Territory = {
  id: string;
  /** The name, broken where the plan breaks it. */
  name: [string, string];
  summary: string;
  /** Where the territory sits on the desktop plan, in percent of its width and height. */
  at: { x: number; y: number };
  pieces: string[];
};

const a = (slug: string) => `/answers/${slug}`;
const t = (slug: string) => `/thinking/${slug}`;

export const TERRITORIES: Territory[] = [
  {
    id: "career-reinvention",
    name: ["Career", "Reinvention"],
    summary: "Turning what you have done into what comes next.",
    at: { x: 2, y: 8 },
    pieces: [
      a("how-to-start-a-consulting-business-after-corporate"), a("can-i-start-a-business-without-risking-my-financial-future"),
      a("full-time-or-flexible-job-starting-business"), a("am-i-too-old-to-start-a-business"),
      a("what-kind-of-business-can-i-start-with-the-skills-i-already-have"), a("how-do-i-turn-my-years-of-experience-into-a-business"),
      t("your-corporate-experience-may-be-working-against-you"), t("your-life-is-perfectly-designed-to-kill-your-business-before-it-starts"),
      t("the-being-economy"),
    ],
  },
  {
    id: "business-ideas",
    name: ["Business", "Ideas"],
    summary: "Where ideas come from, and which are worth pursuing.",
    at: { x: 36, y: 3 },
    pieces: [
      a("how-to-start-a-restaurant-consulting-business"), a("what-kind-of-business-can-i-start-with-the-skills-i-already-have"),
      a("how-do-i-turn-my-years-of-experience-into-a-business"), a("how-do-i-find-a-business-idea"), a("i-have-a-business-idea-but-no-money-what-should-i-do"),
      t("your-business-idea-is-worth-nothing"), t("the-business-architects-frame"),
    ],
  },
  {
    id: "idea-validation",
    name: ["Idea", "Validation"],
    summary: "Testing whether it holds up before you build.",
    at: { x: 67, y: 23 },
    pieces: [
      a("how-to-start-a-restaurant-consulting-business"), a("how-do-you-build-a-product-if-you-cannot-get-funding"), a("how-do-i-define-my-ideal-customer-profile"),
      a("i-built-an-app-how-do-i-turn-it-into-a-business"), a("i-have-a-business-idea-but-no-money-what-should-i-do"),
      a("how-do-i-know-if-my-business-idea-is-actually-viable"),
      t("your-business-idea-is-worth-nothing"), t("the-fastest-way-to-build-the-wrong-business"), t("the-business-architects-frame"),
      t("how-to-define-your-ideal-customer"),
    ],
  },
  {
    id: "business-architecture",
    name: ["Business", "Architecture"],
    summary: "How the parts of a business are designed to work together.",
    at: { x: 33, y: 39 },
    pieces: [
      a("how-should-i-use-ai-in-my-business"), a("how-do-i-define-my-ideal-customer-profile"), a("i-built-an-app-how-do-i-turn-it-into-a-business"),
      a("what-does-a-business-architect-do"), a("what-is-business-architecture"),
      t("an-app-is-not-a-business"), t("the-fastest-way-to-build-the-wrong-business"), t("the-business-architects-frame"),
      t("how-to-define-your-ideal-customer"), t("architecting-intelligence"), t("anticipatory-business-architecture"),
    ],
  },
  {
    id: "commercial-viability",
    name: ["Commercial", "Viability"],
    summary: "Customers, money, funding, and whether it pays.",
    at: { x: 66, y: 60 },
    pieces: [
      a("how-to-start-a-consulting-business-after-corporate"), a("can-i-start-a-business-without-risking-my-financial-future"),
      a("how-do-you-build-a-product-if-you-cannot-get-funding"), a("i-built-an-app-how-do-i-turn-it-into-a-business"),
      a("how-do-i-get-investors-for-my-business-idea"), a("i-have-a-business-idea-but-no-money-what-should-i-do"),
      a("how-do-i-know-if-my-business-idea-is-actually-viable"),
      t("an-app-is-not-a-business"), t("the-brutal-truth-about-startup-fundraising"),
    ],
  },
  {
    id: "ai-intelligence",
    name: ["AI &", "Intelligence"],
    summary: "What artificial intelligence changes about a business.",
    at: { x: 2, y: 62 },
    pieces: [
      a("how-should-i-use-ai-in-my-business"),
      t("business-ai-agent-readiness-security"), t("your-next-customer-might-not-be-human"), t("anticipatory-business-architecture"),
      t("architecting-intelligence"), t("your-next-customer-might-not-visit-your-website"), t("the-being-economy"),
    ],
  },
  {
    id: "modern-entrepreneurship",
    name: ["Modern", "Entrepreneurship"],
    summary: "Building a business around a real life.",
    at: { x: 34, y: 76 },
    pieces: [
      a("how-to-start-a-consulting-business-after-corporate"), a("can-i-start-a-business-without-risking-my-financial-future"),
      a("full-time-or-flexible-job-starting-business"), a("am-i-too-old-to-start-a-business"), a("the-10-signs-youre-serious-about-starting-a-business"),
      t("the-being-economy"), t("your-life-is-perfectly-designed-to-kill-your-business-before-it-starts"),
      t("your-corporate-experience-may-be-working-against-you"),
    ],
  },
];

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** The plan's reference for a territory: Roman while the list is short, plain numbers if it ever outgrows that. */
export const reference = (index: number) => ROMAN[index] ?? String(index + 1);

export type TerritoryContent = { questions: AnswerEntry[]; perspectives: ThinkingEntry[] };

/** Newest first, as the shared lists are. */
export function contentOf(territory: Territory): TerritoryContent {
  const here = new Set(territory.pieces);
  return { questions: ANSWERS.filter((entry) => here.has(entry.href)), perspectives: THINKING_ARTICLES.filter((entry) => here.has(entry.href)) };
}

const shared = (one: Territory, other: Territory) => one.pieces.filter((href) => other.pieces.includes(href)).length;

/** Every pair of territories that share at least one piece. */
export const CONNECTIONS = TERRITORIES.flatMap((from, index) =>
  TERRITORIES.slice(index + 1).map((to) => ({ from, to, shared: shared(from, to) })),
).filter((connection) => connection.shared > 0);

/** The territories a visitor can move on to, the most closely connected first. */
export function neighboursOf(territory: Territory): Territory[] {
  return CONNECTIONS.filter((c) => c.from.id === territory.id || c.to.id === territory.id)
    .sort((x, y) => y.shared - x.shared)
    .map((c) => (c.from.id === territory.id ? c.to : c.from));
}

export function countLabel({ questions, perspectives }: TerritoryContent): string {
  const part = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return [questions.length ? part(questions.length, "question") : "", perspectives.length ? part(perspectives.length, "perspective") : ""].filter(Boolean).join(" · ");
}
