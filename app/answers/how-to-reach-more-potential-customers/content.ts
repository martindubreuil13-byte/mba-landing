/**
 * The approved article "How do I reach more potential customers?", word for word.
 *
 * approved-article.md beside this file is the text as Martin approved it; content.test.ts fails if anything here differs from it by a
 * single character (internal and external links aside, which only wrap existing words; "> " marks a pull quote). Do not edit the
 * wording here: change the approved text first.
 *
 * Inline markup: **bold**, *italic*, [text](href). Blank line = new paragraph. "- " lines form a list. "> " lines form a pull quote.
 * "### " starts a sub-heading.
 */
export const SLUG = "how-to-reach-more-potential-customers";
export const PATH = `/answers/${SLUG}`;
export const HEADLINE = "How do I reach more potential customers?";
export const STANDFIRST = "Why reaching more people requires more than posting more content.";

/** The direct answer: the article's opening sentence. Used as the structured-data abstract; it is also the first thing on the page. */
export const DIRECT_ANSWER = "To reach more potential customers, build a way for the right people to discover you, understand your value and stay connected to you, not just a way to be seen by more of them.";

export const PUBLISHED = "2026-12-22";
export const MODIFIED = "2026-12-22";
export const PUBLISHED_LABEL = "December 22, 2026";
export const BYLINE = "Martin Dubreuil — The Modern Business Architect™";
export const META_TITLE = "How do I reach more potential customers?";
export const META_DESCRIPTION =
  "Learn how to reach more potential customers, reduce your dependence on social media algorithms and build a more resilient customer acquisition strategy.";

export const INTRO = `To reach more potential customers, build a way for the right people to discover you, understand your value and stay connected to you, not just a way to be seen by more of them.

In practice, that means:

- understanding [whom you need to reach](/answers/how-do-i-define-my-ideal-customer-profile);
- identifying where those people can be discovered;
- creating relevant opportunities for them to discover you;
- connecting those places of discovery to channels where they can give you permission to stay in touch; and
- developing the relationship before the need for a sale becomes urgent.

Reach, in the commercial sense, is visibility you can come back to.

The challenge is no longer simply getting people's attention.

It's what you do with that attention once you've earned it.`;

/** `id` is the section's stable address (/answers/...#id). Do not rename one: other pages and shared links may point at it. */
export type Section = { id: string; heading: string; body: string; figure?: boolean; bodyAfter?: string };
export const SECTIONS: readonly Section[] = [
  {
    id: "rules-are-changing",
    heading: "The rules of reaching your customers are changing",
    body: `Not so long ago, building an audience on social media was a relatively straightforward commercial proposition.

You attracted followers. You published content. A portion of those followers saw your content. Over time, you built familiarity, credibility and potentially a commercial relationship.

The more followers you had, the greater your potential reach.

It wasn't perfect, but there was a certain logic to it.

Today, you could have 15,000 followers, publish something genuinely valuable and discover that barely 30 people have seen it.

Meanwhile, someone with virtually no followers could publish something tomorrow morning and reach thousands of people before lunch.

Those numbers are illustrative, not a benchmark, and platforms differ considerably. But the pattern is worth understanding.

Interesting, isn't it?

You've spent years building an audience, only to discover that your ability to communicate with that audience is increasingly conditional.

Something fundamental is changing.

And it has considerable implications for how we architect a business.`,
  },
  {
    id: "economy-of-attention",
    heading: "The economy of attention",
    body: `> Attention is a finite resource.
> Content, increasingly, is not.

Artificial intelligence has dramatically reduced the cost, time and effort required to produce content. A small business can now generate more articles, videos, advertisements and social media posts than an entire marketing department could reasonably produce a few years ago.

Wonderful.

Except that everyone else can do exactly the same thing.

We have dramatically increased the production capacity of businesses without proportionally increasing the consumption capacity of their customers.

People still have 24 hours in a day.

They still have jobs, families, responsibilities and, presumably, something better to do than spend six hours consuming our marketing content.

The Christmas commercial season illustrates this phenomenon beautifully.

Thousands of businesses increase their advertising budgets simultaneously. More promotions, more campaigns, more emails, more videos.

Competition for advertising inventory intensifies.

But the audience doesn't suddenly have more attention available.

We are simply introducing more competition for a relatively finite resource.

Christmas is only the loudest example. Every business has its season: Black Friday, tax time, back to school, the weeks before a conference. In each one, the same thing happens. More voices, the same number of listeners.

And what is the conventional marketing response?

Produce more content. Increase the advertising budget. Publish more frequently.

Essentially, fight harder.

Perhaps we should question the architecture of the fight itself.

I've explored the other side of this equation in [The Being Economy](/thinking/the-being-economy): when knowledge and content become abundant, trust, judgment and relationships may become the things that are worth more.`,
  },
  {
    id: "from-followers-to-interests",
    heading: "From followers to interests: why fewer people may see your posts",
    body: `Something else is happening simultaneously.

Social media platforms are increasingly moving away from distribution models centred primarily on social connections towards recommendation systems centred on predicted interests.

TikTok made this model particularly visible. Instagram, Facebook, YouTube and LinkedIn, in different ways and to different degrees, also use relevance and behavioural signals to determine what content deserves distribution.

Following someone is still a signal.

But it is no longer the only signal, nor necessarily the dominant one.

How far this has gone depends on the platform, and on which part of it you're looking at. Some surfaces still show you mostly the people you follow. Others, such as Reels or Explore, are built to show you people you don't.

Consider the commercial implications.

[[diagram:distribution]]

There is a considerable difference between the two.

In the first model, building an audience helped establish distribution.

In the second, every piece of content may have to earn its distribution again.

Your accumulated followers remain valuable, but their number alone becomes a less reliable indicator of your actual reach.

We are entering what I would describe as the economy of interest.

And while this creates extraordinary opportunities for new businesses and creators, it also exposes a structural vulnerability for established ones.`,
  },
  {
    id: "audience-you-thought-you-had",
    heading: "The audience you thought you had",
    body: `Imagine spending five years building a following of 50,000 people.

You have invested time, money, creativity and considerable intellectual capital.

Then, one morning, the platform changes how it distributes content.

Your followers haven't necessarily disappeared.

Your expertise hasn't diminished.

Your products haven't suddenly become less relevant.

Yet your ability to reach those people may have changed considerably.

That should concern you as a business owner.

Not because social media is inherently bad, but because you have built a critical commercial capability on infrastructure over which you have limited control.

> There is an important distinction between having an audience and having reliable access to that audience.

Many businesses confuse the two.`,
  },
  {
    id: "discovery-is-not-a-relationship",
    heading: "Discovery is not a relationship",
    body: `Social media remains an extraordinary mechanism for discovery.

In fact, interest-based algorithms can help businesses reach people they would never have encountered through their existing networks.

For a new entrepreneur, that is a remarkable opportunity.

The mistake is not using social media.

The mistake is expecting social media to perform every function of your commercial architecture.

Discovery. Education. Credibility. Relationship development. Customer acquisition. Retention.

These are different functions.

And they don't necessarily belong in the same environment.

Someone might discover your expertise through a LinkedIn post, explore your thinking through an article on your website, download a useful resource, subscribe to your newsletter and eventually engage in a direct conversation.

Each interaction serves a different commercial purpose.

Discovery itself isn't standing still, either: [AI assistants and agents may be starting to change how customers find and compare businesses](/thinking/your-next-customer-might-not-visit-your-website). One more reason not to rely on a single door.

You are not simply accumulating followers.

You are progressively developing a relationship.

More importantly, that relationship becomes less dependent on the distribution decisions of a single platform.`,
  },
  {
    id: "reaching-without-one-platform",
    heading: "Reaching customers without relying on one platform",
    body: `When businesses discuss multichannel marketing, the conversation often becomes a rather exhausting inventory of platforms.

We need to be on LinkedIn.

We need Instagram.

We need TikTok.

We need a podcast.

We need a newsletter.

Before long, the entrepreneur has become a full-time content production department with very little time left to operate the actual business.

That is not necessarily architecture.

Architecture is about understanding how the different components work together.

A social media post creates discovery.

An article develops understanding.

A practical resource demonstrates expertise.

A newsletter maintains continuity.

A webinar deepens engagement.

A direct conversation establishes a human relationship.

[[diagram:journey]]

> The objective is not to be everywhere.
> The objective is connectivity.

That means creating multiple relevant opportunities to remain connected with the same potential customer. And each interaction should provide sufficient value to justify the next one.

You are not simply distributing content across channels.

You are designing the evolution of a commercial relationship.

### A small illustration

*A hypothetical example, not a client case.*

Imagine an independent consultant who left a [corporate career](/answers/how-to-start-a-consulting-business-after-corporate) to help family-owned restaurants improve their margins. She doesn't try to be everywhere. She starts with [whom she is trying to reach](/thinking/how-to-define-your-ideal-customer): busy owner-operators who are sceptical of consultants and tired of generic advice.

She publishes short, specific observations about restaurant economics on LinkedIn. That is discovery. Each one points to an article on her website, which is understanding. The best articles offer a one-page margin checklist in exchange for an email address, which is permission. A short monthly note keeps the conversation going, which is continuity. And when someone replies to the note, she picks up the phone.

None of those steps is sophisticated. What makes it architecture is that each one leads somewhere. If LinkedIn changes its distribution tomorrow, she has lost one door, not the building.`,
  },
  {
    id: "build-reach-before-you-need-it",
    heading: "Build your reach before you need it",
    body: `Imagine two businesses entering their busiest commercial season.

The first begins advertising aggressively when it needs sales. It competes with everyone else for visibility, pays prevailing advertising costs and attempts to convert strangers into customers within a relatively short period.

The second has spent the preceding months developing relationships.

People have discovered its expertise, consumed its content, subscribed to its communications and developed familiarity with its products or services.

When the commercial season arrives, the second business is not exclusively dependent on acquiring new attention.

It can activate existing relationships.

Both businesses may use social media advertising.

Both may compete for new customers.

But their commercial positions are fundamentally different.

One is paying to introduce itself.

The other is also continuing conversations it started months ago.

This is particularly relevant for entrepreneurs preparing to launch a business. You do not necessarily need a finished product, a fully developed service or even a registered company to begin establishing your professional relevance within a market.

Building relationships can precede building the business.

If you are still in corporate life and planning an [entrepreneurial second act](/resources/build-the-bridge-first), that is the moment to start.`,
  },
  {
    id: "what-to-measure",
    heading: "What should you measure instead of follower counts?",
    body: `Perhaps we also need to reconsider what we measure.

Follower counts, impressions, views and engagement remain useful indicators.

But they tell us relatively little about the resilience of our commercial reach.

As a [business architect](/answers/what-does-a-business-architect-do), I would be equally interested in understanding:

- How many people have given the business permission to communicate with them directly?
- How effectively does discovery translate into an ongoing relationship?
- How many potential customers interact with the business through more than one channel?
- How frequently do people return to its website or resources?
- What proportion of commercial opportunities depends on a single external platform?
- What would happen to customer acquisition if that platform significantly reduced its organic distribution tomorrow?

These are not simply marketing performance questions.

They are questions about commercial resilience.

A business with 5,000 engaged, directly reachable contacts may be in a considerably stronger commercial position than a business with 100,000 social media followers and no meaningful alternative way to reach them.

The size of your audience matters.

The quality, accessibility and continuity of your relationships may matter considerably more.`,
  },
  {
    id: "different-way-to-think-about-reach",
    heading: "A different way to think about reach",
    body: `The economy of attention determines how difficult it is to be noticed.

The economy of interest increasingly influences who notices you.

But neither guarantees that you will be able to reach those people again.

That is where [business architecture](/answers/what-is-business-architecture) comes into play.`,
    /** The framework figure sits between "body" and "bodyAfter". */
    figure: true,
    bodyAfter: `Use platforms for what they do exceptionally well.

Discovery. Distribution. Exposure to new audiences.

But design mechanisms that allow temporary visibility to evolve into enduring, permission-based relationships.

You cannot control an algorithm.

You cannot manufacture more hours in your customers' days.

You cannot prevent your competitors from producing more content.

You can, however, architect a commercial system that is less vulnerable to all three.

Because if every time you need to speak to your potential customers, you have to pay, compete or perform for the privilege of reaching them, perhaps you haven't built a sufficiently resilient commercial architecture.

You've built a dependency.

**Don't wait until you need customers to start building your reach.**

Stop improvising.

Start architecting.`,
  },
];

/**
 * Diagram 01: the evolution of distribution. Each model's lead-in sentence is the approved sentence that used to sit above its bold line.
 * "platform" marks the steps where the platform, not the publisher, decides (drawn in oxblood).
 */
export const DISTRIBUTION = {
  models: [
    { intro: "In the traditional follower-based model, the relationship looked something like this:", steps: ["Build an audience", "Publish content", "Reach your audience"], platform: [] as number[] },
    { intro: "In an increasingly interest-based model, it looks more like this:", steps: ["Publish content", "Platform evaluates relevance", "Platform selects an audience"], platform: [1, 2] as number[] },
  ],
  caption: "Two ways content can be distributed. Many platforms combine both, and each surface works differently.",
} as const;

/** Diagram 02: an illustrative customer relationship journey (channel, then the function it performs). */
export const JOURNEY = {
  steps: [
    { channel: "Social media", function: "Discovery" },
    { channel: "Website article", function: "Understanding" },
    { channel: "Practical resource", function: "Credibility and permission" },
    { channel: "Newsletter", function: "Continuity" },
    { channel: "Direct conversation", function: "Relationship" },
    { channel: "Commercial opportunity", function: null },
  ],
  caption: "The architecture of connected touchpoints: an illustrative journey, not a fixed sequence. People enter at different points, return to earlier touchpoints and move between channels in their own way.",
} as const;

/** The Three Dimensions of Reach: Martin's own framework. Rendered as real text (a list), never as an image. */
export const FRAMEWORK = {
  heading: "The Three Dimensions of Reach",
  intro: `Each of these dimensions requires a different commercial response. We compete for attention, earn discovery through relevance and architect the continuity of our relationships.`,
  dimensions: [
    { number: "01", name: "The Economy of Attention", question: "Can I get noticed?", considerations: ["Attention scarcity", "Content saturation", "Competition for visibility", "Advertising costs"] },
    { number: "02", name: "The Economy of Interest", question: "Am I relevant enough to be discovered?", considerations: ["Recommendation algorithms", "Audience interests", "Content relevance", "Behavioural signals", "Discovery beyond existing followers"] },
    { number: "03", name: "The Architecture of Relationships", question: "Can I reach these people again?", considerations: ["Permission-based communication", "Connected customer touchpoints", "Credibility and trust", "Direct relationships", "Continuity of communication"] },
  ],
  outcomeLabel: "Combined objective",
  outcome: "Commercial resilience",
  caption: "The Three Dimensions of Reach — a business architecture framework by Martin Dubreuil.",
} as const;

export const ABOUT = {
  heading: "About this article",
  body: `This develops an essay I first published on Substack: [Architecting Your Reach: The Fight for Attention](https://dubreuil.substack.com/p/architecting-your-reach-the-fight). The examples are illustrations, not client cases, and the economy of interest and the Three Dimensions of Reach are my own conceptual framework, offered as a way of thinking and not as validated research. Descriptions of how platforms recommend content follow what each publishes about its own systems, which differ and change over time: [TikTok](https://www.tiktok.com/safety/en/policies-and-engagement/recommendation-system), [Instagram](https://about.instagram.com/blog/announcements/instagram-ranking-explained/), [YouTube](https://support.google.com/youtube/answer/16089387), [LinkedIn](https://engineering.linkedin.com/blog/2016/03/making-your-feed-more-relevant--part-2--relevance-models-and-fea) and [Facebook](https://about.fb.com/news/2023/06/how-ai-ranks-content-on-facebook-and-instagram/).`,
} as const;

/** The approved closing, in its two lines. The second is the call to action. */
export const CLOSING_QUESTION = "Reaching people, but not sure you could reach them again?";
export const CLOSING_INVITATION = "Let's talk about how your business reaches its customers.";
export const CTA_HREF = "/lets-talk";

export const RELATED = [
  {
    href: "/answers/how-do-i-define-my-ideal-customer-profile",
    title: "How Do I Define My Ideal Customer Profile?",
    summary: "Defining the customer by situation, problem and reach, not by demographics.",
  },
  {
    href: "/thinking/the-being-economy",
    title: "The Being Economy",
    summary: "Why trust, judgment and relationships may become more valuable as knowledge becomes cheap.",
  },
  {
    href: "/thinking/your-next-customer-might-not-visit-your-website",
    title: "Your Next Customer Might Not Visit Your Website",
    summary: "How AI agents may change the way customers discover and compare businesses.",
  },
  {
    href: "/answers/what-is-business-architecture",
    title: "What Is Business Architecture?",
    summary: "How a business connects customer, offer, economics and execution into one coherent system.",
  },
] as const;
