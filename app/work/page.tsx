import Link from "next/link";
import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import ProgramLinks from "@/app/components/service-programs/ProgramLinks";
import ProgramSlider from "@/app/components/service-programs/ProgramSlider";
import { programsStructuredData } from "@/app/components/service-programs/structured-data";
import { createPageMetadata, serializeJsonLd } from "@/app/lib/seo";
import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "./work.module.css";
import WorkPathways from "./WorkPathways";
const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});

const title = "Business Architecture Services for Every Stage of Your Journey";
const description = "Business architecture, coaching and consulting from Martin Dubreuil: eight independent programs for people exploring entrepreneurship, testing an idea, building a business or changing an established company. Start anywhere.";
export const metadata = createPageMetadata({ title, description, path: "/work" });

const APPROACH = [
  { title: "I challenge your assumptions.", body: "Ideas feel certain until someone tests them. I look for what you have not checked yet, before it costs you." },
  { title: "I design how the business works.", body: "Customer, offer, pricing, economics, operations and go-to-market, decided together instead of one piece at a time." },
  { title: "I coach you through the decisions.", body: "The business is yours. You make the calls; I make sure you make them with the full picture." },
  { title: "I help make it happen.", body: "Where it helps, I do the work alongside you, as agreed in writing. Design and implementation are separate engagements." },
];

export default function WorkPage() {
  return (
    <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`}>
      <PageStructuredData name={title} description={description} path="/work" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(programsStructuredData()) }} />
      <Navigation />
      <div className="h-16" />

      <main className="w-full bg-[#faf8f3] text-[#33101e]">
        <WorkPathways>
          <div className={styles.selector}>
            <ProgramSlider />
          </div>
        </WorkPathways>

        {/* 2. Why a Business Architect */}
        <section aria-labelledby="why-heading" className="px-6 py-20 md:px-12 md:py-28 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <h2 id="why-heading" className="scroll-mt-24 max-w-3xl text-3xl font-light leading-tight tracking-tight md:text-5xl">
              Why work with a Business Architect?
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#33101e]/80">
              Most people don&rsquo;t need more advice. They need someone who will challenge them, design the whole business with them, and stay with them until it exists. That&rsquo;s coaching, consulting and hands-on work in one practice.
            </p>
            <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {APPROACH.map((a) => (
                <div key={a.title} className="border-t border-[#33101e]/25 pt-5">
                  <h3 className="text-xl font-medium">{a.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#33101e]/80">{a.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-base text-[#33101e]/80">
              New to the term?{" "}
              <Link href="/answers/what-is-business-architecture" className="underline underline-offset-4 decoration-[#33101e]/40 hover:decoration-[#702244] hover:text-[#702244]">
                What is business architecture?
              </Link>
            </p>
          </div>
        </section>

        {/* 3. Final invitation */}
        <section aria-labelledby="invite-heading" className="bg-[#2d0b19] px-6 py-20 text-[#fbf6eb] md:px-12 md:py-28 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <h2 id="invite-heading" className="max-w-3xl text-3xl font-light leading-tight tracking-tight md:text-5xl">
              Don&rsquo;t see your situation?
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#fbf6eb]/85">
              Tell me where you are and what you&rsquo;re trying to do. We&rsquo;ll work out the right starting point, or whether I&rsquo;m the right person at all.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/lets-talk" className="inline-flex min-h-14 items-center bg-[#ceecfb] px-8 text-base font-semibold text-[#33101e] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbf6eb]">
                Start a conversation
              </Link>
              <Link href="/martin" className="inline-flex min-h-11 items-center text-base text-[#fbf6eb]/90 underline underline-offset-4 hover:text-white">
                Meet Martin
              </Link>
            </div>
            <nav aria-label="Program pages" className="mt-14 border-t border-[#fbf6eb]/20 pt-6">
              <p className="text-sm text-[#fbf6eb]/75">Prefer to read? Each program has its own page.</p>
              <ProgramLinks className="mt-2 text-sm text-[#fbf6eb]" />
            </nav>
          </div>
        </section>
      </main>
    </div>
  );
}
