/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Navigation from "@/app/components/Navigation";

const linkClass =
  "text-[#6b1f1f] border-b border-[#6b1f1f] hover:text-[#6b1f1f]/80 hover:border-[#6b1f1f]/80 transition-colors";

function P({ children, tight = false }: { children: React.ReactNode; tight?: boolean }) {
  return <p style={{ marginBottom: tight ? "1.75rem" : "3.5rem" }}>{children}</p>;
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: "1.5rem", fontWeight: "300", marginTop: "3rem", marginBottom: "1.75rem", lineHeight: "1.4", color: "#1a1816" }}>
      {children}
    </h2>
  );
}

export default function ArticlePage() {
  const [copyFeedback, setCopyFeedback] = React.useState(false);
  const articleUrl = "https://modernbusinessarchitect.com/thinking/customer-architecture-intelligent-simplicity";
  const articleTitle = "Customer Architecture: When Complexity Is Cheap, Simplicity Becomes the Competitive Advantage";

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(articleUrl);

    const urls: Record<string, string> = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    };

    if (platform === "copy") {
      navigator.clipboard.writeText(articleUrl);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } else if (urls[platform]) {
      window.open(urls[platform], "_blank", "width=600,height=400");
    }
  };

  return (
    <>
      <Navigation />

      <div className="h-16" />

      <main data-progressive-reveal className="w-full bg-white text-[#1a1816]">

        {/* ARTICLE OPENING */}
        <article className="w-full px-6 md:px-12 lg:px-16 py-40 md:py-56">
          <div className="max-w-3xl mx-auto">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true, margin: "-50px" }}
              className="space-y-8"
            >
              <div>
                <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-6">Business Architecture</p>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight tracking-tight mb-8">
                  Customer Architecture: When Complexity Is Cheap, Simplicity Becomes the Competitive Advantage
                </h1>
                <p className="text-xl md:text-2xl font-light leading-relaxed text-[#1a1816]/80">
                  Building something has never been easier. Getting a customer to actually use it has never been more important.
                </p>
              </div>

              <div className="border-t border-[#1a1816]/8 pt-8 flex flex-col md:flex-row md:items-center md:gap-12">
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-[#1a1816]/75">Martin Dubreuil | The Modern Business Architect™</p>
                  <p className="text-sm text-[#1a1816]/65"><time dateTime="2026-12-30">December 30, 2026</time></p>
                </div>
              </div>
            </motion.div>

          </div>
        </article>

        {/* ARTICLE BODY */}
        <section className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32">
          <div className="max-w-3xl mx-auto">

            <div
              className="prose prose-lg max-w-none"
              style={{ fontSize: "1.125rem", lineHeight: "1.8", color: "#1a1816" }}
            >

              <P tight>I built the first version in a day.</P>

              <P>Then I spent a week making it simpler.</P>

              <P>
                The context: a small independent resort in Thailand. The owner had been managing reservations with spreadsheets and handwritten notes. Staff confusion. Occasional double-bookings. Time spent reconciling what was actually available.
              </P>

              <P>
                A booking system that could handle availability, reservations, confirmations and a calendar seemed like an obvious thing to build. With today's tools, I could build the first version in a day.
              </P>

              <P tight>I know, because I built it in a day.</P>

              <P>What took a week was everything after.</P>

              <H2>One day to build, one week to simplify</H2>

              <P>Building it was the easy part.</P>

              <P>
                The day I built the system, I was thinking like a system designer. What do we need to track? What logic governs availability? What needs to be confirmed and to whom? What happens when a booking changes or a room is blocked?
              </P>

              <P tight>Those are reasonable questions. They produce a system that works.</P>

              <P>They are not the right questions for adoption.</P>

              <P>
                The week after was different. I was reviewing every step from the customer's perspective. How many steps does this booking flow actually take? What does a guest need to decide at each one? What information can be pre-filled or assumed? Where does the experience feel uncertain, and where does it feel clear?
              </P>

              <P tight>Then I was looking at the owner's side.</P>

              <P>
                What does the calendar need to show at a glance? What actions should require a click, and what should happen automatically? How much of the daily reservation work can the system carry instead of the person?
              </P>

              <P>
                Then I was thinking about the staff picking up a reservation on a busy morning. Is the information clear enough to act on without asking anyone? Or does it require interpretation?
              </P>

              <P>
                Each pass removed something, simplified something, automated something. The system got smaller. And considerably more useful.
              </P>

              <H2>Why cheap building creates the simplicity trap</H2>

              <P>
                Building has never been cheaper or faster. The distance between an idea and a working version of it has collapsed. I think that's one of the most interesting things happening right now — not just for technology companies, but for any business where operations, services or products touch software.
              </P>

              <P tight>But it creates a specific trap.</P>

              <P>
                When building was expensive and slow, simplicity was partly enforced by constraint. You couldn't put everything in. You were forced to choose. The choices you made were usually the ones that mattered most to the customer, because those were the ones worth the cost.
              </P>

              <P tight>When building is cheap and fast, you can add everything.</P>

              <P tight>And the temptation is to do exactly that.</P>

              <P>
                The temptation is to build another feature in an afternoon, another configuration option in a morning, another dashboard before lunch. Suddenly, your customer needs a training course just to do what she used to do with a pen.
              </P>

              <P tight>The result is software that works technically and fails practically.</P>

              <P>
                The product is complete. The adoption isn't. And the gap between them is usually not a technical problem — it's a customer problem.
              </P>

              <P>
                This is the central tension I explored in an earlier piece: <Link href="/thinking/an-app-is-not-a-business" className={linkClass}>building a product and building a business are not the same achievement</Link>. The gap between them is often a gap in how well the business actually understands the customer who is supposed to use it.
              </P>

              <H2>Simplicity is not less intelligence</H2>

              <P>There's a persistent misunderstanding here worth naming directly.</P>

              <P tight>Simplicity in a product does not mean the system behind it is simple.</P>

              <P>It means the complexity is hidden from the person who doesn't need to manage it.</P>

              <P>
                The best booking tools, the best reservation systems, the best operations software — they handle enormous complexity. Rules about availability, edge cases, conflicting requests, failures and fallbacks. None of that disappears when the interface becomes simple.
              </P>

              <P tight>It moves.</P>

              <P>
                It moves from the user's experience into the system's logic. And that is exactly where it belongs.
              </P>

              <P>
                This is a core idea in <Link href="/thinking/architecting-intelligence" className={linkClass}>Architecting Intelligence</Link>: the question isn't whether intelligence exists in a system. It's where the intelligence sits, and who carries it. When the system carries the complexity, the human experience becomes lighter. That's not less intelligence. That's better intelligence allocation.
              </P>

              <P>The week I spent simplifying was harder than the day I built.</P>

              <P tight>Building adds. Simplifying removes.</P>

              <P>
                Removing requires knowing what matters. And knowing what matters requires understanding the customer — not as an abstract user persona, but as a specific person in a specific situation trying to accomplish something specific.
              </P>

              <H2>What Customer Architecture means in practice</H2>

              <P>
                Customer Architecture is how I think about this problem. It is not a formal framework with empirical benchmarks. It is a set of dimensions I return to consistently when designing something that a real customer is supposed to adopt — particularly in contexts where the gap between "it works" and "they use it" tends to be wide.
              </P>

              <P tight>Five dimensions:</P>

              <P>
                <strong>Customer Reality.</strong> What is the customer's actual day-to-day situation, not the idealized use case? The resort owner had been managing reservations with spreadsheets and paper because those tools were familiar and available. Understanding where the product fits into an existing reality — with its habits, its constraints and its good-enough workarounds — determines whether it has any chance of actually replacing anything.
              </P>

              <P>
                <strong>Friction.</strong> Where does adoption stop? What creates hesitation, confusion or the moment a customer decides it's not worth continuing? Not all effort is bad — some steps in a booking flow are appropriate and even reassuring. The question is which effort is unnecessary and can be eliminated. Every click that doesn't need to exist is a reason for a customer to stop.
              </P>

              <P>
                <strong>Value Delivery.</strong> What does the customer actually receive, as opposed to what the product claims to offer? For the resort owner, two things had immediate value: the guest booking flow and the availability calendar. Everything else — the backend logic, the confirmation system, the data layer — was infrastructure supporting those two things. The product's value lives in what a customer can point to, not in what powers it.
              </P>

              <P>
                <strong>Adoption Path.</strong> How does the customer begin, and what does the first week of use look like? A product that takes two hours to understand will be abandoned by people who have twenty minutes. The adoption path is the real product launch. Most products ship without having designed it.
              </P>

              <P>
                <strong>Willingness to Pay.</strong> What would this customer actually pay for, and when? This isn't primarily a pricing question. It's a prioritization filter. Features a customer would pay for tend to solve problems they already feel. Features they wouldn't pay for tend to look useful from the inside but create no value from the outside. The filter isn't perfect, but it's honest.
              </P>

              <P>
                None of these dimensions is complicated. The discipline is applying all of them before building, not as a retrospective audit after you've shipped something you can't bring yourself to remove.
              </P>

              <P>
                For a deeper look at the customer side of this thinking, <Link href="/thinking/how-to-define-your-ideal-customer" className={linkClass}>How to Define Your Ideal Customer</Link> goes into the human situation, the commercial reality and the journey that actually determine whether someone buys and uses what you've built.
              </P>

              <H2>What the demo showed</H2>

              <P>
                When I showed the owner what I had built, the response wasn't enthusiasm for the technology.
              </P>

              <P tight>It was something simpler than that.</P>

              <P>
                She understood the booking flow and liked how simple it was for guests. She could see herself using the system. The next step was a discussion with her partners.
              </P>

              <P>
                That's encouraging feedback, not a signed contract or proof of long-term adoption. The next test is whether the solution fits her business in everyday use.
              </P>

              <P>
                But that moment — when someone who runs a business can look at something built for their context and immediately understand how it fits into their day — is not a small thing.
              </P>

              <P tight>Too many tools fail to create that moment.</P>

              <P>
                Most tools require explanation, orientation, training, adjustment. They require the customer to do work before they receive any value. The adoption tax is paid upfront, and many customers decide not to pay it.
              </P>

              <P>
                A tool that creates that moment of immediate recognition — in a demo, in the first login, in the first actual use — has cleared an important early barrier to adoption. Everything after that is a different conversation.
              </P>

              <H2>Questions worth asking before you build</H2>

              <P>
                When I'm designing something that is supposed to be adopted by real customers in real contexts, I return to a few consistent questions. They don't replace customer research. They require the discipline to ask them before you've built something you're emotionally committed to defending.
              </P>

              <P tight>What is the customer trying to do when they open this?</P>

              <P tight>What are they doing right now instead, and why has that been good enough?</P>

              <P tight>What is the minimum they need to understand before they can use it once?</P>

              <P tight>Where will they stop if the experience is confusing or slow?</P>

              <P tight>What needs to work automatically so they don't have to think about it?</P>

              <P tight>If they had to describe the product's value in one sentence, what would they say?</P>

              <P tight>Would they pay for that one sentence of value?</P>

              <P>Can they begin using this without reading instructions?</P>

              <P>
                These questions are not a methodology. They are a pressure test. If you can answer them specifically — not in general, but for the specific customer and the specific context — you understand something important about whether what you've built is actually for them.
              </P>

              <H2>The competitive advantage is shifting</H2>

              <P>
                The conventional advantage used to be in building complex things. The person or company that could build complex systems held a structural edge over those who couldn't. Complexity was expensive to produce and therefore valuable.
              </P>

              <P tight>That advantage is disappearing.</P>

              <P>
                In a world where everyone can build complex things quickly and cheaply, the differentiator is building the right simple thing. Not the simplest possible thing — oversimplification is its own failure mode. The appropriately simple thing: where every element that remains is there for a customer reason, and everything removed was removed because it had no business serving a customer.
              </P>

              <P>
                That is Customer Architecture. It is not an alternative to good engineering or sound business design. It is the question that good engineering should be answering.
              </P>

              <P>
                If you want to see this kind of thinking in a working product context, <a href="https://nest.mindrasolutions.com" className={linkClass} target="_blank" rel="noopener noreferrer">NEST</a> is a tool built for a specific customer situation. The design decisions there reflect exactly this approach — though every context is different and that one was built for a specific problem in a specific environment.
              </P>

              <P>
                The original piece that became this essay is on Substack: <a href="https://dubreuil.substack.com/p/it-took-me-one-day-to-build-it-seven" className={linkClass} target="_blank" rel="noopener noreferrer">It Took Me One Day to Build It. Seven Days to Make It Sellable.</a>
              </P>

              <P>
                And if you are building something and want to pressure-test the customer side of it before you've shipped everything and then tried to simplify it, <Link href="/lets-talk" className={linkClass}>let's talk</Link>.
              </P>

            </div>

          </div>
        </section>

        {/* ARTICLE FOOTER */}
        <section className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32">
          <div className="max-w-3xl mx-auto space-y-12">

            <nav aria-label="Related reading" className="space-y-4">
              <p className="text-sm text-[#1a1816]/60 tracking-widest uppercase">Related reading</p>
              <ul className="space-y-3 text-lg font-light">
                <li>
                  <Link href="/thinking/an-app-is-not-a-business" className={linkClass}>An App Is Not a Business</Link>
                </li>
                <li>
                  <Link href="/thinking/how-to-define-your-ideal-customer" className={linkClass}>How to Define Your Ideal Customer</Link>
                </li>
                <li>
                  <Link href="/thinking/architecting-intelligence" className={linkClass}>Architecting Intelligence</Link>
                </li>
              </ul>
            </nav>

            <div className="space-y-4">
              <p className="text-sm text-[#1a1816]/60 tracking-widest uppercase">Share</p>
              <div className="flex flex-wrap gap-6">
                <button
                  onClick={() => handleShare("linkedin")}
                  className="text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60"
                >
                  LinkedIn
                </button>
                <button
                  onClick={() => handleShare("facebook")}
                  className="text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60"
                >
                  Facebook
                </button>
                <button
                  onClick={() => handleShare("copy")}
                  aria-label={`Copy link to ${articleTitle}`}
                  className="text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60"
                >
                  {copyFeedback ? "Copied" : "Copy Link"}
                </button>
              </div>
            </div>

            <div className="pt-8 border-t border-[#1a1816]/8 space-y-4">
              <Link href="/work" className="block">
                <span className="text-sm font-semibold tracking-widest uppercase text-[#1a1816]/60 border-b-2 border-[#1a1816]/30 pb-1 transition-all hover:text-[#1a1816] hover:border-[#1a1816]/60">
                  Explore business architecture work →
                </span>
              </Link>
              <Link href="/martin" className="block">
                <span className="text-sm font-semibold tracking-widest uppercase text-[#1a1816]/60 border-b-2 border-[#1a1816]/30 pb-1 transition-all hover:text-[#1a1816] hover:border-[#1a1816]/60">
                  About Martin Dubreuil →
                </span>
              </Link>
            </div>

          </div>
        </section>

        <div className="h-24 md:h-32" />

      </main>
    </>
  );
}
