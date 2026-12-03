import Link from "next/link";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import EntranceSearch from "./EntranceSearch";
import { FOCUS, GUTTER, KICKER, MEASURE, PAPER } from "./surface";

export const EXPERIENCES = [
  { href: "#questions", label: "Questions & Answers" },
  { href: "#thinking", label: "Thinking" },
  { href: "#pick-my-brain", label: "Pick My Brain" },
  { href: "#ask", label: "Ask a Question" },
];

const STATEMENT = ["Questions worth asking.", "Perspectives worth exploring.", "Knowledge worth building on."];

/** The first question and the first essay: where the body of work begins. Both are the oldest entries of the shared lists. */
const ORIGINS = [
  { kicker: "The first question", entry: ANSWERS[ANSWERS.length - 1] },
  { kicker: "The first argument", entry: THINKING_ARTICLES[THINKING_ARTICLES.length - 1] },
];

/** Construction drawing behind the headline: a compass arc, its axes and a dimension line. Decorative only. */
function Construction() {
  return (
    <svg aria-hidden="true" viewBox="0 0 520 420" fill="none" className="pointer-events-none absolute -right-10 top-0 hidden h-full w-auto text-[#1a1816] md:block">
      <g stroke="currentColor" strokeOpacity="0.16">
        <path d="M520 0A420 420 0 0 0 100 420M520 120A300 300 0 0 0 220 420" vectorEffect="non-scaling-stroke" />
        <path d="M520 420L308 208M100 420H520M470 0V420" vectorEffect="non-scaling-stroke" />
        <path d="M486 0V420M480 6l12-12M480 126l12-12M480 426l12-12" vectorEffect="non-scaling-stroke" />
      </g>
      <g stroke="#6b1f1f" strokeOpacity="0.7">
        <path d="M296 208h24M308 196v24" vectorEffect="non-scaling-stroke" />
        <circle cx="308" cy="208" r="5" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

export default function Entrance() {
  return (
    <section aria-labelledby="knowledge-heading" className="relative overflow-hidden bg-[#f5f1ed]" style={PAPER}>
      {/* Sheet header: what this is, and what is in it. */}
      <div className={`border-b border-[#1a1816]/15 ${GUTTER}`}>
        <div className={`flex flex-col gap-x-10 gap-y-1 py-3 lg:flex-row lg:items-center lg:justify-between ${MEASURE}`}>
          <p className={`py-1.5 text-[#6b1f1f] ${KICKER}`}>The Knowledge Hub</p>
          <nav aria-label="In the Knowledge Hub">
            <ol className="grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap sm:gap-x-8">
              {EXPERIENCES.map((item, index) => (
                <li key={item.href}>
                  <a href={item.href} className={`flex items-baseline gap-2 py-1.5 text-[13px] text-[#1a1816]/75 transition-[color] hover:text-[#6b1f1f] ${FOCUS}`}>
                    <span aria-hidden="true" className="text-[10px] tabular-nums text-[#6b1f1f]">0{index + 1}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      <div className={`relative ${GUTTER}`}>
        <div className={`relative ${MEASURE}`}>
          <div className="relative pb-8 pt-8 md:pb-14 md:pt-16">
            <Construction />
            <h1 id="knowledge-heading" className="relative text-[clamp(2.6rem,7.8vw,6.75rem)] font-medium uppercase leading-[0.94] tracking-[-0.025em]">
              <span className="block text-balance">Before you build,</span>{" "}
              <span className="mt-2 block text-balance text-[#6b1f1f] md:mt-3 lg:pl-[16.666%]">consider this.</span>
            </h1>
          </div>
        </div>
      </div>

      <div className={`border-t border-[#1a1816]/15 ${GUTTER}`}>
        <div className={`grid grid-cols-1 lg:grid-cols-12 ${MEASURE}`}>
          <p className="py-6 font-serif text-lg leading-[1.55] min-[375px]:text-xl md:py-11 md:text-2xl lg:col-span-5 lg:border-r lg:border-[#1a1816]/15 lg:pr-8 lg:text-[1.35rem] xl:col-span-4 xl:pr-10 xl:text-2xl">
            {STATEMENT.map((line) => (
              <span key={line} className="block">{line} </span>
            ))}
          </p>
          <div className="border-t border-[#1a1816]/15 py-7 md:py-11 lg:col-span-7 lg:border-t-0 lg:pl-12 xl:col-span-8">
            <EntranceSearch />
          </div>
        </div>
      </div>

      <div className={`border-t border-[#1a1816] ${GUTTER}`}>
        <ul className={`grid grid-cols-1 md:grid-cols-2 ${MEASURE}`}>
          {ORIGINS.map(({ kicker, entry }, index) => (
            <li key={entry.href} className={index ? "border-t border-[#1a1816]/15 md:border-l md:border-t-0 md:pl-12" : "md:pr-12"}>
              <Link href={entry.href} className={`group block h-full py-6 md:py-8 ${FOCUS}`}>
                <span className={`flex items-center gap-3 text-[#6b1f1f] ${KICKER}`}>
                  <span aria-hidden="true" className="h-px w-8 bg-[#6b1f1f]" />
                  {kicker}
                </span>
                <span className="mt-3 block font-serif text-2xl leading-snug transition-[color] group-hover:text-[#6b1f1f] md:text-3xl">{entry.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
