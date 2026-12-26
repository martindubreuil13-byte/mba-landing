import { MetricSummary } from "@/app/components/admin/intelligence/EditorialReport";
import { BarList, ComparisonBar, DayBars, Empty, Panel, ReportTable } from "@/app/components/admin/intelligence/parts";
import type { AiReferrals } from "@/app/lib/intelligence/reports";
import type { SourceMeta } from "@/app/lib/intelligence/ai-visibility";
import { formatDuration, formatRate } from "@/app/lib/intelligence/ranges";
import { HowWeMeasure, SourceFacts } from "./parts";

export const REFERRALS_DEFINITIONS = [
  { term: "AI referral session", text: "A session whose referrer or UTM source identifies a known AI assistant." },
  { term: "Engaged", text: "10 or more seconds, 2 or more pages, or a confirmed lead." },
  { term: "Confirmed lead", text: "A lead confirmed by the server inside an AI referral session. An association, not proof of cause." },
];
export const REFERRALS_LIMITATIONS = [
  "A floor, not a total: many assistants and apps send no referrer, and those visits are counted as direct.",
  "Google AI Overview and AI Mode clicks look like ordinary Google visits and cannot be separated here. Section 2 reports them from Google itself.",
  "Sessions are anonymous per-tab sessions, not people. Days are UTC.",
  "Classification uses the editable domain list below; stored sessions keep the classification they were given.",
];

export function referralsMeta(period: string, collectionStart: string | null): SourceMeta {
  return {
    source: "Website Intelligence: this site's own first-party, cookieless analytics",
    last_update: collectionStart ? `Live. Read on every page load; collection began ${collectionStart}.` : "Live. No data has been collected yet.",
    period,
    definitions: REFERRALS_DEFINITIONS,
    limitations: REFERRALS_LIMITATIONS,
  };
}

type Domain = { domain: string; platform: string; active: boolean; note: string | null };

/** The existing AI referral traffic report, moved here unchanged apart from the shared source strip. */
export function AiReferralsSection({ c, p, domains, meta }: { c: AiReferrals; p: AiReferrals; domains: Domain[]; meta: SourceMeta }) {
  const aiEngaged = c.platforms.reduce((a, x) => a + x.engaged, 0);
  const aiConverting = c.platforms.reduce((a, x) => a + x.conversions, 0);
  const assistantPeak = Math.max(0, ...c.platforms.map((assistant) => assistant.sessions));
  const aiMs = c.platforms.reduce((a, x) => a + x.engaged_ms, 0);
  return (
    <>
      <dl className="grid gap-5 bg-[#faf5eb] p-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummary label="AI referral sessions" value={String(c.ai_sessions)} current={c.ai_sessions} previous={p.ai_sessions}>Sessions whose referrer or UTM identifies a known AI assistant.</MetricSummary>
        <MetricSummary label="Share of sessions" value={formatRate(c.ai_sessions, c.total_sessions)}>A floor: many assistants and apps send no referrer, and those visits appear as direct.</MetricSummary>
        <MetricSummary label="Engaged" value={formatRate(aiEngaged, c.ai_sessions)}>Of AI referral sessions: 10+ s, 2+ pages, or a confirmed lead.</MetricSummary>
        <MetricSummary label="Confirmed leads" value={String(aiConverting)}>Server-confirmed leads in AI referral sessions (association, not proof of cause).</MetricSummary>
      </dl>
      <SourceFacts meta={meta} periodNote="Follows the date range selector above." />
      <HowWeMeasure meta={meta} />

      {c.ai_sessions === 0 ? (
        <Empty>No sessions arrived from an identifiable AI assistant in this range. That does not mean none were influenced by one: many assistants strip referrers, and those visits are counted as direct / unknown.</Empty>
      ) : (
        <>
          <Panel nested title="Referral trend" note="AI referral sessions per day, UTC."><DayBars points={c.trend} label="AI referral sessions" /></Panel>
          <Panel nested title="By assistant" note="Platform is taken from the referrer host or UTM source. Bars compare session counts with the largest assistant shown.">
            <ReportTable label="Assistant referral comparison">
              <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
                <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th className="py-2 pr-4 font-normal">Assistant</th><th className="pr-4 text-right font-normal">Sessions</th><th className="pr-4 text-right font-normal">Engaged</th><th className="pr-4 text-right font-normal">Avg time</th><th className="text-right font-normal">Leads</th></tr></thead>
                <tbody>{c.platforms.map((x) => (
                  <tr key={x.key} className="border-t border-[#1a1816]/10"><th scope="row" className="min-w-36 py-3 pr-4 font-medium">{x.key}<ComparisonBar value={x.sessions} max={assistantPeak} /></th><td className="pr-4 text-right">{x.sessions}</td><td className="pr-4 text-right">{formatRate(x.engaged, x.sessions)}</td><td className="pr-4 text-right">{formatDuration(x.engaged_ms / Math.max(x.sessions, 1))}</td><td className="text-right">{x.conversions}</td></tr>
                ))}</tbody>
              </table>
            </ReportTable>
            <p className="mt-3 text-xs text-[#5a5049]">Overall average time in AI referral sessions: {formatDuration(aiMs / Math.max(c.ai_sessions, 1))}.</p>
          </Panel>
          <div className="space-y-6">
            <Panel nested title="Landing pages from AI referrals"><BarList wrap total={c.ai_sessions} rows={c.landing.map((l) => ({ key: l.key, value: l.sessions, sub: l.conversions ? `${l.conversions} with a confirmed lead` : undefined }))} /></Panel>
          </div>
          <Panel nested title="Classification evidence" note="Exactly what each classification was based on.">
            <ul className="space-y-1 text-sm">{c.evidence.map((e, i) => <li key={i} className="flex justify-between gap-3"><span>{e.platform} <span className="text-xs text-[#5a5049]">· {e.evidence ?? "—"}</span></span><span className="tabular-nums text-[#1a1816]/70">{e.sessions}</span></li>)}</ul>
          </Panel>
        </>
      )}

      <Panel nested title="Known AI referral domains" note="Editable list used to classify referrers (table wi_ai_referral_domains). A change applies to new sessions within about 5 minutes; stored sessions keep their original classification and raw referrer.">
        <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {domains.map((d) => <li key={d.domain} className={d.active ? "" : "text-[#5a5049] line-through"}>{d.domain} <span className="text-xs text-[#5a5049]">→ {d.platform}</span></li>)}
        </ul>
      </Panel>
    </>
  );
}
