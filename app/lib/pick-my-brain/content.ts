/**
 * Pick My Brain discovery index: one record per public, published page that
 * search should be able to surface. Published Free Resources and Books are not
 * listed here: they come live from the database (see ./index.ts), so a title is
 * searchable within minutes of being published in Admin. The interactive tools
 * come from the Library tool registry (app/lib/library/tools.ts).
 *
 * When a new ANSWER, THINKING piece or case is published, add it here (the
 * same moment it's added to the sitemap and its index page). Only published
 * pages belong here: this is the site's actual knowledge, not the plan.
 *
 * - `description` is shown in results, so keep it to one plain sentence.
 * - `intents` are the questions the page genuinely answers, phrased the way a
 *   visitor would ask them. They carry the most ranking weight.
 * - `topics` are short keywords and phrases the page is about.
 */

import { toolDiscoveryRecords } from "@/app/lib/library/discovery";

export type DiscoveryType =
  | "Answer"
  | "Thinking"
  | "Methodology"
  | "Case"
  | "Free Resource"
  | "Book"
  | "Work With Me"
  | "About";

export type DiscoveryRecord = {
  href: string;
  type: DiscoveryType;
  title: string;
  description: string;
  intents: string[];
  topics: string[];
  /** Lower-weight supporting text (e.g. a resource's long description). */
  body?: string;
};

export const STATIC_DISCOVERY_RECORDS: DiscoveryRecord[] = [
  // ANSWERS
  {
    href: "/answers/how-to-bring-property-buyers-and-sellers-together",
    type: "Answer",
    title: "How can I bring property buyers and sellers together?",
    description: "Before building a platform to connect property buyers and sellers, find the problem that keeps them apart, who would pay to solve it, and how to test a small real version of the service.",
    intents: [
      "How can I bring property buyers and sellers together?",
      "How do I build a platform that connects buyers and sellers?",
      "How do I start a real estate marketplace?",
      "How do I start a property matching business?",
      "How do I validate a marketplace idea?",
      "How do I connect buyers and sellers in real estate?",
      "How do I test a platform idea before building it?",
      "Is a property platform a viable business?",
    ],
    topics: ["real estate", "property", "marketplace", "two-sided platform", "business idea validation", "problem validation", "business model", "Business Architecture", "Architecting Intelligence"],
  },
  {
    href: "/answers/how-to-reach-more-potential-customers",
    type: "Answer",
    title: "How do I reach more potential customers?",
    description: "Why reaching more potential customers takes more than posting more content: attention, interest and the permission-based relationships that make reach resilient.",
    intents: [
      "How do I reach more potential customers?",
      "How do I reach more people?",
      "How do I increase my social media reach?",
      "Why is my social media reach declining?",
      "Why are fewer people seeing my posts?",
      "How can I get more visibility for my business?",
      "How can I attract customers without spending more on advertising?",
      "How can I reach customers without relying on social media?",
      "How can I reach customers without relying entirely on social media?",
      "How can I reduce my dependence on social media algorithms?",
      "How do I build an audience before launching my business?",
      "How can I improve my customer acquisition strategy?",
    ],
    topics: ["customer acquisition", "reach", "audience development", "social media algorithms", "platform dependency", "economy of attention", "economy of interest", "go-to-market", "permission-based relationships", "commercial resilience", "Business Architecture"],
  },
  {
    href: "/answers/how-to-start-a-consulting-business-after-corporate",
    type: "Answer",
    title: "How do I start a consulting business after years in corporate?",
    description: "How to choose what to consult on when you have experience in many things, design a first offer and build a consulting business that fits the life you want.",
    intents: [
      "How do I start a consulting business after years in corporate?",
      "How do I decide what to consult on when I have experience in so many things?",
      "How do I become an independent consultant after a corporate career?",
      "How do I choose a consulting niche?",
      "How do I design my first consulting offer?",
      "I have too many skills to pick one consulting specialization",
    ],
    topics: ["consulting", "corporate career transition", "positioning", "specialization", "offer design", "advisory", "second act"],
  },
  {
    href: "/answers/can-i-start-a-business-without-risking-my-financial-future",
    type: "Answer",
    title: "Can I Start a Business Without Risking My Financial Future?",
    description: "How to explore entrepreneurship, test a business idea and build progressively without gambling your savings, retirement or employment income.",
    intents: [
      "Can I start a business without risking my financial future?",
      "Can I start a business without quitting my job?",
      "How can I start a business without risking my savings?",
      "How much money should I risk starting a business?",
      "Should I use my retirement savings to start a business?",
      "How do I test a business idea before investing money?",
      "How can I reduce the financial risk of entrepreneurship?",
      "Is it safer to start a business while employed?",
      "When should I quit my job to become an entrepreneur?",
    ],
    topics: ["financial risk", "starting a business while employed", "retirement savings", "testing a business idea", "Pre-Architecture", "AI", "Business Architecture"],
  },
  {
    href: "/answers/how-to-start-a-restaurant-consulting-business",
    type: "Answer",
    title: "I Want to Start a Restaurant Consulting Business. Where Do I Begin?",
    description: "How to start a restaurant consulting business: choose your customers, validate demand, design your offers and find paying clients.",
    intents: [
      "How do I start a restaurant consulting business?",
      "How do I become a restaurant consultant?",
      "How do I start a consulting practice?",
      "How do I find restaurant consulting clients?",
      "How do I price restaurant consulting services?",
      "How do I build a profitable consulting business?",
      "How do I validate a consulting business idea?",
    ],
    topics: ["restaurant consulting", "consulting business", "consulting offers", "go-to-market", "customer journey", "FRAME", "Business Architecture"],
  },
  {
    href: "/answers/full-time-or-flexible-job-starting-business",
    type: "Answer",
    title: "Should I Take a Full-Time Job or a Flexible Job While Starting My Own Business?",
    description: "Whether to keep a stable full-time job or take a flexible, lower-paying one while building a business, and how to decide.",
    intents: [
      "Should I work full-time or part-time while starting a business?",
      "Should I take a lower-paying job to make time for my business?",
      "Should I sacrifice income to start a business?",
      "Can I start a business while working full-time?",
      "Is it better to quit my job before starting a business?",
      "How can I transition from corporate employment to entrepreneurship?",
      "When should I leave my job to focus on my startup?",
    ],
    topics: ["full-time job", "flexible job", "starting a business while employed", "financial stability", "corporate to entrepreneur", "FRAME", "Business Architecture"],
  },
  {
    href: "/answers/am-i-too-old-to-start-a-business",
    type: "Answer",
    title: "Am I Too Old to Start a Business?",
    description: "Why age is not the business model, and how to architect a business around your experience and the life you want now.",
    intents: [
      "Am I too old to start a business?",
      "Can I start a business at 50?",
      "Can I start a business at 60?",
      "Is it too late to start a business?",
      "Can I start a business later in life?",
      "How do I start a business after a long corporate career?",
    ],
    topics: ["age", "starting a business later in life", "experience", "second career", "independence", "risk", "Business Architecture"],
  },
  {
    href: "/answers/what-kind-of-business-can-i-start-with-the-skills-i-already-have",
    type: "Answer",
    title: "What Kind of Business Can I Start With the Skills I Already Have?",
    description: "How to turn existing skills into a focused business by starting with a specific customer, problem and result rather than a business model.",
    intents: [
      "What kind of business can I start with the skills I already have?",
      "What business can I start with my skills?",
      "How do I turn my skills into a business?",
      "What business should I start with my experience?",
      "Should I become a consultant or create a course?",
      "How do I choose a business model for my expertise?",
    ],
    topics: ["skills", "existing skills", "business models", "service business", "productized service", "consulting", "training", "offer design", "Business Architecture"],
  },
  {
    href: "/answers/how-do-i-turn-my-years-of-experience-into-a-business",
    type: "Answer",
    title: "How Do I Turn My Years of Experience Into a Business?",
    description: "How to turn professional experience into a business by choosing a valuable problem, a defined customer and an offer people will pay for.",
    intents: [
      "How do I turn my years of experience into a business?",
      "How do I turn my expertise into a business?",
      "How do I start a business from my professional experience?",
      "How do I leave corporate and start my own business?",
      "How do I turn my skills into a business?",
      "Do I have to become a consultant?",
      "How do I know whether people will pay for my expertise?",
    ],
    topics: ["experience", "expertise", "professional experience", "corporate to entrepreneur", "consulting", "productized service", "offer design", "Business Architecture"],
  },
  {
    href: "/answers/how-should-i-use-ai-in-my-business",
    type: "Answer",
    title: "How Should I Use AI in My Business?",
    description: "Start with value, process and intelligence rather than tools: a Business Architecture approach to human and artificial intelligence.",
    intents: [
      "How should I use AI in my business?",
      "Should I use AI in my business?",
      "Where should I use AI in my business?",
      "What should I automate with AI?",
      "Are AI agents the future of business?",
      "What is an AI-first business?",
      "Can AI create a competitive advantage?",
      "What does Architecting Intelligence mean?",
    ],
    topics: ["AI", "artificial intelligence", "AI for business", "AI automation", "AI agents", "Architecting Intelligence", "human intelligence", "intelligence-first", "Business Architecture", "automation"],
  },
  {
    href: "/answers/how-do-you-build-a-product-if-you-cannot-get-funding",
    type: "Answer",
    title: "How Do You Build a Product If You Cannot Get Funding?",
    description: "Validate the problem, build the smallest proof of concept, and explore funding routes beyond investors.",
    intents: [
      "How do I build a product without funding?",
      "I can't get funding for my startup. What should I do?",
      "What are the alternatives to startup funding?",
      "How do I build an MVP with no money?",
      "How do I create a proof of concept for investors?",
      "How do I get business funding?",
      "Why won't investors fund my idea?",
    ],
    topics: ["funding", "no funding", "startup funding alternatives", "MVP", "minimum viable product", "proof of concept", "prototype", "pre-orders", "investors", "bootstrapping", "validation"],
  },
  {
    href: "/answers/how-do-i-find-a-business-idea",
    type: "Answer",
    title: "How Do I Find a Business Idea?",
    description: "A practical way to find business ideas by observing real problems, desires, changes and opportunities.",
    intents: [
      "How do I find a business idea?",
      "I want to start a business but don't have an idea",
      "What business should I start?",
      "How do I come up with a business idea?",
      "How do I find a business opportunity?",
      "How do entrepreneurs find business ideas?",
      "Should I start a business based on my existing skills?",
      "How do I turn a problem into a business idea?",
    ],
    topics: ["business idea", "business ideas", "no idea", "no business idea", "idea generation", "opportunity", "observation", "skills", "aspiring entrepreneur", "what to start"],
  },
  {
    href: "/answers/how-do-i-define-my-ideal-customer-profile",
    type: "Answer",
    title: "How Do I Define My Ideal Customer Profile?",
    description: "An ideal customer profile that explains why someone would buy: the problem, the trigger, ability to pay and reachability.",
    intents: [
      "How do I define my ideal customer profile?",
      "Who is my target customer?",
      "What is the difference between an ICP, a persona and a target market?",
      "How do I create a customer avatar?",
    ],
    topics: ["ideal customer profile", "ICP", "target customer", "persona", "avatar", "target market", "customer"],
  },
  {
    href: "/answers/the-10-signs-youre-serious-about-starting-a-business",
    type: "Answer",
    title: "The 10 Signs You're Serious About Starting a Business",
    description: "The mindset and behaviours that separate a serious founder from someone who just likes the idea of starting a business.",
    intents: [
      "Am I ready to start a business?",
      "How do I know if I'm serious about starting a business?",
      "Do I have what it takes to be an entrepreneur?",
    ],
    topics: ["ready", "readiness", "mindset", "serious founder", "entrepreneur", "starting a business"],
  },
  {
    href: "/answers/i-built-an-app-how-do-i-turn-it-into-a-business",
    type: "Answer",
    title: "I Built an App. How Do I Turn It Into a Business?",
    description: "How to find customers, validate the offer, understand the economics and architect the business around a product you've already built.",
    intents: [
      "I built an app, now what?",
      "How do I turn my app into a business?",
      "Nobody is buying my app",
      "How do I get customers for my app?",
      "I built a product but have no customers",
    ],
    topics: ["app", "software", "SaaS", "product", "no customers", "monetize", "acquisition", "offer"],
  },
  {
    href: "/answers/how-do-i-get-investors-for-my-business-idea",
    type: "Answer",
    title: "How Do I Get Investors for My Business Idea?",
    description: "What makes a business investable, what investors look for, and why evidence matters more than the idea.",
    intents: [
      "How do I get investors for my business idea?",
      "Do I need investors?",
      "Can I get investment with only an idea?",
      "Where do I find investors?",
      "What do investors look for?",
    ],
    topics: ["investors", "investment", "funding", "fundraising", "raise money", "traction", "equity", "pitch deck", "angel investors", "venture capital"],
  },
  {
    href: "/answers/i-have-a-business-idea-but-no-money-what-should-i-do",
    type: "Answer",
    title: "I Have a Business Idea but No Money. What Should I Do?",
    description: "How to start with limited resources: test assumptions, break the business into smaller pieces, and find funding beyond investors.",
    intents: [
      "I have a business idea but no money",
      "Can I start a business with no money?",
      "How do I fund my business idea?",
      "How much money do I need to start a business?",
      "How do I start a business on a small budget?",
    ],
    topics: ["no money", "funding", "bootstrapping", "capital", "budget", "customer money", "equity", "cash"],
  },
  {
    href: "/answers/how-do-i-know-if-my-business-idea-is-actually-viable",
    type: "Answer",
    title: "How Do I Know If My Business Idea Is Actually Viable?",
    description: "Test a business idea with evidence: customer demand, willingness to pay, reachability and basic economics.",
    intents: [
      "How do I know if my business idea is viable?",
      "Is my business idea any good?",
      "How do I validate a business idea?",
      "How do I test my business idea?",
      "When should I kill my business idea?",
      "Will people pay for my idea?",
    ],
    topics: ["viability", "viable", "validation", "validate", "test", "willingness to pay", "demand", "economics", "evidence", "kill the idea"],
  },
  {
    href: "/answers/what-does-a-business-architect-do",
    type: "Answer",
    title: "What Does a Business Architect Do?",
    description: "How a Business Architect works from entrepreneur and idea through architecture and execution.",
    intents: [
      "What does a business architect do?",
      "What is the difference between a business architect, a consultant and a coach?",
      "What does a business architect produce?",
    ],
    topics: ["business architect", "role", "consultant", "coach", "founder architecture", "execution"],
  },
  {
    href: "/answers/what-is-business-architecture",
    type: "Answer",
    title: "What Is Business Architecture?",
    description: "How a business connects customer, offer, pricing, economics and execution into one coherent system.",
    intents: [
      "What is business architecture?",
      "What is the difference between business architecture and a business plan?",
      "What is entrepreneurial business architecture?",
    ],
    topics: ["business architecture", "business plan", "business model", "business system", "definition"],
  },

  // THINKING
  {
    href: "/thinking/customer-architecture-intelligent-simplicity",
    type: "Thinking",
    title: "Customer Architecture: When Complexity Is Cheap, Simplicity Becomes the Competitive Advantage",
    description: "A first-hand NEST example of designing value around customer reality, reducing friction, simplifying adoption and testing willingness to pay.",
    intents: [
      "What is Customer Architecture?",
      "How do I make AI software simple for small businesses?",
      "Why is my product difficult for customers to adopt?",
      "How do I design a product customers will use and pay for?",
    ],
    topics: ["customer architecture", "simplicity", "AI", "product adoption", "friction", "value delivery", "willingness to pay", "business architecture"],
  },
  {
    href: "/thinking/business-ai-agent-readiness-security",
    type: "Thinking",
    title: "Is Your Business Ready for AI Agents? The Security Dilemma Nobody Expected",
    description: "How security systems can block the AI agents researching your business, and what agent readiness means for Business Architecture.",
    intents: [
      "Is my business ready for AI agents?",
      "Are security systems blocking AI agents from accessing my business?",
      "How do I balance AI agent access with business security?",
    ],
    topics: ["AI agents", "agent readiness", "security", "access", "discovery", "business architecture"],
  },
  {
    href: "/thinking/your-next-customer-might-not-be-human",
    type: "Thinking",
    title: "Your Next Customer Might Not Be Human",
    description: "Why Business-to-Agent commerce could change retail, e-commerce and the way we architect businesses.",
    intents: [
      "What is Business-to-Agent commerce?",
      "What happens when AI agents become customers?",
      "How could AI agent customers change retail and e-commerce?",
    ],
    topics: ["Business-to-Agent", "B2A", "AI customers", "agent commerce", "retail", "e-commerce"],
  },
  {
    href: "/thinking/anticipatory-business-architecture",
    type: "Thinking",
    title: "Will Your Business Still Be Relevant Tomorrow?",
    description: "How Anticipatory Business Architecture connects anticipation, adaptability and continuous intelligence to a business's future relevance.",
    intents: [
      "What is Anticipatory Business Architecture?",
      "Will my business still be relevant tomorrow?",
      "How do I build anticipation and adaptability into my business?",
      "How can a business anticipate change and stay relevant?",
    ],
    topics: ["anticipatory business architecture", "anticipation", "adaptability", "continuous intelligence", "future relevance"],
  },
  {
    href: "/thinking/architecting-intelligence",
    type: "Thinking",
    title: "Architecting Intelligence",
    description: "How to identify the intelligence a business needs, where it creates value and how to put it to work beyond replacing people with AI.",
    intents: [
      "What does architecting intelligence mean?",
      "What intelligence does my business need?",
      "Where can intelligence create value in my business?",
    ],
    topics: ["architecting intelligence", "business intelligence", "AI", "intelligence architecture", "value creation"],
  },
  {
    href: "/thinking/your-next-customer-might-not-visit-your-website",
    type: "Thinking",
    title: "Your Next Customer Might Not Visit Your Website",
    description: "How AI agents researching and comparing businesses change the intermediary, and why a machine-readable business is more than a website problem.",
    intents: [
      "What if my next customer never visits my website?",
      "How do AI agents research and compare businesses?",
      "What is a machine-readable business?",
    ],
    topics: ["AI agents", "website", "machine-readable business", "intermediary", "omnichannel", "customer discovery"],
  },
  {
    href: "/thinking/how-to-define-your-ideal-customer",
    type: "Thinking",
    title: "How to Define Your Ideal Customer",
    description: "The full guide to a customer profile built on problem, trigger, psychology, buying reality and reach.",
    intents: [
      "How do I define my ideal customer?",
      "Who is not my customer?",
      "How do I understand my customer's psychology?",
    ],
    topics: ["ideal customer", "ICP", "persona", "avatar", "customer psychology", "customer journey", "Customer Architecture Map"],
  },
  {
    href: "/thinking/the-fastest-way-to-build-the-wrong-business",
    type: "Thinking",
    title: "The Fastest Way to Build the Wrong Business",
    description: "Why entrepreneurs start building before they've worked out what needs to exist, and how to reverse-engineer instead.",
    intents: [
      "What should I build first?",
      "Should I build an MVP first?",
      "Where do I start building my business?",
      "When should I start marketing?",
    ],
    topics: ["MVP", "build", "sequence", "dangerous assumption", "reverse-engineer", "marketing", "website", "logo"],
  },
  {
    href: "/thinking/your-business-idea-is-worth-nothing",
    type: "Thinking",
    title: "Your Business Idea Is Worth Nothing",
    description: "An idea has no value simply because you had it. How to challenge it and make it earn the right to exist.",
    intents: [
      "Is my business idea valuable?",
      "Should I protect my business idea?",
      "Will someone steal my business idea?",
    ],
    topics: ["business idea", "value", "commodity", "execution", "business idea architecture", "kill the idea"],
  },
  {
    href: "/thinking/an-app-is-not-a-business",
    type: "Thinking",
    title: "An App Is Not a Business",
    description: "Building an app doesn't mean you've built a business. The difference is customers, acquisition, economics and architecture.",
    intents: [
      "Is an app a business?",
      "What is the difference between a product and a business?",
    ],
    topics: ["app", "product", "software", "AI", "scalable", "revenue", "product lifecycle"],
  },
  {
    href: "/thinking/your-corporate-experience-may-be-working-against-you",
    type: "Thinking",
    title: "Your Corporate Experience May Be Working Against You",
    description: "Leading an established business and creating one from nothing are different games.",
    intents: [
      "I'm leaving corporate to start a business",
      "Does my corporate experience help me as an entrepreneur?",
      "Going from employee to entrepreneur",
    ],
    topics: ["corporate", "corporate experience", "executive", "career change", "professional", "employee", "leaving my job"],
  },
  {
    href: "/thinking/your-life-is-perfectly-designed-to-kill-your-business-before-it-starts",
    type: "Thinking",
    title: "Your Life Is Perfectly Designed to Kill Your Business Before It Starts",
    description: "Most aspiring entrepreneurs don't have a motivation problem. Their life leaves no room for the business.",
    intents: [
      "Should I quit my job to start a business?",
      "How do I find time to start a business?",
      "I keep saying I'll start a business but never do",
      "How do I start a business while working full time?",
    ],
    topics: ["quit my job", "time", "motivation", "energy","side business", "founder architecture", "transition"],
  },
  {
    href: "/thinking/the-brutal-truth-about-startup-fundraising",
    type: "Thinking",
    title: "The Brutal Truth About Startup Fundraising",
    description: "Most early founders with a fundraising problem actually have a business-readiness problem.",
    intents: [
      "Why can't I raise money for my startup?",
      "Should I raise money?",
      "How much should I raise?",
      "Why do investors say no?",
    ],
    topics: ["fundraising", "investors", "startup funding", "pitch deck", "raise money", "traction", "readiness", "venture capital"],
  },
  {
    href: "/thinking/the-being-economy",
    type: "Thinking",
    title: "The Being Economy",
    description: "As AI makes knowledge cheaper, judgment, trust, reputation and relationships may become more valuable.",
    intents: [
      "How will AI change business?",
      "What will be valuable in the age of AI?",
    ],
    topics: ["AI", "artificial intelligence", "future of work", "trust", "reputation", "judgment", "knowledge economy"],
  },

  // METHODOLOGY
  {
    href: "/thinking/the-business-architects-frame",
    type: "Methodology",
    title: "The Business Architect's FRAME™",
    description: "Find, Reality-Test, Architect, Make, Evolve: the methodology for turning an idea into a business.",
    intents: [
      "What is the FRAME method?",
      "What are the steps to start a business?",
      "What should I do next with my business idea?",
      "How do I turn an idea into a business?",
    ],
    topics: ["FRAME", "methodology", "framework", "process", "find", "reality test", "architect", "make", "evolve"],
  },
  {
    href: "/work",
    type: "Methodology",
    title: "Business Architecture",
    description: "How the work moves ideas from uncertainty through validation, structure and execution.",
    intents: ["What is your approach?", "What is the business architecture process?"],
    topics: ["business architecture", "approach", "process", "validation", "execution"],
  },

  // CASES
  {
    href: "/cases/create-it",
    type: "Case",
    title: "Create It",
    description: "An asset and entrepreneurial ambition, no business idea — and how research created a concept.",
    intents: ["I have land but no business idea", "What business can I build with an asset?"],
    topics: ["case study", "asset", "property", "land", "no business idea", "research", "concept"],
  },
  {
    href: "/cases/kill-it",
    type: "Case",
    title: "Kill It",
    description: "Investigation showed a proven business model should not be replicated in a different market.",
    intents: ["When should I kill a business idea?", "Can I copy a business model from another country?"],
    topics: ["case study", "kill the idea", "replicate", "business model", "new market"],
  },
  {
    href: "/cases/find-it",
    type: "Case",
    title: "Find It",
    description: "Research revealed a credible international expansion opportunity in an overlooked market.",
    intents: ["How do I find an international expansion opportunity?"],
    topics: ["case study", "international expansion", "new market", "opportunity", "research"],
  },
  {
    href: "/cases/validate-it",
    type: "Case",
    title: "Validate It",
    description: "Testing whether a specialized import product could support a viable business before building the operation.",
    intents: ["How do I validate an import business?"],
    topics: ["case study", "validation", "import", "product", "viability"],
  },
  {
    href: "/cases/evolve-it",
    type: "Case",
    title: "Evolve It",
    description: "An ambitious vision survived while its first move evolved into a narrower, testable business.",
    intents: ["My idea is too big, where do I start?"],
    topics: ["case study", "vision", "first move", "narrow", "pivot"],
  },

  // FREE RESOURCES: the interactive tools, from the Library tool registry; database resources and books are merged in live
  ...toolDiscoveryRecords(),

  // WORK WITH ME / ABOUT
  {
    href: "/work",
    type: "Work With Me",
    title: "Ways to Work Together",
    description: "Eight independent programs, from exploring entrepreneurship and Pre-Architecture to business architecture, activation, diagnosis and re-architecture.",
    intents: ["Can you help me build my business?", "How can I work with you?", "What is Pre-Architecture?"],
    topics: ["services", "Pre-Architecture", "advisory", "engagement", "hire", "help"],
  },
  {
    href: "/martin",
    type: "About",
    title: "Martin Dubreuil",
    description: "Business architect, serial entrepreneur and international business development practitioner.",
    intents: ["Who is Martin Dubreuil?"],
    topics: ["Martin", "about", "background", "experience"],
  },
];

/**
 * Optional hand-written hints for database resources, keyed by slug. The
 * resource's own title and descriptions are always indexed; these only add
 * the questions it answers, which the table doesn't hold.
 */
export const RESOURCE_HINTS: Record<string, Pick<DiscoveryRecord, "intents" | "topics">> = {
  "the-business-architects-frame": {
    intents: ["I have a business idea, now what?", "What should I do next with my business idea?"],
    topics: ["guide", "FRAME", "first-time founder", "next steps"],
  },
  "the-customer-architecture-map": {
    intents: ["How do I define my ideal customer?", "Ideal customer profile template"],
    topics: ["worksheet", "template", "ICP", "customer profile", "persona"],
  },
};
