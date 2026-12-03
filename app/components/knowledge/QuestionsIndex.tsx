import Link from "next/link";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import { FOCUS, GUTTER, KICKER, MEASURE } from "./surface";

const LISTED = 7;
// The middle column may shrink below its content, so whatever is later set under a title wraps inside it.
const COLUMNS = "grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[4.5rem_minmax(0,1fr)_10rem] md:gap-x-6";

/** The newest question in full, then a ledger of the ones before it. Nothing here assumes a set of categories or tags: none, one or many can follow a title. */
export default function QuestionsIndex() {
  const [lead, ...earlier] = ANSWERS;
  const description = STATIC_DISCOVERY_RECORDS.find((record) => record.href === lead.href)?.description;
  const listed = earlier.slice(0, LISTED);

  return (
    <section id="questions" aria-labelledby="questions-heading" className={`scroll-mt-16 border-t border-[#1a1816]/15 bg-[#ffffff] py-16 md:py-24 lg:py-28 ${GUTTER}`}>
      <div className={`grid grid-cols-1 gap-y-14 lg:grid-cols-12 lg:gap-x-12 ${MEASURE}`}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className={`text-[#6b1f1f] ${KICKER}`}>01 — Questions &amp; Answers</p>
            <h2 id="questions-heading" className="mt-7 max-w-md font-serif text-4xl leading-[1.06] tracking-tight md:text-5xl">Questions worth answering properly.</h2>
            <p className="mt-6 max-w-sm leading-relaxed text-[#1a1816]/70">Clear answers about building, testing and architecting businesses.</p>
            <Link href="/answers" className={`mt-9 inline-block border-b-2 border-[#6b1f1f] pb-1 text-[#6b1f1f] ${KICKER} ${FOCUS}`}>
              All {ANSWERS.length} questions <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8">
          <article>
            <Link href={lead.href} className={`group block ${FOCUS}`}>
              <p className={`text-[#1a1816]/60 ${KICKER}`}>Latest · No. {lead.number} · {lead.date}</p>
              <h3 className="mt-6 max-w-3xl font-serif text-[2.1rem] leading-[1.08] tracking-tight transition-[color] group-hover:text-[#6b1f1f] md:text-6xl">{lead.title}</h3>
              {description && <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#1a1816]/70">{description}</p>}
              <span className={`mt-8 inline-block text-[#6b1f1f] ${KICKER}`}>Read the answer <span aria-hidden="true">→</span></span>
            </Link>
          </article>

          <div className="mt-16 md:mt-20">
            <div aria-hidden="true" className={`border-b border-[#1a1816] pb-3 text-[#1a1816]/60 ${COLUMNS} ${KICKER}`}>
              <span>No.</span>
              <span>Earlier questions</span>
              <span className="hidden text-right md:block">Newest first</span>
            </div>
            <ol aria-label="Earlier questions, newest first">
              {listed.map((answer) => (
                <li key={answer.href} className="border-b border-[#1a1816]/12">
                  <Link href={answer.href} className={`group items-baseline py-6 ${COLUMNS} ${FOCUS}`}>
                    <span aria-hidden="true" className="text-sm tabular-nums text-[#6b1f1f]">{answer.number}</span>
                    <span className="font-serif text-xl leading-snug transition-[color] group-hover:text-[#6b1f1f] md:text-2xl">{answer.title}</span>
                    <span className="col-start-2 mt-2 text-xs text-[#1a1816]/60 md:col-start-auto md:mt-0 md:text-right">{answer.date}</span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-[#1a1816]/70">
              <Link href="/answers" className={`border-b border-[#1a1816]/40 pb-0.5 transition-[color] hover:text-[#6b1f1f] ${FOCUS}`}>
                {earlier.length - listed.length} more in the full index
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
