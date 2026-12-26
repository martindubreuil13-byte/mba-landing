import { Panel, ReportTable } from "@/app/components/admin/intelligence/parts";
import type { MonitoringHistory, MonitoringState } from "@/app/lib/intelligence/ai-visibility";
import { cell, rateText, weeklyPlanSize, type KindSummary, type MonitoringQuestion, type Observation, type QuestionKind } from "@/app/lib/intelligence/answer-monitoring-model";
import { HowWeMeasure, IllustrativeNote, SourceFacts, UnavailableState, weekLabel } from "./parts";

const KIND_COPY: Record<QuestionKind, { title: string; note: string }> = {
  unbranded: {
    title: "Unbranded questions",
    note: "Nobody names the business. Does an assistant bring it up anyway? These are the figures that say something about discoverability.",
  },
  branded: {
    title: "Branded questions",
    note: "The business or Martin is named. These show whether assistants describe the business accurately, not whether it is discovered. Kept apart so they cannot flatter the unbranded figures.",
  },
};

function QuestionSet({ state }: { state: MonitoringState }) {
  const { plan } = state;
  const size = weeklyPlanSize(plan.questions, plan.platforms);
  return (
    <Panel nested title="Fixed question set" note={`Version ${plan.version}. ${plan.status}. ${plan.cadence}. Platforms: ${plan.platforms.join(", ")}. One complete weekly assessment is ${size.total} responses: ${size.unbranded} unbranded and ${size.branded} branded. Questions use the Phase 01 query library IDs and change only with a version bump.`}>
      <ReportTable label="Fixed monitoring question set">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">The fixed question set, branded and unbranded</caption>
          <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th scope="col" className="py-2 pr-4 font-normal">ID</th><th scope="col" className="pr-4 font-normal">Kind</th><th scope="col" className="pr-4 font-normal">Intent</th><th scope="col" className="font-normal">Question</th></tr></thead>
          <tbody>
            {plan.questions.map((q) => (
              <tr key={q.id} className="border-t border-[#1a1816]/10"><th scope="row" className="py-2 pr-4 font-medium tabular-nums">{q.id}</th><td className="pr-4 capitalize">{q.kind}</td><td className="pr-4">{q.intent}</td><td>{q.text}</td></tr>
            ))}
          </tbody>
        </table>
      </ReportTable>
    </Panel>
  );
}

function WeeklyTable({ summary }: { summary: KindSummary }) {
  const copy = KIND_COPY[summary.kind];
  const weeks = [...summary.weeks].reverse(); // newest first
  return (
    <Panel nested title={`${copy.title} (${summary.question_count})`} note={copy.note}>
      <ReportTable label={`${copy.title}, weekly history`}>
        <table className="w-full min-w-[640px] text-left text-sm tabular-nums">
          <caption className="sr-only">{copy.title} by week: answers recorded, mentioned, cited, recommended and competitors named</caption>
          <thead className="text-xs uppercase tracking-widest text-[#5a5049]">
            <tr>
              <th scope="col" className="py-2 pr-4 font-normal">Week of</th>
              <th scope="col" className="pr-4 text-right font-normal">Answers recorded</th>
              <th scope="col" className="pr-4 text-right font-normal">Mentioned</th>
              <th scope="col" className="pr-4 text-right font-normal">Cited</th>
              <th scope="col" className="pr-4 text-right font-normal">Recommended</th>
              <th scope="col" className="font-normal">Competitors named</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) =>
              w.state === "not_run" ? (
                <tr key={w.week} className="border-t border-[#1a1816]/10 text-[#5a5049]">
                  <th scope="row" className="py-3 pr-4 font-medium">{weekLabel(w.week)}</th>
                  <td colSpan={5} className="italic">Not run. No figures exist for this week; this is not a zero.</td>
                </tr>
              ) : (
                <tr key={w.week} className="border-t border-[#1a1816]/10 align-top">
                  <th scope="row" className="py-3 pr-4 text-left font-medium">{weekLabel(w.week)}</th>
                  <td className="py-3 pr-4 text-right">{w.recorded} of {w.expected}{w.state === "partial" ? <span className="block text-xs text-[#5e3d00]">Partial week</span> : null}</td>
                  <td className="py-3 pr-4 text-right">{rateText(w.mentioned)}</td>
                  <td className="py-3 pr-4 text-right">{rateText(w.cited)}</td>
                  <td className="py-3 pr-4 text-right">{rateText(w.recommended)}</td>
                  <td className="min-w-40 py-3">{w.competitors.length ? w.competitors.map((c) => `${c.name} (${c.answers})`).join(", ") : "None named"}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </ReportTable>
      <p className="mt-3 text-xs text-[#5a5049]">
        Each rate is the answers that were yes ÷ the answers assessed. An answer left unassessed is not counted as no. Competitor counts are the number of recorded answers that named them.
      </p>
      {summary.competitors.length ? (
        <p className="mt-3 text-sm text-[#1a1816]/75">
          <span className="font-semibold">Across the whole period, of {summary.recorded_total} recorded answers: </span>
          {summary.competitors.map((c) => `${c.name} (${c.answers})`).join(", ")}.
        </p>
      ) : (
        <p className="mt-3 text-sm text-[#1a1816]/75">No competitor was named in the {summary.recorded_total} recorded answers across the period.</p>
      )}
    </Panel>
  );
}

function describe(o: Observation | null): string {
  if (!o || !o.ran) return "Not run";
  const hits = [o.mentioned && "Mentioned", o.cited && "Cited", o.recommended && "Recommended"].filter(Boolean) as string[];
  const parts = [hits.length ? hits.join(" · ") : "None of the three"];
  if (o.recommended === null) parts.push("recommendation not assessed");
  if (o.competitors.length) parts.push(`${o.competitors.length} competitor${o.competitors.length === 1 ? "" : "s"} named`);
  return parts.join("; ");
}

function LatestRun({ plan, questions, history }: { plan: MonitoringState["plan"]; questions: MonitoringQuestion[]; history: MonitoringHistory }) {
  const lastRan = [...history.weeks].reverse().find((w) => history.observations.some((o) => o.week === w && o.ran));
  if (!lastRan) return null;
  return (
    <Panel nested title={`Latest run by question: week of ${weekLabel(lastRan)}`} note="What each platform said to each question in the most recent week that was run. One answer each.">
      <div role="region" aria-label="Latest weekly run by question and platform" tabIndex={0} className="min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:outline-[#6b1f1f]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Latest run: for each question and platform, whether the business was mentioned, cited or recommended</caption>
          <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th scope="col" className="py-2 pr-4 font-normal">Question</th>{plan.platforms.map((p) => <th key={p} scope="col" className="pr-4 font-normal">{p}</th>)}</tr></thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.id} className="border-t border-[#1a1816]/10 align-top">
                <th scope="row" className="min-w-48 py-3 pr-4 font-normal"><span className="tabular-nums font-medium">{q.id}</span> <span className="text-xs uppercase tracking-widest text-[#5a5049]">{q.kind}</span><span className="block">{q.text}</span></th>
                {plan.platforms.map((p) => <td key={p} className="min-w-36 pr-4 text-[#1a1816]/80">{describe(cell(history.observations, lastRan, q.id, p))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function AnswerMonitoringView({ state }: { state: MonitoringState }) {
  const h = state.history;
  return (
    <>
      {!h ? (
        <>
          <UnavailableState reason={state.reason ?? "No weekly history exists."} toConnect={state.to_connect} metrics={["Mentioned", "Cited", "Recommended", "Competitors named"]} />
          <QuestionSet state={state} />
        </>
      ) : (
        <>
          {h.illustrative ? <IllustrativeNote>Synthetic weekly answers with fictional competitor names. Nothing was asked of any assistant.</IllustrativeNote> : null}
          <WeeklyTable summary={h.data.summary.unbranded} />
          <WeeklyTable summary={h.data.summary.branded} />
          <LatestRun plan={state.plan} questions={state.plan.questions} history={h.data} />
          <QuestionSet state={state} />
        </>
      )}
      <SourceFacts meta={state.meta} periodNote="The date range selector above applies to AI referrals only. Weeks start on Monday." />
      <HowWeMeasure meta={state.meta} />
    </>
  );
}
