import Link from "next/link";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { GUTTER, KICKER, MEASURE } from "./surface";

const SUPPORTING = 4;
const LIGHT_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5f1ed]";

/** A magazine spread: the piece marked as featured in the shared list leads, with the newest others beside it. */
export default function ThinkingSpread() {
  const feature = THINKING_ARTICLES.find((article) => article.featured) ?? THINKING_ARTICLES[0];
  const supporting = THINKING_ARTICLES.filter((article) => article !== feature).slice(0, SUPPORTING);

  return (
    <section id="thinking" aria-labelledby="thinking-heading" className={`scroll-mt-16 overflow-hidden bg-[#1a1816] py-16 text-[#f5f1ed] md:py-24 lg:py-28 ${GUTTER}`}>
      <div className={MEASURE}>
        <header className="flex flex-col gap-y-6 border-b border-[#f5f1ed]/25 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className={`text-[#f5f1ed]/70 ${KICKER}`}>02 — Entrepreneurial business architecture</p>
            <h2 id="thinking-heading" className="mt-5 font-serif text-6xl italic leading-none tracking-tight md:text-8xl lg:text-9xl">Thinking</h2>
          </div>
          <Link href="/thinking" className={`self-start border-b-2 border-[#f5f1ed] pb-1 md:self-auto ${KICKER} ${LIGHT_FOCUS}`}>
            All {THINKING_ARTICLES.length} pieces <span aria-hidden="true">→</span>
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <article className="relative pt-12 lg:col-span-7 lg:border-r lg:border-[#f5f1ed]/20 lg:pr-14">
            <span aria-hidden="true" className="pointer-events-none absolute -top-2 right-0 select-none font-serif text-[9rem] leading-none tabular-nums text-[#f5f1ed]/[0.07] md:text-[15rem] lg:right-8">
              {feature.number}
            </span>
            <Link href={feature.href} className={`group relative block pb-14 ${LIGHT_FOCUS}`}>
              <span aria-hidden="true" className="block h-2.5 w-24 bg-[#6b1f1f]" />
              <p className={`mt-24 text-[#f5f1ed]/70 md:mt-36 ${KICKER}`}>{feature.category} · No. {feature.number}</p>
              <h3 className="mt-6 font-serif text-4xl leading-[1.07] tracking-tight underline-offset-8 group-hover:underline group-hover:decoration-1 md:text-6xl">{feature.title}</h3>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#f5f1ed]/80">{feature.standfirst}</p>
              <p className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-3">
                <span className={KICKER}>Read the essay <span aria-hidden="true">→</span></span>
                <span className="text-xs text-[#f5f1ed]/65">{feature.date}</span>
              </p>
            </Link>
          </article>

          <ul className="border-t border-[#f5f1ed]/20 lg:col-span-5 lg:border-t-0 lg:pl-12 lg:pt-6">
            {supporting.map((article) => (
              <li key={article.href} className="border-b border-[#f5f1ed]/20 last:border-b-0">
                <Link href={article.href} className={`group block py-9 ${LIGHT_FOCUS}`}>
                  <p className={`text-[#f5f1ed]/65 ${KICKER}`}>{article.category} · No. {article.number}</p>
                  <h3 className="mt-4 font-serif text-2xl leading-snug underline-offset-4 group-hover:underline group-hover:decoration-1 md:text-3xl">{article.title}</h3>
                  <p className="mt-3 text-xs text-[#f5f1ed]/65">{article.date}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
