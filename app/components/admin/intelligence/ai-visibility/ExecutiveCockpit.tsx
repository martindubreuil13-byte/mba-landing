import Link from "next/link";
import type { ExecutiveCard, ExecutiveModel } from "@/app/lib/intelligence/executive-summary";
import { ExploreLink } from "./Explore";
import { Badge, type Tone } from "./parts";

/**
 * The default screen of AI Visibility: one headline, four calm cards, what the evidence says and what to do next.
 * Everything here comes from the presentation model. Charts, tables, questions, definitions and limitations live in the
 * collapsed per-source panels below, unchanged.
 */

const CARD_TONE: Record<ExecutiveCard["state"], { chip: Tone; frame: string }> = {
  measured: { chip: "live", frame: "border-[#1a1816]/12 border-t-2 border-t-[#6b1f1f] bg-[#fffdf8]" },
  illustrative: { chip: "illustrative", frame: "border-dashed border-[#8a5a00]/60 bg-[#fffdf8]" },
  snapshot: { chip: "manual", frame: "border-[#1a1816]/12 border-t-2 border-t-[#6b1f1f] bg-[#fffdf8]" },
  pulled: { chip: "live", frame: "border-[#1a1816]/12 border-t-2 border-t-[#6b1f1f] bg-[#fffdf8]" },
  none_reported: { chip: "manual", frame: "border-dashed border-[#1a1816]/25 bg-white/50" },
  stale: { chip: "stale", frame: "border-[#8a5a00]/50 border-t-2 border-t-[#8a5a00] bg-[#fffdf8]" },
  error: { chip: "unavailable", frame: "border-dashed border-[#1a1816]/25 bg-white/50" },
  not_connected: { chip: "unavailable", frame: "border-dashed border-[#1a1816]/25 bg-white/50" },
  no_history: { chip: "unavailable", frame: "border-dashed border-[#1a1816]/25 bg-white/50" },
};

/** A small line of real values on a scale that starts at zero. Drawn only from supported data, with a text alternative. */
export function Sparkline({ points, label, caption }: { points: number[]; label: string; caption: string }) {
  const max = Math.max(...points);
  const step = 100 / (points.length - 1);
  const line = points.map((n, i) => `${(i * step).toFixed(2)},${(28 - (n / max) * 26).toFixed(2)}`).join(" ");
  return (
    <figure className="mt-5">
      <svg role="img" aria-label={`${label}. ${points.length} points, peak ${Math.round(max)}.`} viewBox="0 0 100 30" preserveAspectRatio="none" className="block h-10 w-full overflow-visible border-b border-[#b19d90]">
        <polyline points={line} fill="none" stroke="#6b1f1f" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-1.5 text-[11px] text-[#5a5049]">{caption}</figcaption>
    </figure>
  );
}

function SourceCard({ card }: { card: ExecutiveCard }) {
  const tone = CARD_TONE[card.state];
  const muted = card.state === "not_connected" || card.state === "no_history" || card.state === "error";
  return (
    <article aria-labelledby={`card-${card.id}`} className={`flex h-full flex-col border p-5 sm:p-7 ${tone.frame}`}>
      <header className="flex items-start justify-between gap-3">
        <h3 id={`card-${card.id}`} className="min-w-0 text-xs font-semibold uppercase tracking-[0.14em] text-[#5a5049]">{card.title}</h3>
        <Badge tone={tone.chip}>{muted ? "Unavailable" : card.statusLabel}</Badge>
      </header>

      {card.metric ? (
        <p className="mt-5 font-serif text-5xl tabular-nums leading-none text-[#6b1f1f] sm:text-6xl">{card.metric.value}</p>
      ) : (
        <p className="mt-5 font-serif text-3xl leading-tight text-[#4a423c]">{card.statusLabel}</p>
      )}
      {card.metric ? <p className="mt-2 text-sm text-[#1a1816]/80">{card.metric.unit}</p> : null}
      <p className="mt-3 text-sm leading-relaxed text-[#5a5049]">{card.note}</p>
      {card.secondary ? <p className="mt-1 text-sm leading-relaxed text-[#5a5049]">{card.secondary}</p> : null}

      {card.change ? (
        <p className="mt-4 text-sm font-medium text-[#1a1816]/85">
          <span aria-hidden="true" className="mr-1.5 text-[#6b1f1f]">{card.change.direction === "up" ? "▲" : card.change.direction === "down" ? "▼" : "●"}</span>
          {card.change.text}
        </p>
      ) : null}
      {card.spark ? <Sparkline {...card.spark} /> : null}

      <div className="mt-auto pt-6">
        <p className="mb-3 text-[11px] uppercase tracking-widest text-[#5a5049]">{card.period}</p>
        <ExploreLink id={card.id} className="inline-block border-b border-[#6b1f1f] pb-0.5 text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]">
          Explore details<span className="sr-only"> for {card.title}</span> <span aria-hidden="true">→</span>
        </ExploreLink>
      </div>
    </article>
  );
}

export function ExecutiveCockpit({ model }: { model: ExecutiveModel }) {
  return (
    <>
      <section aria-labelledby="exec-headline">
        <p className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#5a5049]">
          <span aria-hidden="true" className="flex gap-1">
            {Array.from({ length: model.total }, (_, i) => <span key={i} className={`h-2 w-5 ${i < model.connected ? "bg-[#6b1f1f]" : "border border-[#1a1816]/30"}`} />)}
          </span>
          {model.progress}
        </p>
        <h2 id="exec-headline" className="mt-3 max-w-4xl font-serif text-3xl leading-[1.1] tracking-tight sm:mt-4 sm:text-5xl">{model.headline}</h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#1a1816]/70 sm:mt-3 sm:text-lg">{model.subline}</p>
      </section>

      <ol aria-label="The four sources" className="mt-5 grid gap-5 sm:mt-7 sm:grid-cols-2 xl:grid-cols-4">
        {model.cards.map((card) => <li key={card.id}><SourceCard card={card} /></li>)}
      </ol>

      <div className="mt-14 grid gap-10 border-t border-[#b19d90] pt-10 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="tells-us">
          <h2 id="tells-us" className="font-serif text-3xl">What this tells us</h2>
          <ul className="mt-5 space-y-4 text-base leading-relaxed text-[#1a1816]/80">
            {model.insights.map((t) => <li key={t} className="border-l-2 border-[#6b1f1f]/40 pl-4">{t}</li>)}
          </ul>
        </section>
        <section aria-labelledby="next-steps">
          <h2 id="next-steps" className="font-serif text-3xl">Suggested next steps</h2>
          <ol className="mt-5 space-y-5">
            {model.nextSteps.map((s, i) => (
              <li key={s.text} className="flex gap-4">
                <span aria-hidden="true" className="font-serif text-2xl leading-none text-[#6b1f1f]">{i + 1}</span>
                <span className="text-base leading-relaxed text-[#1a1816]/80">
                  {s.text}{" "}
                  {s.href.startsWith("#")
                    ? <ExploreLink id={s.href.slice(1)} className="whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4">{s.action} →</ExploreLink>
                    : <Link href={s.href} className="whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4">{s.action} →</Link>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
