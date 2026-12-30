import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/app/lib/supabase/admin-session";
import { getAiReferrals, getCollectionStart } from "@/app/lib/intelligence/reports";
import { getAiDomains, listResults } from "@/app/lib/intelligence/benchmarks";
import { formatRate as benchRate, summarize } from "@/app/lib/intelligence/benchmarks-model";
import { illustrativePreviewEnabled, loadAnswerMonitoring, loadBingAi, loadGoogleAi } from "@/app/lib/intelligence/ai-visibility";
import { isoDay, resolveRange } from "@/app/lib/intelligence/ranges";
import IntelligenceFrame from "@/app/components/admin/intelligence/IntelligenceFrame";
import { Empty, Panel, ReportTable } from "@/app/components/admin/intelligence/parts";
import { AiReferralsSection, referralsMeta } from "@/app/components/admin/intelligence/ai-visibility/AiReferralsSection";
import { AnswerMonitoringView } from "@/app/components/admin/intelligence/ai-visibility/AnswerMonitoringView";
import { BingReportView, GoogleReportView } from "@/app/components/admin/intelligence/ai-visibility/NativeReportView";
import { AiSection, Badge, IllustrativeNote } from "@/app/components/admin/intelligence/ai-visibility/parts";
import { ExecutiveCockpit } from "@/app/components/admin/intelligence/ai-visibility/ExecutiveCockpit";
import { ExplorePanel, ExploreLink } from "@/app/components/admin/intelligence/ai-visibility/Explore";
import { buildExecutiveModel } from "@/app/lib/intelligence/executive-summary";
import { chooseGoogleSection, loadGoogleAiSnapshotSection, propertyCandidates, readGooglePull } from "@/app/lib/intelligence/google-ai-section";
import { propertyHost } from "@/app/lib/intelligence/google-ai-snapshot-model";
import { supabaseSnapshotStore } from "@/app/lib/intelligence/google-ai-snapshots";
import { supabasePullStore } from "@/app/lib/intelligence/google-pull-store";
import { SITE_URL } from "@/app/lib/seo";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "AI Visibility | Website Intelligence" };
export const dynamic = "force-dynamic";

type Params = Record<string, string | string[] | undefined>;
const one = (p: Params, k: string) => (typeof p[k] === "string" ? (p[k] as string) : undefined);

const SECTIONS = [
  ["ai-referrals", "AI referrals"],
  ["google-ai", "Google AI visibility"],
  ["bing-ai", "Bing AI visibility"],
  ["answer-monitoring", "AI answer monitoring"],
] as const;

export default async function IntelligenceAiVisibilityPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const params = await searchParams;
  const range = resolveRange({ range: one(params, "range"), from: one(params, "from"), to: one(params, "to") });
  const [{ current: c, previous: p }, collectionStart, domains, results] = await Promise.all([
    getAiReferrals(range), getCollectionStart(), getAiDomains(), listResults(500),
  ]);
  const bench = summarize(results);
  const illustrative = illustrativePreviewEnabled();
  // Fixtures only behind the server flag; otherwise the saved snapshot (or an honest unavailable state). Never both.
  const today = new Date().toISOString().slice(0, 10);
  const google = illustrative
    ? loadGoogleAi()
    : chooseGoogleSection(...(await Promise.all([
        loadGoogleAiSnapshotSection({ store: supabaseSnapshotStore(), properties: propertyCandidates(propertyHost(SITE_URL) ?? ""), today }),
        readGooglePull(supabasePullStore(), today),
      ])));
  const bing = loadBingAi();
  const monitoring = loadAnswerMonitoring();
  const state = (s: { status: "available" | "unavailable"; illustrative?: boolean; kind?: string; snapshot?: { freshness: { stale: boolean } }; pull?: { freshness: { stale: boolean } | null } }) =>
    s.status === "unavailable"
      ? <Badge tone="unavailable">{s.kind === "read_failed" ? "Unavailable: could not be read" : s.kind === "none_reported" ? "Connected: none reported" : "Unavailable: not connected"}</Badge>
      : s.illustrative ? <Badge tone="illustrative">Illustrative</Badge>
      : s.pull ? (s.pull.freshness?.stale ? <Badge tone="stale">Stale data</Badge> : <Badge tone="live">Pulled from Google</Badge>)
      : s.snapshot ? (s.snapshot.freshness.stale ? <Badge tone="stale">Stale snapshot</Badge> : <Badge tone="manual">Imported snapshot</Badge>)
      : <Badge tone="live">Connected</Badge>;

  const model = buildExecutiveModel({ illustrative, rangeLabel: range.label, current: c, previous: p, google, bing, monitoring });

  return (
    <IntelligenceFrame variant="executive" active="ai" range={range} params={params} collectionStart={collectionStart}>
      {illustrative ? (
        <div className="mb-6">
          <IllustrativeNote>This is an illustrative preview. Every figure on this page, including the referral figures in section 1, comes from synthetic or isolated test data and describes nothing real.</IllustrativeNote>
        </div>
      ) : null}
      <ExecutiveCockpit model={model} />

      <section aria-labelledby="details-title" className="mt-16 border-t-4 border-[#6b1f1f] pt-10">
        <h2 id="details-title" className="font-serif text-4xl tracking-tight">Details by source</h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#1a1816]/70">
          Open a source for its charts, tables, questions, definitions and limitations. Each panel starts closed.
        </p>
        <p className="mt-3 max-w-3xl text-sm text-[#1a1816]/60">
          Four kinds of evidence, kept apart on purpose. Each has its own source, period and limits. None is added to, converted into or combined with another, and there is no overall visibility score.
          Where a figure is not available it says so; it is never shown as zero.
        </p>
        <nav aria-label="AI Visibility sections" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {SECTIONS.map(([id, label], i) => (
            <ExploreLink key={id} id={id} className="text-[#6b1f1f] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]"><span aria-hidden="true">{i + 1} · </span>{label}</ExploreLink>
          ))}
          <Link href="/admin/intelligence/ai-visibility/import-preview" className="text-xs uppercase tracking-widest text-[#6b1f1f] sm:ml-auto">Check an export (preview) →</Link>
        </nav>
        <div className="mt-6 border-b border-[#b19d90]">
      <AiSection
        id="ai-referrals" number={1} title="AI referrals"
        intro="Visitors who arrived from an identifiable AI assistant, with their landing pages and the confirmed conversions that followed. Measured by this site."
        badges={<><Badge tone="live">Measured here</Badge>{illustrative ? <Badge tone="illustrative">Test data</Badge> : null}</>}
      >
        <AiReferralsSection
          c={c} p={p} domains={domains}
          meta={referralsMeta(`${range.label}: ${isoDay(range.from)} to ${isoDay(new Date(range.to.getTime() - 86_400_000))} (UTC)`, collectionStart ? isoDay(new Date(collectionStart)) : null)}
        />
      </AiSection>

      <AiSection
        id="google-ai" number={2} title="Google AI visibility"
        intro="What Google itself reports for its generative AI features in Search: impressions, clicks and click-through rate. Native platform data, not something this site measures."
        badges={<><Badge tone="manual">Platform report</Badge>{state(google)}</>}
      >
        <GoogleReportView state={google} />
      </AiSection>

      <AiSection
        id="bing-ai" number={3} title="Bing AI visibility"
        intro="What Microsoft Bing reports: how often pages of this site were cited as sources in AI-generated answers, and which pages. Citations only."
        badges={<><Badge tone="manual">Platform report</Badge>{state(bing)}</>}
      >
        <BingReportView state={bing} />
      </AiSection>

      <AiSection
        id="answer-monitoring" number={4} title="AI answer monitoring"
        intro="A weekly history of a small, fixed set of questions asked on named platforms: is the business mentioned, cited or recommended, and who else is named? Branded and unbranded questions are kept apart."
        badges={<><Badge tone="manual">Manual, weekly</Badge>{monitoring.history ? <Badge tone="illustrative">Illustrative</Badge> : <Badge tone="unavailable">Unavailable: no history</Badge>}</>}
      >
        <AnswerMonitoringView state={monitoring} />
        <Panel nested title="Ad-hoc recorded answers (existing manual log)" note="Manually recorded observations from the existing benchmark tool, kept apart from visitor analytics and from the fixed weekly set above. Each is one answer from one assistant on one date; it does not describe every answer an assistant gives.">
          {bench.length === 0 ? <Empty>No benchmark results recorded yet. Add your question universe and record what assistants say.</Empty> : (
            <ReportTable label="Manual benchmark summary">
              <table className="w-full min-w-[560px] text-left text-sm tabular-nums">
                <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th className="py-2 pr-4 font-normal">Assistant</th><th className="px-2 text-right font-normal">Answers</th><th className="px-2 text-right font-normal">Names business</th><th className="px-2 text-right font-normal">Cites site</th><th className="px-2 text-right font-normal">Recommends</th></tr></thead>
                <tbody>{bench.map((s) => <tr key={s.platform} className="border-t border-[#1a1816]/10"><td className="py-2 pr-4">{s.platform}</td><td className="px-2 text-right">{s.answers}</td><td className="px-2 text-right">{benchRate(s.mentions_business)}</td><td className="px-2 text-right">{benchRate(s.cites_site)}</td><td className="px-2 text-right">{benchRate(s.recommends_business)}</td></tr>)}</tbody>
              </table>
            </ReportTable>
          )}
          <Link href="/admin/intelligence/ai-visibility/benchmarks" className="mt-4 inline-block text-xs uppercase tracking-widest text-[#6b1f1f]">Manage questions and record results →</Link>
          <p className="mt-3 text-xs text-[#5a5049]">No automated or recurring benchmarking runs. That would need your approval of providers, method and budget.</p>
        </Panel>
      </AiSection>

      <ExplorePanel
        id="crawler-activity"
        summary={
          <>
            <span className="min-w-0">
              <h2 id="crawler-title" className="font-serif text-2xl sm:text-3xl">Also not measured: AI crawler activity</h2>
              <span className="mt-2 block text-sm text-[#5a5049]">Not available. No figure is shown because none is collected.</span>
            </span>
            <span className="mt-1 flex shrink-0 items-center gap-2 text-xs uppercase tracking-widest text-[#6b1f1f]">
              <span className="group-open:hidden">Show details</span>
              <span className="hidden group-open:inline">Hide details</span>
              <span aria-hidden="true" className="inline-block text-base transition-transform group-open:rotate-180">⌄</span>
            </span>
          </>
        }
      >
        <div className="border border-dashed border-[#1a1816]/25 bg-white/60 p-5">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#1a1816]/70">Not available</p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#1a1816]/65">
              No crawler figure is shown because none is being collected, and none will be estimated. Crawlers (GPTBot, ClaudeBot, PerplexityBot and
              others) do not run JavaScript, so the page tracker never sees them; they can only be seen in server request logs, and this hosting setup
              does not give the application those logs.
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#5a5049]">What would make it measurable (awaiting your decision)</p>
            <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-5 text-sm text-[#1a1816]/65">
              <li>Intercepting every public request in <code>proxy.ts</code> and logging crawler hits: adds latency and a database write per request. Not approved.</li>
              <li>Vercel Log Drains or an equivalent log export: a paid-plan feature at the time of writing (verify current plans before relying on it). Not approved.</li>
              <li>Verification: user-agent strings can be faked, so counts should be confirmed against providers&apos; published IP ranges where they exist, and shown as verified / unverified.</li>
            </ul>
            <p className="mt-3 max-w-3xl text-xs text-[#5a5049]">Even once measured, crawler access is not a recommendation or a citation: it only shows that a bot fetched a page.</p>
          </div>
      </ExplorePanel>
        </div>
      </section>
    </IntelligenceFrame>
  );
}
