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
import WorkEditorial from "./WorkEditorial";
const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});

const title = "Business Architecture Services for Every Stage of Your Journey";
const description = "Business architecture, coaching and consulting from Martin Dubreuil: eight independent programs for people exploring entrepreneurship, testing an idea, building a business or changing an established company. Start anywhere.";
export const metadata = createPageMetadata({ title, description, path: "/work" });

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

        <WorkEditorial />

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
