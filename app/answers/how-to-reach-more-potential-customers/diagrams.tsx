import type { ReactNode } from "react";
import { DISTRIBUTION, FRAMEWORK, JOURNEY } from "./content";

/**
 * Intellectual diagrams: small, server-rendered HTML and CSS (one SVG of fine lines), in the site's own type, oxblood and hairlines.
 * Every meaningful word is real text in an ordered list, so the diagram reads the same to a screen reader or a crawler as to the eye.
 * Purely decorative geometry (arrows, spines, circles) is aria-hidden. Kept beside the article for now; lift DiagramFigure when a second article needs it.
 */

const INK = "#1a1816";
const OXBLOOD = "#6b1f1f";

export function DiagramFigure({ children, caption, labelledBy }: { children: ReactNode; caption: ReactNode; labelledBy?: string }) {
  return (
    <figure aria-labelledby={labelledBy} className="my-14 border-y border-[#1a1816]/15">
      <div className="py-8 md:py-10">{children}</div>
      <figcaption className="border-t border-[#1a1816]/15 py-4 text-sm md:text-[0.9375rem] italic leading-relaxed text-[#1a1816]/75">{caption}</figcaption>
    </figure>
  );
}

/** A fine arrow: right on a wide screen, down when stacked. */
function Arrow({ platform = false }: { platform?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-6 w-6 shrink-0 rotate-90 md:rotate-0 ${platform ? "text-[#6b1f1f]" : "text-[#1a1816]/45"}`} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h17M14 6l6 6-6 6" />
    </svg>
  );
}

/** Diagram 01: the evolution of distribution. The platform's steps are drawn in oxblood: it becomes the intermediary that decides. */
export function DistributionDiagram() {
  return (
    <DiagramFigure caption={DISTRIBUTION.caption}>
      <div className="space-y-10 md:space-y-12">
        {DISTRIBUTION.models.map((model, m) => (
          <div key={m} className="space-y-5">
            <p className="text-[1rem] md:text-[1.0625rem] leading-snug italic text-[#1a1816]/85">{model.intro}</p>
            <ol className="flex flex-col items-stretch gap-3 md:flex-row md:items-stretch md:gap-3">
              {model.steps.map((step, i) => {
                const platform = (model.platform as readonly number[]).includes(i);
                const next = (model.platform as readonly number[]).includes(i + 1);
                return (
                  <li key={step} className="flex flex-col items-center gap-3 md:flex-1 md:flex-row md:gap-3">
                    <span className={`flex w-full flex-1 items-center justify-center border px-4 py-4 text-center text-[1.0625rem] leading-snug md:min-h-[5.25rem] ${platform ? "border-[#6b1f1f] bg-[#6b1f1f]/[0.05] text-[#6b1f1f] font-medium" : "border-[#1a1816]/35 text-[#1a1816]"}`}>{step}</span>
                    {i < model.steps.length - 1 && <Arrow platform={platform || next} />}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </DiagramFigure>
  );
}

/** Diagram 02: the architecture of connected touchpoints. A spine joins the touchpoints; the dashed double arrow says people move both ways. */
export function JourneyDiagram() {
  const last = JOURNEY.steps.length - 1;
  return (
    <DiagramFigure caption={JOURNEY.caption}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute right-0 top-3 bottom-3 hidden w-6 md:block">
          <svg aria-hidden="true" viewBox="0 0 24 100" preserveAspectRatio="none" className="h-full w-full" fill="none" stroke={OXBLOOD} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
            <path d="M12 6v88" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
            <path d="M6 12l6-6 6 6M6 88l6 6 6-6" vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
        <ol className="relative md:mr-14">
          <span aria-hidden="true" className="absolute left-[0.6875rem] top-4 bottom-4 w-px bg-[#1a1816]/30" />
          {JOURNEY.steps.map((step, i) => (
            <li key={step.channel} className="relative pl-12 py-3.5 md:flex md:items-baseline md:gap-6">
              <span aria-hidden="true" className={`absolute left-0 top-[1.4rem] md:top-[1.3rem] h-[1.4375rem] w-[1.4375rem] rounded-full border ${i === last ? "border-[#6b1f1f] bg-[#6b1f1f]" : "border-[#1a1816]/50 bg-white"}`} />
              <span className={`block text-[1.25rem] md:text-[1.375rem] leading-snug ${i === last ? "font-medium text-[#6b1f1f]" : "text-[#1a1816]"} md:w-[17rem] md:shrink-0`}>{step.channel}</span>
              {step.function && (
                <>
                  <span aria-hidden="true" className="hidden md:block md:flex-1 border-b border-dotted border-[#1a1816]/35 translate-y-[-0.35rem]" />
                  <span className="block text-[0.8125rem] md:text-sm font-semibold uppercase tracking-widest text-[#6b1f1f] mt-1 md:mt-0">{step.function}</span>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </DiagramFigure>
  );
}

/**
 * Diagram 03: The Three Dimensions of Reach. Three equal circles at the corners of a triangle, joined to one centre: complementary, with no
 * overlap, order or proportion implied. The geometry is aria-hidden; the list below it is the full, visible text of the framework.
 */
const CIRCLES = [
  { x: 50, y: 19 },
  { x: 21.5, y: 66 },
  { x: 78.5, y: 66 },
] as const;
const CENTRE = { x: 50, y: 50.3 };

export function ReachFrameworkDiagram() {
  return (
    <DiagramFigure
      labelledBy="reach-framework-heading"
      caption={FRAMEWORK.caption}
    >
      <div aria-hidden="true" className="relative mx-auto w-full max-w-[32rem]" style={{ aspectRatio: "100 / 90" }}>
        <svg aria-hidden="true" viewBox="0 0 100 90" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
          {CIRCLES.map((c, i) => {
            const n = CIRCLES[(i + 1) % 3];
            return <line key={`e${i}`} x1={c.x} y1={c.y} x2={n.x} y2={n.y} stroke={INK} strokeOpacity="0.28" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
          })}
          {CIRCLES.map((c, i) => <line key={`s${i}`} x1={c.x} y1={c.y} x2={CENTRE.x} y2={CENTRE.y} stroke={OXBLOOD} strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          {CIRCLES.map((c, i) => <circle key={`c${i}`} cx={c.x} cy={c.y} r="17" fill="#fff" stroke={INK} strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          <circle cx={CENTRE.x} cy={CENTRE.y} r="9.5" fill="#fff" stroke={OXBLOOD} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {FRAMEWORK.dimensions.map((d, i) => (
          <div key={d.number} className="absolute flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center" style={{ left: `${CIRCLES[i].x}%`, top: `${CIRCLES[i].y / 0.9}%` }}>
            <span className="text-[1.5rem] sm:text-[1.625rem] font-normal leading-none text-[#6b1f1f]">{d.number}</span>
            <span className="mt-1.5 hidden sm:block text-[0.9375rem] md:text-base leading-snug text-[#1a1816]">{d.name}</span>
          </div>
        ))}
        <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6b1f1f] sm:hidden" style={{ left: `${CENTRE.x}%`, top: `${CENTRE.y / 0.9}%` }} />
        <div className="absolute hidden sm:flex w-[17%] -translate-x-1/2 -translate-y-1/2 items-center justify-center text-center" style={{ left: `${CENTRE.x}%`, top: `${CENTRE.y / 0.9}%` }}>
          <span className="text-[0.8125rem] md:text-sm font-semibold leading-tight text-[#6b1f1f]">{FRAMEWORK.outcome}</span>
        </div>
      </div>

      <ol className="mt-10 grid border-t border-[#1a1816]/15 lg:grid-cols-3 lg:divide-x divide-[#1a1816]/15">
        {FRAMEWORK.dimensions.map((d) => (
          <li key={d.number} className="space-y-3 border-t border-[#1a1816]/15 py-7 first:border-t-0 lg:border-t-0 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <p className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[#6b1f1f]">Dimension {d.number}</p>
            <h4 className="text-[1.375rem] font-medium leading-snug text-[#1a1816]">{d.name}</h4>
            <p className="text-[1.0625rem] italic leading-snug text-[#1a1816]/85">{d.question}</p>
            <ul className="space-y-1 text-[1.0625rem] leading-relaxed text-[#1a1816]/85">
              {d.considerations.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-1 border-t border-[#1a1816]/15 pt-6 sm:flex-row sm:items-baseline sm:gap-4">
        <p className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[#1a1816]/70">{FRAMEWORK.outcomeLabel}</p>
        <p className="text-[1.5rem] font-normal text-[#6b1f1f]">{FRAMEWORK.outcome}</p>
      </div>
    </DiagramFigure>
  );
}
