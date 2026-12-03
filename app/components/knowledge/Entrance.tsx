import { ANSWERS } from "@/app/lib/knowledge/answers";
import { TERRITORIES } from "@/app/lib/knowledge/atlas";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import AtlasIndex from "./AtlasIndex";
import AtlasPlan from "./AtlasPlan";
import { FOCUS, GUTTER, KICKER, MEASURE, PAPER } from "./surface";

export const EXPERIENCES = [
  { href: "#questions", label: "Questions & Answers" },
  { href: "#thinking", label: "Thinking" },
  { href: "#pick-my-brain", label: "Pick My Brain" },
  { href: "#ask", label: "Ask a Question" },
];

const STATEMENT = ["Questions worth asking.", "Perspectives worth exploring.", "Knowledge worth building on."];

const heading = (
  <h1 id="knowledge-heading" className="relative pb-8 pt-9 text-[clamp(2.6rem,7.8vw,4.5rem)] font-medium uppercase leading-[0.94] tracking-[-0.025em] lg:pb-4 lg:pt-10 lg:text-[clamp(3.25rem,5.4vw,5.25rem)]">
    <span className="block text-balance motion-safe:animate-[fadeInUp_900ms_ease-out_both]">Before you build,</span>{" "}
    <span className="mt-2 block text-balance text-[#6b1f1f] motion-safe:animate-[fadeInUp_900ms_ease-out_180ms_both] md:mt-3 lg:pl-[12%]">consider this.</span>
  </h1>
);

const statement = (
  <p className="py-6 font-serif text-lg leading-[1.55] min-[375px]:text-xl md:py-9 md:text-2xl lg:border-b lg:border-[#1a1816]/15 lg:pb-7 lg:pl-8 lg:pt-11 lg:text-[1.2rem] xl:pl-10 xl:text-2xl">
    {STATEMENT.map((line) => (
      <span key={line} className="block">{line} </span>
    ))}
  </p>
);

/** The opening of the hub: one drawing sheet that holds the headline and the Knowledge Atlas, and leads down into the collection. */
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

      <div className={GUTTER}>
        <div className={MEASURE}>
          <AtlasPlan heading={heading} statement={statement} />
          <div className="border-t border-[#1a1816]/15 pb-10 pt-8 lg:hidden">
            <AtlasIndex />
          </div>
        </div>
      </div>

      {/* The drawing's title block, and the way on into the collection. */}
      <div className={`border-t border-[#1a1816] ${GUTTER}`}>
        <div className={`flex flex-col gap-x-10 gap-y-3 py-5 sm:flex-row sm:items-center sm:justify-between ${MEASURE}`}>
          <p className="text-xs text-[#1a1816]/70">
            Knowledge Atlas, provisional edition · {TERRITORIES.length} territories · {ANSWERS.length} questions · {THINKING_ARTICLES.length} perspectives
          </p>
          <a href="#questions" className={`self-start border-b-2 border-[#6b1f1f] pb-1 text-[#6b1f1f] sm:self-auto ${KICKER} ${FOCUS}`}>
            Walk the whole collection <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
