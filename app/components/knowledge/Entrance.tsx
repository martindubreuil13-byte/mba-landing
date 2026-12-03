import Link from "next/link";
import PickMyBrain from "@/app/components/PickMyBrain";
import { OpeningDrafting, PortalDrafting } from "./Drafting";
import { PAPER } from "./surface";

const STATEMENT = ["Questions worth asking.", "Perspectives worth exploring.", "Knowledge worth building on."];

// The two titles differ on purpose: structured knowledge stands upright, exploration leans.
const QUESTIONS_TITLE = "text-[2.375rem] leading-[1.04] tracking-[-0.015em] lg:text-[clamp(2.5rem,min(3.4vw,5.6svh),3rem)]";
const THINKING_TITLE = "text-[3.5rem] italic leading-[1.04] tracking-[-0.02em] md:text-[3.25rem] lg:text-[clamp(3.625rem,min(5vw,8.5svh),4.5rem)]";

/** The two places to read. Each has its own page. */
const PORTALS = [
  {
    href: "/answers", id: "portal-answers", number: "01", verb: "Explore", title: ["Questions &", "Answers"], titleClass: QUESTIONS_TITLE,
    line: "Real business questions. Considered answers.", action: "Explore the questions", surface: "bg-[#6b1f1f]", motif: "compass", delay: "[--kh-delay:340ms]",
  },
  {
    href: "/thinking", id: "portal-thinking", number: "02", verb: "Discover", title: ["Thinking."], titleClass: THINKING_TITLE,
    line: "Different perspectives. New possibilities.", action: "Explore the ideas", surface: "bg-[#1a1816]", motif: "diagonals", delay: "[--kh-delay:420ms]",
  },
] as const;

/**
 * The Knowledge Hub: the entrance, not a long page. A headline on an ivory drawing sheet, two portals to read in, and a line for those who
 * already know what they are after. It fills the window so that the footer follows the composition, and grows only when a search brings something back.
 */
export default function Entrance() {
  return (
    <section aria-labelledby="knowledge-heading" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-[#f5f1ed] px-6 py-12 max-[359px]:px-4 md:px-12 md:py-16 lg:py-[clamp(1.25rem,3.6svh,3.5rem)]" style={PAPER}>
      <OpeningDrafting />
      <div className="mx-auto w-full max-w-[72rem]">
        <header className="text-center">
          <p className="kh-rise pl-[0.34em] text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6b1f1f]">The Knowledge Hub</p>
          <h1 id="knowledge-heading" className="mt-6 font-serif text-[clamp(2.2rem,11.4vw,3.6rem)] leading-[1.02] tracking-[-0.025em] md:text-[clamp(3.6rem,min(6.7vw,10.8svh),6rem)] lg:mt-[clamp(1rem,2.8svh,1.75rem)]">
            <span className="kh-rise block text-balance [--kh-delay:80ms]">Before you build,</span>{" "}
            <span className="kh-rise block text-balance text-[1.05em] italic text-[#6b1f1f] [--kh-delay:160ms]">consider this.</span>
          </h1>
          <p className="kh-rise mt-8 flex flex-col items-center gap-1.5 font-serif text-lg leading-snug text-[#1a1816]/80 [--kh-delay:260ms] lg:mt-[clamp(1.25rem,3.4svh,2.25rem)] lg:flex-row lg:justify-center lg:gap-0 lg:text-[1.1rem]">
            {STATEMENT.map((line) => (
              <span key={line} className="block lg:border-l lg:border-[#6f655d]/40 lg:px-8 lg:first:border-l-0">{line} </span>
            ))}
          </p>
        </header>

        <nav aria-label="In the Knowledge Hub" className="mt-10 md:mt-12 lg:mt-[clamp(1.75rem,5svh,3.25rem)]">
          <ul className="grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4">
            {PORTALS.map((portal) => (
              <li key={portal.href} className={`kh-rise flex ${portal.delay}`}>
                <Link
                  href={portal.href}
                  aria-labelledby={`${portal.id}-title`}
                  aria-describedby={`${portal.id}-line`}
                  className={`group relative isolate flex min-h-[17rem] w-full flex-col overflow-hidden px-6 py-7 text-[#f5f1ed] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#6b1f1f] max-[359px]:px-5 md:px-8 md:py-8 lg:min-h-[clamp(14.75rem,31svh,17.5rem)] lg:px-10 lg:py-[clamp(1.5rem,3.4svh,2rem)] ${portal.surface}`}
                >
                  <PortalDrafting motif={portal.motif} />
                  <span aria-hidden="true" className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#f5f1ed]/80">
                    {portal.number} / {portal.verb}
                  </span>
                  <span className="mt-auto block pt-6 lg:pt-4">
                    <h2 id={`${portal.id}-title`} className={`font-serif ${portal.titleClass}`}>
                      {portal.title.map((part) => (
                        <span key={part} className="block">{part} </span>
                      ))}
                    </h2>
                    <span id={`${portal.id}-line`} className="mt-3 block text-[0.95rem] leading-relaxed text-[#f5f1ed]/80">{portal.line}</span>
                  </span>
                  <span className="mt-6 flex items-end justify-between gap-4 lg:mt-[clamp(1rem,2.8svh,1.5rem)]">
                    <span aria-hidden="true" className="border-b border-transparent pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] transition-[border-color] duration-300 group-hover:border-[#f5f1ed]/60 group-focus-visible:border-[#f5f1ed]/60 motion-reduce:transition-none min-[390px]:tracking-[0.26em]">
                      {portal.action}
                    </span>
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1" className="mb-1 h-6 w-6 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-focus-visible:-translate-y-1 group-focus-visible:translate-x-1 motion-reduce:transition-none">
                      <path d="M3 17L17 3M7 3h10v10" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="kh-rise [--kh-delay:480ms]">
          <PickMyBrain variant="hub" />
        </div>
      </div>
    </section>
  );
}
