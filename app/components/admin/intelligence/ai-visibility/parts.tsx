import type { ReactNode } from "react";
import type { SourceMeta } from "@/app/lib/intelligence/ai-visibility";
import { ExplorePanel } from "./Explore";

/** Text-labelled status chips. Colour never carries the meaning alone. */
const TONES = {
  live: "border-[#2f5d3a]/50 bg-[#eef5ee] text-[#244a2e]",
  illustrative: "border-dashed border-[#8a5a00] bg-[#fff4d6] text-[#5e3d00]",
  unavailable: "border-dashed border-[#1a1816]/35 bg-white text-[#4a423c]",
  manual: "border-[#1a1816]/25 bg-white text-[#4a423c]",
  /** A real saved snapshot whose last reported day is old. Solid, never dashed: dashed means synthetic or unavailable. */
  stale: "border-[#8a5a00]/70 bg-[#fffaf0] text-[#5e3d00]",
} as const;
export type Tone = keyof typeof TONES;

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-block border px-2 py-1 text-[11px] font-semibold uppercase tracking-widest ${TONES[tone]}`}>{children}</span>;
}

/**
 * One of the four numbered sections of the AI Visibility panel, as a per-source disclosure panel. Collapsed by default:
 * the summary row stays calm (number, title, status) and everything the section used to show sits inside, unchanged.
 */
export function AiSection({ id, number, title, intro, badges, children }: { id: string; number: number; title: string; intro: string; badges: ReactNode; children: ReactNode }) {
  return (
    <ExplorePanel
      id={id}
      summary={
        <>
          <span className="min-w-0">
            <span className="flex items-baseline gap-4">
              <span aria-hidden="true" className="font-serif text-2xl text-[#6b1f1f]">{number}</span>
              <h2 id={`${id}-title`} className="font-serif text-2xl sm:text-3xl">{title}</h2>
            </span>
            <span className="mt-2 flex flex-wrap gap-2 pl-9">{badges}</span>
          </span>
          <span className="mt-1 flex shrink-0 items-center gap-2 text-xs uppercase tracking-widest text-[#6b1f1f]">
            <span className="group-open:hidden">Show details</span>
            <span className="hidden group-open:inline">Hide details</span>
            <span aria-hidden="true" className="inline-block text-base transition-transform group-open:rotate-180">⌄</span>
          </span>
        </>
      }
    >
      <p className="max-w-3xl text-sm text-[#1a1816]/65">{intro}</p>
      <div className="mt-5 space-y-6">{children}</div>
    </ExplorePanel>
  );
}

/** Source, last update and period: always visible in an open panel, whether or not data exists. Compact on purpose. */
export function SourceFacts({ meta, periodNote }: { meta: SourceMeta; periodNote?: string }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 border-t border-[#1a1816]/10 pt-4 text-sm sm:grid-cols-3">
      <div className="min-w-0">
        <dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Source</dt>
        <dd className="mt-1">{meta.source}</dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Last update</dt>
        <dd className="mt-1">{meta.last_update}</dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Period</dt>
        <dd className="mt-1">
          {meta.period}
          {periodNote ? <span className="mt-1 block text-xs text-[#5a5049]">{periodNote}</span> : null}
        </dd>
      </div>
    </dl>
  );
}

/**
 * Metric definitions and limitations, as a nested disclosure that starts closed. Nothing is removed: it is in the page,
 * keyboard operable, and one click away. The summary says what is inside so it is never mistaken for decoration.
 */
export function HowWeMeasure({ meta }: { meta: SourceMeta }) {
  return (
    <details className="group/how border border-[#1a1816]/12 bg-white/60 text-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#6b1f1f]">How we measure this</span>
          <span className="ml-3 hidden text-xs text-[#5a5049] sm:inline">Definitions and limitations</span>
        </span>
        <span aria-hidden="true" className="inline-block text-base text-[#6b1f1f] transition-transform group-open/how:rotate-180">⌄</span>
      </summary>
      <div className="grid gap-6 border-t border-[#1a1816]/10 p-4 lg:grid-cols-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[#5a5049]">Metric definitions</h4>
          <dl className="mt-2 space-y-2">
            {meta.definitions.map((d) => (
              <div key={d.term}>
                <dt className="inline font-semibold">{d.term}. </dt>
                <dd className="inline text-[#1a1816]/75">{d.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[#5a5049]">Limitations</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[#1a1816]/75">
            {meta.limitations.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </div>
    </details>
  );
}

/** A figure that is not available is labelled so; it is never rendered as a zero or a dash alone. */
export function Metric({ label, value, children }: { label: string; value: string | null; children?: ReactNode }) {
  return (
    <div className="min-w-0 border-t border-[#b19d90] pt-3">
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className={`my-1 tabular-nums ${value === null ? "py-2 text-xl text-[#4a423c]" : "font-serif text-4xl text-[#6b1f1f]"}`}>{value ?? "Unavailable"}</dd>
      {children ? <dd className="max-w-prose text-sm leading-relaxed text-[#5a5049]">{children}</dd> : null}
    </div>
  );
}

export function UnavailableState({ reason, toConnect, metrics, connectLabel = "What would connect it" }: { reason: string; toConnect: string[]; metrics: string[]; connectLabel?: string }) {
  return (
    <div className="border border-dashed border-[#1a1816]/25 bg-white/60 p-5">
      <p className="text-sm font-semibold uppercase tracking-widest text-[#1a1816]/70">Unavailable</p>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#1a1816]/70">{reason}</p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => <Metric key={m} label={m} value={null} />)}
      </dl>
      {toConnect.length ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#5a5049]">{connectLabel}</p>
          <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-5 text-sm text-[#1a1816]/70">{toConnect.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      ) : null}
    </div>
  );
}

export function IllustrativeNote({ children }: { children?: ReactNode }) {
  return (
    <p role="note" className="border border-dashed border-[#8a5a00] bg-[#fff4d6] px-4 py-3 text-sm text-[#5e3d00]">
      <strong className="font-semibold uppercase tracking-widest">Illustrative data.</strong>{" "}
      {children ?? "Synthetic figures that show the layout. They were not read from any platform and describe nothing real."}
    </p>
  );
}

export const weekLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
