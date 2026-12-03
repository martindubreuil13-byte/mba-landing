import Link from "next/link";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import CollectionIndex from "./CollectionIndex";
import { GUTTER, KICKER, MEASURE } from "./surface";

const LIGHT_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5f1ed]";

/** The Thinking page: the latest essay in full, beside the archive of every published piece. */
export default function ThinkingSpread() {
  const feature = THINKING_ARTICLES[0];
  const items = THINKING_ARTICLES.map((article) => ({ href: article.href, number: article.number, title: article.title, meta: `${article.category} · ${article.date}`, lead: article === feature }));

  return (
    <section id="thinking" aria-labelledby="thinking-heading" className={`overflow-hidden bg-[#1a1816] py-14 text-[#f5f1ed] md:py-20 lg:py-24 ${GUTTER}`}>
      <div className={MEASURE}>
        <header className="flex flex-col gap-x-12 gap-y-6 border-b border-[#f5f1ed]/25 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 id="thinking-heading">
            <span className={`block text-[#f5f1ed]/70 ${KICKER}`}>Entrepreneurial business architecture.</span>{" "}
            <span className="mt-5 block font-serif text-6xl font-normal italic leading-none tracking-tight md:text-8xl lg:text-9xl">Thinking</span>
          </h1>
          <p className="max-w-md leading-relaxed text-[#f5f1ed]/80 lg:pb-3">
            How we find the right business for an entrepreneur, test whether the idea has a real chance, work out how the business should work, and make it exist.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <article className="relative pt-12 lg:col-span-7 lg:border-r lg:border-[#f5f1ed]/20 lg:pr-14">
            <span aria-hidden="true" className="pointer-events-none absolute -top-2 right-0 select-none font-serif text-[9rem] leading-none tabular-nums text-[#f5f1ed]/[0.07] md:text-[15rem] lg:right-8">
              {feature.number}
            </span>
            <Link href={feature.href} className={`group relative block pb-14 ${LIGHT_FOCUS}`}>
              <span aria-hidden="true" className="block h-2.5 w-24 bg-[#6b1f1f]" />
              <p className={`mt-24 text-[#f5f1ed]/70 md:mt-36 ${KICKER}`}>{feature.category} · No. {feature.number}</p>
              <h2 className="mt-6 font-serif text-4xl leading-[1.07] tracking-tight underline-offset-8 group-hover:underline group-hover:decoration-1 md:text-6xl">{feature.title}</h2>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#f5f1ed]/80">{feature.standfirst}</p>
              <p className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-3">
                <span className={KICKER}>Read the essay <span aria-hidden="true">→</span></span>
                <span className="text-xs text-[#f5f1ed]/65">{feature.date}</span>
              </p>
            </Link>
          </article>

          <div className="border-t border-[#f5f1ed]/20 pt-10 lg:col-span-5 lg:border-t-0 lg:pl-12 lg:pt-12">
            <CollectionIndex id="thinking-index" label="All pieces" noun="pieces" items={items} tone="dark" />
          </div>
        </div>

        <p className="mt-14 border-t border-[#f5f1ed]/25 pt-7 font-serif text-xl leading-relaxed text-[#f5f1ed]/90 md:text-2xl">
          Have a different perspective or a question?{" "}
          <a href="#ask" data-ask="perspective" className={`inline-block italic text-[#f5f1ed] underline decoration-1 underline-offset-8 hover:decoration-2 ${LIGHT_FOCUS}`}>Let&apos;s hear it.</a>
        </p>
      </div>
    </section>
  );
}
