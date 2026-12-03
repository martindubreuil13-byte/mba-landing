/** Every published Thinking piece, newest first: the one list behind /thinking and the Knowledge Hub. Add a new piece here. */
export type ThinkingEntry = {
  href: string;
  category: string;
  number: string;
  title: string;
  standfirst: string;
  date: string;
  featured: boolean;
};

export const THINKING_ARTICLES: ThinkingEntry[] = [
  {
    href: "/thinking/business-ai-agent-readiness-security",
    category: "Business Architecture",
    number: "014",
    title: "Is Your Business Ready for AI Agents? The Security Dilemma Nobody Expected",
    standfirst: "AI agents are changing how businesses are discovered and evaluated. But what happens when the systems designed to protect your business prevent those agents from accessing it?",
    date: "November 15, 2026",
    featured: true,
  },
  {
    href: "/thinking/your-next-customer-might-not-be-human",
    category: "Business Architecture",
    number: "013",
    title: "Your Next Customer Might Not Be Human",
    standfirst: "Why Business-to-Agent commerce could change retail, e-commerce, and the way we architect businesses.",
    date: "November 3, 2026",
    featured: false,
  },
  {
    href: "/thinking/anticipatory-business-architecture",
    category: "Business Architecture",
    number: "012",
    title: "Will Your Business Still Be Relevant Tomorrow?",
    standfirst: "Why the next evolution of Business Architecture must include anticipation, adaptability, and continuous intelligence, and what Anticipatory Business Architecture looks like in practice.",
    date: "October 26, 2026",
    featured: false,
  },
  {
    href: "/thinking/architecting-intelligence",
    category: "Business Architecture",
    number: "011",
    title: "Architecting Intelligence",
    standfirst: "The future of business isn't about replacing people with AI. It's about understanding what intelligence a business needs, where it creates value, and how to put it to work.",
    date: "October 14, 2026",
    featured: false,
  },
  {
    href: "/thinking/your-next-customer-might-not-visit-your-website",
    category: "Business Architecture",
    number: "010",
    title: "Your Next Customer Might Not Visit Your Website",
    standfirst: "AI agents may increasingly research and compare things on our behalf. What retail's move from stores to omnichannel suggests about the business behind the website, and why this is not a website problem.",
    date: "October 2, 2026",
    featured: false,
  },
  {
    href: "/thinking/how-to-define-your-ideal-customer",
    category: "Business Architecture",
    number: "009",
    title: "How to Define Your Ideal Customer",
    standfirst: "And no, giving them a name and an age isn't enough. Understand the human situation, the commercial reality and the journey first, then give your customer a name and a face. Includes a one-page Customer Architecture Map.",
    date: "September 24, 2026",
    featured: false,
  },
  {
    href: "/thinking/the-business-architects-frame",
    category: "Business Architecture",
    number: "008",
    title: "The Business Architect's FRAME™",
    standfirst: "An idea is not a business. FRAME is the five-question discipline — Find, Reality-Test, Architect, Make, Evolve — that decides whether one deserves to become the other, and keeps deciding after it does.",
    date: "September 19, 2026",
    featured: false,
  },
  {
    href: "/thinking/the-being-economy",
    category: "Business Architecture",
    number: "007",
    title: "The Being Economy",
    standfirst: "As AI makes knowledge cheaper and execution more abundant, human judgment, trust, reputation, relationships and accountability may become more economically valuable.",
    date: "September 5, 2026",
    featured: false,
  },
  {
    href: "/thinking/the-brutal-truth-about-startup-fundraising",
    category: "Business Architecture",
    number: "006",
    title: "The Brutal Truth About Startup Fundraising",
    standfirst: "Most early founders who think they have a fundraising problem don't. They have a business-readiness problem — and investors can usually see it before they can.",
    date: "August 26, 2026",
    featured: false,
  },
  {
    href: "/thinking/your-life-is-perfectly-designed-to-kill-your-business-before-it-starts",
    category: "Founder Architecture",
    number: "005",
    title: "Your Life Is Perfectly Designed to Kill Your Business Before It Starts",
    standfirst: "Most aspiring entrepreneurs don't have a motivation problem. They have a structural problem. Their current life leaves no room for the business they keep saying they want to build.",
    date: "August 26, 2026",
    featured: false,
  },
  {
    href: "/thinking/the-fastest-way-to-build-the-wrong-business",
    category: "Business Architecture",
    number: "004",
    title: "The Fastest Way to Build the Wrong Business",
    standfirst: "Most entrepreneurs don't build businesses in the wrong direction because they're lazy. They do it because they start building before they've worked out what needs to exist.",
    date: "August 26, 2026",
    featured: false,
  },
  {
    href: "/thinking/your-corporate-experience-may-be-working-against-you",
    category: "Founder Architecture",
    number: "003",
    title: "Your Corporate Experience May Be Working Against You",
    standfirst: "Leading an established business and creating one from nothing are different games. The experience that made you successful in one can quietly make you dangerous in the other.",
    date: "August 26, 2026",
    featured: false,
  },
  {
    href: "/thinking/an-app-is-not-a-business",
    category: "Business Architecture",
    number: "002",
    title: "An App Is Not a Business",
    standfirst: "Building something is not the same as building a business. The difference lies in customers, acquisition, economics, adaptability and the architecture around the product.",
    date: "August 25, 2026",
    featured: false,
  },
  {
    href: "/thinking/your-business-idea-is-worth-nothing",
    category: "Business Idea Architecture",
    number: "001",
    title: "Your Business Idea Is Worth Nothing",
    standfirst: "An idea doesn't become valuable because you had it. First, it has to survive reality.",
    date: "August 25, 2026",
    featured: false,
  },
];
