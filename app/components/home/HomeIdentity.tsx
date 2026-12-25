import Link from "next/link";
import { DISCIPLINE_SUMMARY, IDENTITY_STATEMENT, WHO_HE_WORKS_WITH } from "@/app/lib/identity";

const linkClass =
  "border-b-2 border-[#6b1f1f] pb-1 text-sm font-semibold uppercase tracking-widest text-[#6b1f1f] hover:border-[#6b1f1f]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]";

/**
 * Homepage identity: who is behind the site and what they do, in plain visible words, below the hero. It is opaque and
 * stacked above the pinned hero (like the featured publication), so it scrolls up over the hero and never alters it.
 * The sentences come from app/lib/identity.ts, the same source as the structured data.
 */
export default function HomeIdentity() {
  return (
    <section
      aria-labelledby="home-identity"
      className="relative z-10 w-full border-t border-[#1a1816]/10 bg-[#f5f1ed] px-6 py-24 text-[#1a1816] md:px-12 md:py-32 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-10 text-xs font-semibold uppercase tracking-widest text-[#6b1f1f]">The Modern Business Architect</p>
        <div className="max-w-3xl border-l-2 border-[#6b1f1f] pl-6 md:pl-10">
          <h2 id="home-identity" className="text-3xl font-light leading-tight tracking-tight md:text-5xl">
            {IDENTITY_STATEMENT}
          </h2>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#1a1816]/80 md:text-xl">{DISCIPLINE_SUMMARY}</p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#1a1816]/80 md:text-xl">{WHO_HE_WORKS_WITH}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/martin" className={linkClass}>About Martin →</Link>
            <Link href="/work" className={linkClass}>Ways to work together →</Link>
            <Link href="/knowledge" className={linkClass}>Explore the Knowledge Hub →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
