import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadAnswerMonitoring, loadBingAi, loadGoogleAi } from "@/app/lib/intelligence/ai-visibility";
import { buildExecutiveModel, type ExecutiveInput } from "@/app/lib/intelligence/executive-summary";
import type { AiReferrals } from "@/app/lib/intelligence/reports";
import { ExecutiveCockpit, Sparkline } from "./ExecutiveCockpit";
import { AiReferralsSection, referralsMeta } from "./AiReferralsSection";
import { AnswerMonitoringView } from "./AnswerMonitoringView";
import { BingReportView, GoogleReportView } from "./NativeReportView";
import { AiSection, Badge } from "./parts";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const ON = { WI_ILLUSTRATIVE_PREVIEW: "1" };

const refs = (o: Partial<AiReferrals> = {}): AiReferrals => ({
  total_sessions: 1000, ai_sessions: 150,
  platforms: [{ key: "ChatGPT", sessions: 90, engaged: 50, engaged_ms: 1000, conversions: 3 }, { key: "Perplexity", sessions: 60, engaged: 20, engaged_ms: 500, conversions: 2 }],
  landing: [{ key: "/answers/start-after-50", sessions: 70, conversions: 2 }],
  evidence: [],
  trend: [4, 6, 3, 9, 5, 7, 8].map((n, i) => ({ day: `2026-12-0${i + 1}`, n })),
  ...o,
});
const input = (o: Partial<ExecutiveInput> = {}): ExecutiveInput => ({
  illustrative: false, rangeLabel: "Last 30 days", current: refs(), previous: refs({ ai_sessions: 100 }),
  google: loadGoogleAi({}), bing: loadBingAi({}), monitoring: loadAnswerMonitoring({}), ...o,
});
const illustrativeInput = () => input({ illustrative: true, google: loadGoogleAi(ON), bing: loadBingAi(ON), monitoring: loadAnswerMonitoring(ON) });

describe("executive model: the honest current state", () => {
  const m = buildExecutiveModel(input());

  it("has the four cards in order, with plain titles", () => {
    expect(m.cards.map((c) => c.title)).toEqual(["AI visitors", "Google AI", "Bing AI", "AI recommendations"]);
    expect(m.cards.map((c) => c.id)).toEqual(["ai-referrals", "google-ai", "bing-ai", "answer-monitoring"]);
  });

  it("shows unconnected sources as not connected or no history, with no figure, no trend and no zero", () => {
    const [, google, bing, rec] = m.cards;
    expect([google.state, bing.state, rec.state]).toEqual(["not_connected", "not_connected", "no_history"]);
    for (const c of [google, bing, rec]) {
      expect(c.metric).toBeNull();
      expect(c.spark).toBeNull();
      expect(c.change).toBeNull();
    }
  });

  it("counts connected sources without scoring them", () => {
    expect(m.connected).toBe(1);
    expect(m.progress).toBe("1 of 4 sources connected");
    expect(JSON.stringify(m)).not.toMatch(/score|\/ ?100/i);
  });

  it("states only what the data supports and what is not connected", () => {
    expect(m.headline).toBe("AI assistants sent 150 visits to the website.");
    expect(m.insights.join(" ")).toContain("150 visits (15.0% of all 1,000 sessions), 50% more than the previous period, and 5 led to a confirmed lead");
    expect(m.insights.join(" ")).toContain("ChatGPT sent the most visits (90); the most common landing page was /answers/start-after-50.");
    expect(m.insights.join(" ")).toContain("Google and Bing figures are not connected, so nothing can be said yet about impressions, clicks or citations.");
    expect(m.insights.join(" ")).toContain("No weekly answer check has been run");
  });

  it("recommends the next steps from state, without inventing any", () => {
    expect(m.nextSteps.map((s) => s.href)).toEqual(["/admin/intelligence/ai-visibility/google-snapshot", "/admin/intelligence/ai-visibility/import-preview", "#answer-monitoring"]);
    expect(m.nextSteps[0].text).toContain("Save a Google AI features export");
    expect(m.nextSteps[1].text).toContain("Connect Bing data in Phase 03B");
    expect(m.nextSteps[2].text).toContain("Approve the 9 proposed questions");
  });
});

describe("executive model: comparisons and trends only where supported", () => {
  const visitors = (o: Partial<ExecutiveInput>) => buildExecutiveModel(input(o)).cards[0];

  it("compares with the previous period only when a previous value exists", () => {
    expect(visitors({ previous: refs({ ai_sessions: 0 }) }).change).toBeNull();
    expect(visitors({}).change).toEqual({ direction: "up", text: "50% more than the previous period" });
    expect(visitors({ previous: refs({ ai_sessions: 300 }) }).change).toEqual({ direction: "down", text: "50% fewer than the previous period" });
    expect(visitors({ previous: refs({ ai_sessions: 150 }) }).change?.direction).toBe("unchanged");
  });

  it("draws a trend only from two or more real points with something above zero", () => {
    expect(visitors({}).spark?.points).toHaveLength(7);
    expect(visitors({ current: refs({ trend: [{ day: "2026-12-01", n: 5 }] }) }).spark).toBeNull();
    expect(visitors({ current: refs({ ai_sessions: 0, trend: [0, 0, 0].map((n, i) => ({ day: `2026-12-0${i + 1}`, n })) }) }).spark).toBeNull();
  });

  it("states a change once, inside the first insight, and only when it exists", () => {
    const withChange = buildExecutiveModel(input());
    expect(withChange.insights.filter((t) => t.includes("previous period"))).toHaveLength(1);
    const none = buildExecutiveModel(input({ previous: refs({ ai_sessions: 0 }) }));
    expect(none.insights.join(" ")).not.toContain("previous period");
  });

  it("says plainly when no AI visits were recorded, and draws no conclusion from it", () => {
    const m = buildExecutiveModel(input({ current: refs({ ai_sessions: 0, platforms: [], landing: [], trend: [] }), previous: refs({ ai_sessions: 0 }) }));
    expect(m.headline).toBe("No visits from AI assistants were recorded in this period.");
    expect(m.insights[0]).toBe("No visits from AI assistants were recorded in this period.");
  });
});

describe("executive model: illustrative state", () => {
  const m = buildExecutiveModel(illustrativeInput());

  it("labels everything illustrative, counts no source as connected and draws no conclusions", () => {
    expect(m.cards.map((c) => c.state)).toEqual(["illustrative", "illustrative", "illustrative", "illustrative"]);
    expect(m.connected).toBe(0);
    expect(m.headline).toBe("A preview of the finished dashboard.");
    expect(m.insights).toEqual(["This is an illustrative preview. No conclusions are drawn from synthetic figures."]);
  });

  it("takes figures straight from the sources and keeps branded questions separate", () => {
    const g = loadGoogleAi(ON);
    if (g.status !== "available") throw new Error("fixture");
    expect(m.cards[1].metric?.value).toBe(g.data.summary.impressions.toLocaleString("en-CA"));
    const rec = m.cards[3];
    expect(rec.metric?.unit).toBe("general-question answers recommend the business");
    expect(rec.metric?.value).toMatch(/^\d+ of \d+$/);
    expect(rec.note).toContain("kept separate");
    expect(rec.spark?.points.length).toBeGreaterThanOrEqual(2);
  });
});

describe("the executive cockpit markup", () => {
  const out = html(<ExecutiveCockpit model={buildExecutiveModel(input())} />);

  it("links every card to its panel and names the source in the link", () => {
    for (const id of ["ai-referrals", "google-ai", "bing-ai", "answer-monitoring"]) expect(out).toContain(`href="#${id}"`);
    expect(out).toContain("Explore details");
    expect(out).toContain("for Google AI");
  });

  it("reads Not connected and No history yet, marks them Unavailable, and shows no zero", () => {
    const [, , , rec] = out.split("<article").slice(1);
    expect(out).toContain("Not connected");
    expect(rec).toContain("No history yet");
    expect(out).toContain("Unavailable");
    const unconnected = out.split("<article").slice(2).join("");
    expect(unconnected).not.toMatch(/>0</);
    expect(unconnected).not.toMatch(/\b0 (clicks|impressions|citations)/);
  });

  it("has the evidence and next-step sections and a text progress count, not a score", () => {
    expect(out).toContain("What this tells us");
    expect(out).toContain("Suggested next steps");
    expect(out).toContain("1 of 4 sources connected");
    expect(out).toContain("Check an export");
  });

  it("gives the sparkline a text alternative", () => {
    expect(html(<Sparkline points={[1, 3, 2]} label="AI visits per day" caption="Daily AI visits" />)).toContain('aria-label="AI visits per day. 3 points, peak 3."');
  });
});

describe("per-source panels: collapsed by default, nothing removed", () => {
  const panel = html(
    <AiSection id="google-ai" number={2} title="Google AI visibility" intro="intro" badges={<Badge tone="manual">Platform report</Badge>}>
      <GoogleReportView state={loadGoogleAi({})} />
    </AiSection>,
  );

  it("is a native disclosure that starts closed and keeps its anchor id", () => {
    const tag = panel.slice(panel.indexOf("<details"), panel.indexOf(">", panel.indexOf("<details")));
    expect(tag).toContain('id="google-ai"');
    expect(tag).not.toMatch(/\sopen(=|\s|$)/);
    expect(panel).toContain("<summary");
    expect(panel).toContain("Show details");
  });

  it("still contains the source, definitions, limitations and the unavailable state inside", () => {
    expect(panel).toContain("Metric definitions");
    expect(panel).toContain("Limitations");
    expect(panel).toContain("What would connect it");
    expect(panel).toContain("Unavailable");
  });
});

describe("page wiring", () => {
  const page = read("app/admin/intelligence/ai-visibility/page.tsx");
  it("uses the executive frame and cockpit, and keeps every anchor, panel and link", () => {
    expect(page).toContain('variant="executive"');
    expect(page).toContain("<ExecutiveCockpit");
    for (const id of ["ai-referrals", "google-ai", "bing-ai", "answer-monitoring"]) expect(page).toContain(`id="${id}"`);
    expect(page).toContain('id="crawler-activity"');
    expect(page).toContain('id="crawler-title"');
    expect(page).toContain("/admin/intelligence/ai-visibility/import-preview");
    expect(page).toContain("/admin/intelligence/ai-visibility/benchmarks");
    expect(page).toContain("it is never shown as zero");
  });

  it("opens no panel by default and keeps the executive frame opt-in", () => {
    expect(page).not.toMatch(/<(AiSection|ExplorePanel)[^>]*\sopen\b/);
    expect(read("app/components/admin/intelligence/IntelligenceFrame.tsx")).toContain('variant = "default"');
  });

  it("changes no backend: the page still loads the same data and the model adds no request", () => {
    for (const fn of ["getAiReferrals", "getCollectionStart", "getAiDomains", "listResults", "loadGoogleAi", "loadBingAi", "loadAnswerMonitoring"]) expect(page).toContain(fn);
    expect(read("app/lib/intelligence/executive-summary.ts")).not.toMatch(/fetch\(|getServiceClient|process\.env|"use server"/);
  });
});

describe("expanded panels: figures or next step first, method collapsed", () => {
  const referrals = html(<AiReferralsSection c={refs()} p={refs({ ai_sessions: 100 })} domains={[{ domain: "chatgpt.com", platform: "ChatGPT", active: true, note: null }]} meta={referralsMeta("Last 30 days: 2026-11-27 to 2026-12-26 (UTC)", "2026-11-02")} />);
  const cases: [string, string, string][] = [
    ["AI referrals", referrals, "AI referral sessions"],
    ["Google, not connected", html(<GoogleReportView state={loadGoogleAi({})} />), "What would connect it"],
    ["Bing, not connected", html(<BingReportView state={loadBingAi({})} />), "What would connect it"],
    ["Monitoring, no history", html(<AnswerMonitoringView state={loadAnswerMonitoring({})} />), "What would connect it"],
    ["Google, illustrative", html(<GoogleReportView state={loadGoogleAi(ON)} />), "AI impressions"],
    ["Bing, illustrative", html(<BingReportView state={loadBingAi(ON)} />), "AI citations"],
    ["Monitoring, illustrative", html(<AnswerMonitoringView state={loadAnswerMonitoring(ON)} />), "Unbranded questions"],
  ];

  for (const [name, out, first] of cases) {
    it(`${name}: leads with its content, then source and period, then a closed How we measure this`, () => {
      const lead = out.indexOf(first);
      const source = out.indexOf("Last update");
      const how = out.indexOf("How we measure this");
      expect(lead).toBeGreaterThanOrEqual(0);
      expect(source).toBeGreaterThan(lead);
      expect(out.indexOf("Period")).toBeGreaterThan(-1);
      expect(how).toBeGreaterThan(source);
      const open = out.lastIndexOf("<details", how);
      expect(out.slice(open, out.indexOf(">", open))).not.toMatch(/\sopen(=|\s|$)/);
    });

    it(`${name}: keeps every definition and limitation inside the disclosure, not before it`, () => {
      const how = out.indexOf("How we measure this");
      expect(out.indexOf("Metric definitions")).toBeGreaterThan(how);
      expect(out.indexOf("Limitations")).toBeGreaterThan(how);
      expect(out.slice(0, how)).not.toContain("Metric definitions");
      expect(out.slice(0, how)).not.toContain("Limitations");
    });
  }

  it("keeps the source, last update and period outside the collapsed part", () => {
    const g = html(<GoogleReportView state={loadGoogleAi({})} />);
    const before = g.slice(0, g.indexOf("How we measure this"));
    expect(before).toContain("Google Search Console, Generative AI performance report");
    expect(before).toContain("Never imported");
  });
});
