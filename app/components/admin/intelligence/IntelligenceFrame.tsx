import Link from "next/link";
import AdminShell from "@/app/components/admin/AdminShell";
import { PRESET_LABELS, RANGE_PRESETS, isoDay, type ResolvedRange } from "@/app/lib/intelligence/ranges";

import { reportFilters, reportHref, type ReportParams } from "./report-links";
import ScrollActiveTab from "./ScrollActiveTab";

const TABS = [
  { key: "overview", label: "Overview", href: "/admin/intelligence" },
  { key: "traffic", label: "Traffic", href: "/admin/intelligence/traffic" },
  { key: "content", label: "Content", href: "/admin/intelligence/content" },
  { key: "journeys", label: "Journeys", href: "/admin/intelligence/journeys" },
  { key: "conversions", label: "Conversions", href: "/admin/intelligence/conversions" },
  { key: "ai", label: "AI Visibility", href: "/admin/intelligence/ai-visibility" },
] as const;
export type IntelligenceTab = (typeof TABS)[number]["key"];

/** Shared chrome for every Website Intelligence view: title, view tabs, date range, collection status. */
export default function IntelligenceFrame({
  active,
  range,
  collectionStart,
  children,
  params = {},
  variant = "default",
}: {
  active: IntelligenceTab;
  range: ResolvedRange;
  collectionStart: string | null;
  children: React.ReactNode;
  params?: ReportParams;
  /** "executive" is an opt-in, calmer header and compact date controls. Every other page keeps "default". */
  variant?: "default" | "executive";
}) {
  const base = TABS.find((t) => t.key === active)!.href;
  const executive = variant === "executive";
  const last = isoDay(new Date(range.to.getTime() - 86_400_000));
  return (
    <AdminShell>
      {executive ? (
        <header className="mb-4 border-t-4 border-[#6b1f1f] bg-[#faf5eb] px-4 py-3 text-[#1a1816] sm:mb-6 sm:px-10 sm:py-8">
          <p className="hidden text-xs uppercase tracking-[0.25em] text-[#6b1f1f] sm:block">Website Intelligence</p>
          <h1 className="font-serif text-3xl tracking-tight sm:mt-2 sm:text-5xl">{TABS.find((t) => t.key === active)!.label}</h1>
          <p className="mt-2 hidden max-w-2xl text-base text-[#5a5049] sm:block">How visible the business is to people who use AI assistants.</p>
        </header>
      ) : (
      <header className="mb-7 border-t-4 border-[#6b1f1f] bg-[#faf5eb] px-5 py-6 text-[#1a1816] sm:px-8 sm:py-8">
        <p className="text-xs uppercase tracking-[0.25em] text-[#6b1f1f]">Website Intelligence</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">{TABS.find((t) => t.key === active)!.label}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5a5049]">
          First-party, cookieless measurement of this website. Counts are anonymous per-tab sessions, not people, and all days are UTC.{" "}
          {collectionStart ? `Collection began ${isoDay(new Date(collectionStart))}.` : "No data has been collected yet."}
        </p>
      </header>
      )}

      <nav aria-label="Website Intelligence views" className={executive ? "mb-4 flex gap-x-6 overflow-x-auto whitespace-nowrap border-b border-[#1a1816]/10 [scrollbar-width:none] sm:mb-6 sm:flex-wrap sm:gap-y-2 sm:overflow-visible" : "mb-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#1a1816]/10"}>
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={reportHref(t.href, params, range)}
            aria-current={t.key === active ? "page" : undefined}
            className={`-mb-px border-b-2 pb-3 text-sm tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] ${
              t.key === active ? "border-[#6b1f1f] font-semibold text-[#6b1f1f]" : "border-transparent text-[#1a1816]/60 hover:text-[#1a1816]"
            }`}
          >
            {t.label}
          </Link>
        ))}
        {executive ? <ScrollActiveTab /> : null}
      </nav>

      {executive ? (
        <div className="mb-5 sm:mb-8">
          <details className="group relative sm:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border border-[#1a1816]/15 bg-white px-3 py-2.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] [&::-webkit-details-marker]:hidden">
              <span><span className="uppercase tracking-widest text-[#5a5049]">Period </span><strong className="font-semibold">{range.label}</strong><span className="ml-2 text-[#5a5049]">{isoDay(range.from)} to {last}</span></span>
              <span aria-hidden="true" className="inline-block text-base text-[#6b1f1f] transition-transform group-open:rotate-180">⌄</span>
            </summary>
            <div className="space-y-4 border border-t-0 border-[#1a1816]/15 bg-white p-3">
              <div role="group" aria-label="Date range" className="grid grid-cols-2 gap-2">
                {RANGE_PRESETS.map((p) => (
                  <Link
                    key={p}
                    href={reportHref(base, params, p)}
                    aria-current={range.key === p ? "true" : undefined}
                    className={`border px-3 py-2 text-center text-[11px] uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] ${range.key === p ? "border-[#6b1f1f] bg-[#6b1f1f] text-white" : "border-[#1a1816]/15 text-[#1a1816]/75"}`}
                  >
                    {PRESET_LABELS[p]}
                  </Link>
                ))}
              </div>
              <details open={range.key === "custom" ? true : undefined}>
                <summary className="cursor-pointer list-none text-[11px] uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] [&::-webkit-details-marker]:hidden">Custom range</summary>
                <form action={base} className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                  {[...reportFilters(params)].map(([name, value], index) => (
                    <input key={`m-${name}-${index}`} type="hidden" name={name} value={value} />
                  ))}
                  <label className="text-xs uppercase tracking-widest text-[#5a5049]">
                    From
                    <input type="date" name="from" defaultValue={range.key === "custom" ? isoDay(range.from) : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
                  </label>
                  <label className="text-xs uppercase tracking-widest text-[#5a5049]">
                    To
                    <input type="date" name="to" defaultValue={range.key === "custom" ? last : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
                  </label>
                  <button className="border border-[#1a1816]/15 bg-white px-3 py-2 text-xs uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]">Apply</button>
                </form>
              </details>
              <p className="border-t border-[#1a1816]/10 pt-3 text-xs leading-relaxed text-[#5a5049]">
                Compared with the preceding {range.days} {range.days === 1 ? "day" : "days"}.
                {range.includesToday ? " The current day is still in progress, so recent comparisons run low." : ""} Counts are anonymous per-tab sessions, not people, and all days are UTC.{" "}
                {collectionStart ? `Collection began ${isoDay(new Date(collectionStart))}.` : "No data has been collected yet."}
              </p>
            </div>
          </details>

          <div className="hidden sm:block">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="inline-flex flex-wrap border border-[#1a1816]/15 bg-white" role="group" aria-label="Date range">
                {RANGE_PRESETS.map((p) => (
                  <Link
                    key={p}
                    href={reportHref(base, params, p)}
                    aria-current={range.key === p ? "true" : undefined}
                    className={`px-3 py-2 text-[11px] uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] ${
                      range.key === p ? "bg-[#6b1f1f] text-white" : "text-[#1a1816]/70 hover:bg-[#faf5eb]"
                    }`}
                  >
                    {PRESET_LABELS[p]}
                  </Link>
                ))}
              </div>
              <details className="group" open={range.key === "custom" ? true : undefined}>
                <summary className="cursor-pointer list-none text-[11px] uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] [&::-webkit-details-marker]:hidden">Custom dates</summary>
                <form action={base} className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                  {[...reportFilters(params)].map(([name, value], index) => (
                    <input key={`${name}-${index}`} type="hidden" name={name} value={value} />
                  ))}
                  <label className="text-xs uppercase tracking-widest text-[#5a5049]">
                    From
                    <input type="date" name="from" defaultValue={range.key === "custom" ? isoDay(range.from) : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
                  </label>
                  <label className="text-xs uppercase tracking-widest text-[#5a5049]">
                    To
                    <input type="date" name="to" defaultValue={range.key === "custom" ? last : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
                  </label>
                  <button className={`border px-3 py-2 text-xs uppercase tracking-widest ${range.key === "custom" ? "border-[#6b1f1f] bg-[#6b1f1f] text-white" : "border-[#1a1816]/15 bg-white hover:border-[#1a1816]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]"}`}>Apply</button>
                </form>
              </details>
            </div>
            <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#5a5049]">
              Showing <strong className="font-semibold text-[#1a1816]/70">{range.label}</strong> ({isoDay(range.from)} to {last}), compared with the preceding {range.days} {range.days === 1 ? "day" : "days"}.
              {range.includesToday ? " The current day is still in progress, so recent comparisons run low." : ""} Counts are anonymous per-tab sessions, not people, and all days are UTC.{" "}
              {collectionStart ? `Collection began ${isoDay(new Date(collectionStart))}.` : "No data has been collected yet."}
            </p>
          </div>
        </div>
      ) : (
      <>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Date range">
          {RANGE_PRESETS.map((p) => (
            <Link
              key={p}
              href={reportHref(base, params, p)}
              aria-current={range.key === p ? "true" : undefined}
              className={`border px-3 py-2 text-xs uppercase tracking-widest ${
                range.key === p ? "border-[#6b1f1f] bg-[#6b1f1f] text-white" : "border-[#1a1816]/15 bg-white text-[#1a1816]/70 hover:border-[#1a1816]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]"
              }`}
            >
              {PRESET_LABELS[p]}
            </Link>
          ))}
        </div>
        <form action={base} className="flex flex-wrap items-end gap-2 text-sm">
          {[...reportFilters(params)].map(([name, value], index) => (
            <input key={`${name}-${index}`} type="hidden" name={name} value={value} />
          ))}
          <label className="text-xs uppercase tracking-widest text-[#5a5049]">
            From
            <input type="date" name="from" defaultValue={range.key === "custom" ? isoDay(range.from) : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
          </label>
          <label className="text-xs uppercase tracking-widest text-[#5a5049]">
            To
            <input type="date" name="to" defaultValue={range.key === "custom" ? isoDay(new Date(range.to.getTime() - 86_400_000)) : ""} required className="mt-1 block border border-[#1a1816]/15 bg-white px-2 py-2 text-sm normal-case tracking-normal" />
          </label>
          <button className={`border px-3 py-2 text-xs uppercase tracking-widest ${range.key === "custom" ? "border-[#6b1f1f] bg-[#6b1f1f] text-white" : "border-[#1a1816]/15 bg-white hover:border-[#1a1816]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]"}`}>
            Custom
          </button>
        </form>
      </div>

      <p className="mb-6 text-xs text-[#5a5049]">
        Showing <strong className="font-semibold text-[#1a1816]/70">{range.label}</strong> ({isoDay(range.from)} to {isoDay(new Date(range.to.getTime() - 86_400_000))}), compared with the preceding {range.days}{" "}
        {range.days === 1 ? "day" : "days"}.{range.includesToday ? " The current day is still in progress, so recent comparisons run low." : ""}
      </p>
      </>
      )}
      {children}
    </AdminShell>
  );
}
