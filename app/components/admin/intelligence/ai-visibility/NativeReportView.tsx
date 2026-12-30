import { BarList, ComparisonBar, DayBars, Panel, ReportTable } from "@/app/components/admin/intelligence/parts";
import type { BingAiData, GoogleAiData, SectionState } from "@/app/lib/intelligence/ai-visibility";
import { formatPercent, type Coverage } from "@/app/lib/intelligence/native-reports-model";
import { GOOGLE_SNAPSHOT_PAGE } from "@/app/lib/intelligence/google-ai-section";
import type { PullView } from "@/app/lib/intelligence/google-pull-model";
import Link from "next/link";
import { SnapshotBreakdowns, SnapshotProvenance, SnapshotStale, ZeroAsExported } from "./GoogleSnapshotView";
import { HowWeMeasure, IllustrativeNote, Metric, SourceFacts, UnavailableState } from "./parts";

const PERIOD_NOTE = "The date range selector above applies to AI referrals only. This period is fixed by the export.";
const num = (n: number) => n.toLocaleString("en-CA");

function DaysReported({ coverage, pulled }: { coverage: Coverage | null; pulled?: boolean }) {
  if (!coverage) return <Metric label="Days reported" value={null} />;
  if (pulled) {
    const none = coverage.missing_days.length;
    return (
      <Metric label="Days reported" value={`${coverage.days_with_data} of ${coverage.days_in_period}`}>
        {none ? `${none} ${none === 1 ? "day has" : "days have"} none reported: no figure, not a zero.` : "Every day in the period is present."}
      </Metric>
    );
  }
  return (
    <Metric label="Days reported" value={`${coverage.days_with_data} of ${coverage.days_in_period}`}>
      {coverage.missing_days.length
        ? <>Not reported: {coverage.missing_days.join(", ")}. Shown as missing, never as zero.</>
        : "Every day in the period is present."}
    </Metric>
  );
}

const pageCell = "min-w-48 max-w-md py-3 pr-4 font-normal [overflow-wrap:anywhere]";

/** The measured part of the Google section. Also used by the import preview, so a preview matches what the panel would show. */
export function GoogleFigures({ data, pulled }: { data: GoogleAiData; pulled?: boolean }) {
  const { summary: s, days, pages } = data;
  const peak = Math.max(1, ...pages.map((p) => p.impressions));
  return (
    <>
      <dl className="grid gap-5 bg-[#faf5eb] p-5 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="AI impressions" value={num(s.impressions)}>Part of Web search impressions. Never add it to them.</Metric>
        <Metric label="AI clicks" value={num(s.clicks)}>Part of Web search clicks. Not extra traffic, and not the same as AI referral sessions.</Metric>
        <Metric label="CTR" value={s.ctr === null ? null : formatPercent(s.ctr)}>Clicks ÷ impressions, calculated here.</Metric>
        <DaysReported coverage={s.coverage} pulled={pulled} />
      </dl>
      {data.warnings.length ? <ul className="list-disc space-y-1 pl-5 text-sm text-[#5e3d00]">{data.warnings.map((w) => <li key={w}>{w}</li>)}</ul> : null}
      <Panel nested title="Impressions by day" note="Days that were not reported are left out, not drawn as zero."><DayBars points={days.map((d) => ({ day: d.day, n: d.impressions }))} label="Google AI impressions" /></Panel>
      <Panel nested title="Clicks by day"><DayBars points={days.map((d) => ({ day: d.day, n: d.clicks }))} label="Google AI clicks" /></Panel>
      {pages.length ? (
        <Panel nested title="Pages shown in Google AI results" note="From the Pages tab, a separate export: its rows are not guaranteed to add up to the daily totals.">
          <ReportTable label="Google AI pages">
            <table className="w-full min-w-[560px] text-left text-sm tabular-nums">
              <caption className="sr-only">Pages by Google AI impressions, clicks and click-through rate</caption>
              <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th scope="col" className="py-2 pr-4 font-normal">Page</th><th scope="col" className="pr-4 text-right font-normal">Impressions</th><th scope="col" className="pr-4 text-right font-normal">Clicks</th><th scope="col" className="text-right font-normal">CTR</th></tr></thead>
              <tbody>
                {[...pages].sort((a, b) => b.impressions - a.impressions).map((p) => (
                  <tr key={p.page} className="border-t border-[#1a1816]/10">
                    <th scope="row" className={pageCell}>{p.page}<ComparisonBar value={p.impressions} max={peak} /></th>
                    <td className="pr-4 text-right">{num(p.impressions)}</td>
                    <td className="pr-4 text-right">{num(p.clicks)}</td>
                    <td className="text-right">{p.impressions > 0 ? formatPercent(p.clicks / p.impressions) : "Unavailable"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ReportTable>
        </Panel>
      ) : null}
    </>
  );
}

export function BingFigures({ data }: { data: BingAiData }) {
  const { summary: s, days, pages } = data;
  const total = pages.reduce((a, p) => a + p.citations, 0);
  return (
    <>
      <dl className="grid gap-5 bg-[#faf5eb] p-5 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="AI citations" value={num(s.citations)}>Times a page was shown as a source. Not visits, and never converted into visits.</Metric>
        <Metric label="Average cited pages per day" value={s.avg_cited_pages_per_day === null ? null : s.avg_cited_pages_per_day.toFixed(1)}>Averaged over days that report a figure.</Metric>
        <DaysReported coverage={s.coverage} />
      </dl>
      {data.warnings.length ? <ul className="list-disc space-y-1 pl-5 text-sm text-[#5e3d00]">{data.warnings.map((w) => <li key={w}>{w}</li>)}</ul> : null}
      <Panel nested title="Citations by day" note="A day the platform reports as 0 is a real zero. A day it did not report is left out."><DayBars points={days.map((d) => ({ day: d.day, n: d.citations }))} label="Bing AI citations" /></Panel>
      {pages.length ? (
        <Panel nested title="Cited pages" note="From the page-level export. Shares are of the citations listed here.">
          <BarList wrap total={total} rows={[...pages].sort((a, b) => b.citations - a.citations).map((p) => ({ key: p.page, value: p.citations }))} />
        </Panel>
      ) : null}
    </>
  );
}

function Note({ children }: { children: string }) {
  return <p role="note" className="border border-[#8a5a00]/60 bg-[#fffaf0] px-4 py-3 text-sm text-[#5e3d00]">{children}</p>;
}

const dataPageLink = (label: string) => (
  <p className="text-sm"><Link href={GOOGLE_SNAPSHOT_PAGE} className="font-semibold uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4">{label} →</Link></p>
);

export function GoogleReportView({ state }: { state: SectionState<GoogleAiData> }) {
  if (state.status === "unavailable" && state.kind === "none_reported") {
    return (
      <>
        {state.note ? <Note>{state.note}</Note> : null}
        <p className="border border-dashed border-[#1a1816]/25 bg-white/60 p-5 text-sm">{state.reason}</p>
        {dataPageLink("Open Google data")}
        <SourceFacts meta={state.meta} />
        <HowWeMeasure meta={state.meta} />
      </>
    );
  }
  if (state.status === "unavailable") {
    const failed = state.kind === "read_failed";
    return (
      <>
        {state.note ? <Note>{state.note}</Note> : null}
        <UnavailableState reason={state.reason} toConnect={state.to_connect} metrics={["AI impressions", "AI clicks", "CTR", "Days reported"]} connectLabel={failed ? "What to try" : "What would connect it"} />
        {failed ? null : dataPageLink("Save a Google export or set up a pull")}
        <SourceFacts meta={state.meta} periodNote={PERIOD_NOTE} />
        <HowWeMeasure meta={state.meta} />
      </>
    );
  }
  const info = state.snapshot;
  const pull = state.pull;
  if (pull) {
    return (
      <>
        {state.note ? <Note>{state.note}</Note> : null}
        {pull.freshness?.stale ? <Note>{`Stale: the last reported day is ${pull.through}, ${pull.freshness.days_old} days ago. The figures are real but old.`}</Note> : null}
        <GoogleFigures data={state.data} pulled />
        <PulledWeb pull={pull} />
        <SourceFacts meta={state.meta} periodNote="Fixed by the last pull. The date range selector above applies to AI referrals only." />
        {dataPageLink("Pull again")}
        <HowWeMeasure meta={state.meta} />
      </>
    );
  }
  return (
    <>
      {state.illustrative ? <IllustrativeNote /> : null}
      {state.note ? <Note>{state.note}</Note> : null}
      {info?.freshness.stale ? <SnapshotStale info={info} /> : null}
      <GoogleFigures data={state.data} />
      {info ? <ZeroAsExported missingDays={state.data.summary.coverage?.missing_days.length ?? 0} /> : null}
      {info ? <SnapshotBreakdowns info={info} /> : null}
      <SourceFacts meta={state.meta} periodNote={info ? "Fixed by the saved export. The date range selector above applies to AI referrals only." : PERIOD_NOTE} />
      {info ? <SnapshotProvenance info={info} /> : null}
      <HowWeMeasure meta={state.meta} />
    </>
  );
}

/** Ordinary Web beside AI, for scale. AI is part of it: the two are never added, and no share or score is derived. */
function PulledWeb({ pull }: { pull: PullView }) {
  const { web } = pull;
  const notes = [
    pull.ai_without_web.length ? `${pull.ai_without_web.length} AI-reported day(s) have no Web row, so the subset check could not be made for them.` : null,
    pull.kept_from_earlier ? `${pull.kept_from_earlier} stored figure(s) were not returned by the latest pull; the earlier values are kept.` : null,
  ].filter(Boolean);
  return (
    <Panel nested title="Ordinary Web search, same period" note="All Web search results, including the AI features above. Shown for scale: never add the two.">
      <dl className="grid gap-5 sm:grid-cols-3">
        <Metric label="Web impressions" value={web.days.length ? num(web.impressions) : null} />
        <Metric label="Web clicks" value={web.days.length ? num(web.clicks) : null} />
        <Metric label="Web days reported" value={`${web.days.length} of ${web.days_expected}`} />
      </dl>
      {notes.map((n) => <p key={n} className="mt-3 text-xs text-[#5a5049]">{n}</p>)}
    </Panel>
  );
}

export function BingReportView({ state }: { state: SectionState<BingAiData> }) {
  return (
    <>
      {state.status === "unavailable" ? (
        <UnavailableState reason={state.reason} toConnect={state.to_connect} metrics={["AI citations", "Average cited pages per day", "Days reported"]} />
      ) : (
        <>
          {state.illustrative ? <IllustrativeNote /> : null}
          <BingFigures data={state.data} />
        </>
      )}
      <SourceFacts meta={state.meta} periodNote={PERIOD_NOTE} />
      <HowWeMeasure meta={state.meta} />
    </>
  );
}
