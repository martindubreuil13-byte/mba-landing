import { describe, expect, it } from "vitest";
import { isMonday, PROPOSED_QUESTION_SET, summarizeMonitoring, validateMonitoring, weeklyPlanSize, type Observation } from "./answer-monitoring-model";
import { MONITORING_OBSERVATIONS, MONITORING_PLATFORMS, MONITORING_WEEKS } from "./ai-visibility-fixtures";

const Q = PROPOSED_QUESTION_SET.questions;
const P = ["ChatGPT", "Gemini"];
const obs = (o: Partial<Observation>): Observation => ({ week: "2026-12-07", question_id: "U01", platform: "ChatGPT", ran: true, mentioned: false, cited: false, recommended: false, competitors: [], ...o });

describe("answer monitoring: the fixed set", () => {
  it("makes one complete weekly assessment 27 responses: 18 unbranded and 9 branded across ChatGPT, Gemini and Perplexity", () => {
    expect(MONITORING_PLATFORMS).toEqual(["ChatGPT", "Gemini", "Perplexity"]);
    expect(weeklyPlanSize(Q, MONITORING_PLATFORMS)).toEqual({ total: 27, unbranded: 18, branded: 9 });
  });

  it("is a small fixed set with both kinds, unique IDs and Phase 01 library identifiers", () => {
    expect(Q.length).toBeGreaterThanOrEqual(5);
    expect(Q.length).toBeLessThanOrEqual(10);
    expect(new Set(Q.map((q) => q.id)).size).toBe(Q.length);
    expect(Q.filter((q) => q.kind === "branded").every((q) => q.id.startsWith("B"))).toBe(true);
    expect(Q.filter((q) => q.kind === "unbranded").every((q) => q.id.startsWith("U"))).toBe(true);
    expect(validateMonitoring(Q, [])).toEqual([]);
  });

  it("includes the added commercial-positioning recommendation query as an unbranded recommendation", () => {
    const q = Q.find((x) => x.id === "U69");
    expect(q).toMatchObject({ kind: "unbranded", intent: "Recommendation" });
    expect(q?.text).toBe("Can you recommend a business coach who helps entrepreneurs validate business ideas and build AI-enabled businesses?");
    expect(Q).toHaveLength(9);
  });

  it("rejects sets that are too large, too small or one-sided", () => {
    expect(validateMonitoring(Q.slice(0, 3), [])[0]).toMatch(/must hold 5 to 10/);
    expect(validateMonitoring([...Q, ...Q.map((q) => ({ ...q, id: `${q.id}x` }))], [])[0]).toMatch(/must hold 5 to 10/);
    expect(validateMonitoring(Q.filter((q) => q.kind === "unbranded"), []).join(" ")).toMatch(/at least one branded/);
  });

  it("the illustrative history passes the same validation a real import would", () => {
    expect(validateMonitoring(Q, MONITORING_OBSERVATIONS)).toEqual([]);
    expect(MONITORING_WEEKS.every(isMonday)).toBe(true);
  });

  it("flags unknown questions, non-Monday weeks, duplicates and results on a question that was not run", () => {
    const problems = validateMonitoring(Q, [obs({ question_id: "U99" }), obs({ week: "2026-12-08" }), obs({}), obs({}), obs({ question_id: "U17", ran: false, mentioned: true })]).join("\n");
    expect(problems).toMatch(/U99 is not in the fixed set/);
    expect(problems).toMatch(/must be the Monday/);
    expect(problems).toMatch(/duplicate/);
    expect(problems).toMatch(/not run cannot carry results/);
  });
});

describe("answer monitoring: weekly summaries", () => {
  const weeks = ["2026-11-30", "2026-12-07"];
  const sample: Observation[] = [
    obs({ week: weeks[1], question_id: "U01", mentioned: true, cited: false, recommended: null, competitors: ["Example Advisory Ltd"] }),
    obs({ week: weeks[1], question_id: "U17", platform: "Gemini", mentioned: true, cited: true, recommended: true, competitors: ["Example Advisory Ltd", "Placeholder Partners"] }),
    obs({ week: weeks[1], question_id: "B01", mentioned: true, cited: true, recommended: false }),
    obs({ week: weeks[1], question_id: "U42", mentioned: null, cited: null, recommended: null, ran: true }),
  ];
  const s = summarizeMonitoring(Q, P, sample, weeks);

  it("keeps branded and unbranded apart", () => {
    const unb = s.unbranded.weeks[1];
    const br = s.branded.weeks[1];
    expect(unb.recorded).toBe(3);
    expect(br.recorded).toBe(1);
    expect(unb.mentioned).toEqual({ yes: 2, assessed: 2 });
    expect(br.mentioned).toEqual({ yes: 1, assessed: 1 });
    expect(s.unbranded.question_count).toBe(6);
    expect(s.branded.question_count).toBe(3);
  });

  it("uses assessed answers as the denominator; unassessed flags are never counted as no", () => {
    const unb = s.unbranded.weeks[1];
    expect(unb.recommended).toEqual({ yes: 1, assessed: 1 }); // U01 null and U42 null are excluded
    expect(unb.cited).toEqual({ yes: 1, assessed: 2 });
  });

  it("a week with no answers is not_run, with no rates to mistake for zero", () => {
    const w = s.unbranded.weeks[0];
    expect(w.state).toBe("not_run");
    expect(w.recorded).toBe(0);
    expect(w.mentioned.assessed).toBe(0);
  });

  it("marks a partly run week as partial and counts competitors by answers naming them", () => {
    expect(s.unbranded.weeks[1].state).toBe("partial");
    expect(s.unbranded.weeks[1].expected).toBe(12);
    expect(s.unbranded.competitors).toEqual([{ name: "Example Advisory Ltd", answers: 2 }, { name: "Placeholder Partners", answers: 1 }]);
    expect(s.branded.competitors).toEqual([]);
  });

  it("ignores observations from platforms outside the plan", () => {
    const r = summarizeMonitoring(Q, P, [obs({ platform: "Other", mentioned: true })], ["2026-12-07"]);
    expect(r.unbranded.weeks[0].recorded).toBe(0);
  });

  it("exposes no composite score anywhere in the summary", () => {
    const full = summarizeMonitoring(Q, MONITORING_PLATFORMS, MONITORING_OBSERVATIONS, MONITORING_WEEKS);
    expect(JSON.stringify(full).toLowerCase()).not.toMatch(/score|index|rank/);
  });

  it("the illustrative history shows a not-run week and a blocked platform, not zeros", () => {
    const full = summarizeMonitoring(Q, MONITORING_PLATFORMS, MONITORING_OBSERVATIONS, MONITORING_WEEKS);
    expect(full.unbranded.weeks.find((w) => w.week === "2026-11-09")?.state).toBe("not_run");
    const blocked = full.unbranded.weeks.find((w) => w.week === "2026-11-23")!;
    expect(blocked.state).toBe("partial");
    expect(blocked.recorded).toBe(6 * 2);
    expect(full.unbranded.weeks.at(-1)?.state).toBe("recorded");
  });
});
