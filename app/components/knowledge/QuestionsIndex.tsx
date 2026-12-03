import Link from "next/link";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import CollectionIndex from "./CollectionIndex";
import { FOCUS, GUTTER, KICKER, MEASURE, PAPER } from "./surface";

/**
 * A featured question in full, beside the index of every question. Nothing here assumes a set of categories or tags: the index takes a
 * plain list, so a later phase can narrow or regroup that list without changing the composition.
 */
export default function QuestionsIndex() {
  const lead = ANSWERS.find((answer) => answer.featured) ?? ANSWERS[0];
  const description = STATIC_DISCOVERY_RECORDS.find((record) => record.href === lead.href)?.description;
  const items = ANSWERS.map((answer) => ({ href: answer.href, number: answer.number, title: answer.title, meta: answer.date, lead: answer === lead }));

  return (
    <section id="questions" aria-labelledby="questions-heading" className={`scroll-mt-16 border-t border-[#1a1816]/15 bg-[#ffffff] py-16 md:py-24 lg:py-28 ${GUTTER}`}>
      <div className={MEASURE}>
        <header className="flex flex-col gap-y-6 pb-10 md:flex-row md:items-end md:justify-between md:gap-x-12 md:pb-14">
          <div>
            <p className={`text-[#6b1f1f] ${KICKER}`}>01 — Questions &amp; Answers</p>
            <h2 id="questions-heading" className="mt-6 max-w-2xl font-serif text-4xl leading-[1.06] tracking-tight md:text-5xl lg:text-6xl">Questions worth answering properly.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-[#1a1816]/70">Clear answers about building, testing and architecting businesses.</p>
          </div>
          <Link href="/answers" className={`shrink-0 self-start border-b-2 border-[#6b1f1f] pb-1 text-[#6b1f1f] md:self-auto ${KICKER} ${FOCUS}`}>
            All {ANSWERS.length} questions <span aria-hidden="true">→</span>
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-y-14 lg:grid-cols-12 lg:gap-x-12">
          <article className="relative overflow-hidden bg-[#f5f1ed] lg:col-span-7" style={PAPER}>
            <span aria-hidden="true" className="absolute left-0 top-0 h-10 w-10 border-l-2 border-t-2 border-[#6b1f1f]" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-8 right-2 select-none font-serif text-[9rem] leading-none tabular-nums text-[#6b1f1f]/[0.08] md:text-[15rem]">{lead.number}</span>
            <Link href={lead.href} className={`group relative flex h-full flex-col justify-between gap-16 p-7 pb-24 md:p-12 md:pb-32 ${FOCUS}`}>
              <p className={`text-[#1a1816]/65 ${KICKER}`}>{lead === ANSWERS[0] ? "Latest" : "Featured"} · No. {lead.number} · {lead.date}</p>
              <div>
                <h3 className="max-w-3xl font-serif text-[2.1rem] leading-[1.08] tracking-tight transition-[color] group-hover:text-[#6b1f1f] md:text-6xl">{lead.title}</h3>
                {description && <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#1a1816]/75">{description}</p>}
                <span className={`mt-9 inline-block border-b-2 border-[#6b1f1f] pb-1 text-[#6b1f1f] ${KICKER}`}>Read the answer <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          </article>

          <div className="lg:col-span-5">
            <CollectionIndex id="question-index" label="All questions" noun="questions" items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
