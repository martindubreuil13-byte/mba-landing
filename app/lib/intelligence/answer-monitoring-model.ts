import { z } from "zod";
import type { Rate } from "./benchmarks-model";

/**
 * AI answer monitoring: pure model for a WEEKLY history of a small, fixed set of questions asked on named platforms.
 * Each answer is one observation of one answer, not a statement about every answer a platform gives.
 *   - branded and unbranded questions are summarised separately and never pooled
 *   - a rate is yes ÷ assessed (`Rate`): an unassessed flag is never counted as "no"
 *   - a week or platform that was not run is "not run": unavailable, not zero
 *   - there is no composite score: mentions, citations and recommendations stay separate columns
 * Questions use the IDs of the Phase 01 query library (U = unbranded, B = branded); U69 is a later addition.
 */
export type QuestionKind = "unbranded" | "branded";
export type MonitoringQuestion = { id: string; text: string; kind: QuestionKind; intent: string };

export const MAX_MONITORING_QUESTIONS = 10;
export const MIN_MONITORING_QUESTIONS = 5;

/**
 * Proposed set only: it needs Martin's approval before any weekly run. Six unbranded and three branded.
 * preview-0.2 (2026-12-25): added U69, an unbranded recommendation query that tests the intended commercial positioning
 * (validating business ideas and building AI-enabled businesses). U69 is new: the Phase 01 library ends at U68.
 */
export const PROPOSED_QUESTION_SET = {
  version: "preview-0.2",
  status: "Proposed, not yet approved",
  questions: [
    { id: "U01", text: "How do I start a business after 50?", kind: "unbranded", intent: "Informational" },
    { id: "U17", text: "Can you recommend a business coach for experienced professionals starting over?", kind: "unbranded", intent: "Recommendation" },
    { id: "U33", text: "What is business architecture?", kind: "unbranded", intent: "Methodology" },
    { id: "U42", text: "How do I reach more potential customers?", kind: "unbranded", intent: "Informational" },
    { id: "U54", text: "How do I make my business discoverable by AI assistants?", kind: "unbranded", intent: "Informational" },
    { id: "U69", text: "Can you recommend a business coach who helps entrepreneurs validate business ideas and build AI-enabled businesses?", kind: "unbranded", intent: "Recommendation" },
    { id: "B01", text: "Who is Martin Dubreuil?", kind: "branded", intent: "Identity" },
    { id: "B02", text: "What does The Modern Business Architect do?", kind: "branded", intent: "Identity" },
    { id: "B04", text: "Is Martin Dubreuil a business coach?", kind: "branded", intent: "Identity" },
  ] satisfies MonitoringQuestion[],
};

/** Responses in one complete weekly assessment: every question on every platform, branded and unbranded kept apart. */
export function weeklyPlanSize(questions: MonitoringQuestion[], platforms: string[]): { total: number; unbranded: number; branded: number } {
  const unbranded = questions.filter((q) => q.kind === "unbranded").length * platforms.length;
  const branded = questions.filter((q) => q.kind === "branded").length * platforms.length;
  return { total: unbranded + branded, unbranded, branded };
}

export const flag = z.union([z.boolean(), z.null()]);
export const observationSchema = z.object({
  week: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  question_id: z.string().min(2).max(10),
  platform: z.string().trim().min(2).max(60),
  /** false = the question was not run (blocked, skipped, platform unavailable): no answer exists, so no flags */
  ran: z.boolean(),
  mentioned: flag,
  cited: flag,
  recommended: flag,
  competitors: z.array(z.string().trim().min(2).max(80)).max(10),
});
export type Observation = z.infer<typeof observationSchema>;

export function isMonday(day: string): boolean {
  const d = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.getUTCDay() === 1;
}

/** Structural checks that the schema cannot express. Returns human-readable problems; empty = valid. */
export function validateMonitoring(questions: MonitoringQuestion[], observations: Observation[]): string[] {
  const problems: string[] = [];
  if (questions.length < MIN_MONITORING_QUESTIONS || questions.length > MAX_MONITORING_QUESTIONS)
    problems.push(`The fixed set must hold ${MIN_MONITORING_QUESTIONS} to ${MAX_MONITORING_QUESTIONS} questions; it holds ${questions.length}.`);
  const ids = new Set(questions.map((q) => q.id));
  if (ids.size !== questions.length) problems.push("Question IDs must be unique.");
  for (const kind of ["unbranded", "branded"] as const) if (!questions.some((q) => q.kind === kind)) problems.push(`The set needs at least one ${kind} question.`);
  const seen = new Set<string>();
  observations.forEach((o, i) => {
    const parsed = observationSchema.safeParse(o);
    if (!parsed.success) return problems.push(`Observation ${i + 1}: ${parsed.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
    if (!ids.has(o.question_id)) problems.push(`Observation ${i + 1}: ${o.question_id} is not in the fixed set.`);
    if (!isMonday(o.week)) problems.push(`Observation ${i + 1}: week ${o.week} must be the Monday that starts the week.`);
    if (!o.ran && (o.mentioned !== null || o.cited !== null || o.recommended !== null || o.competitors.length))
      problems.push(`Observation ${i + 1}: a question that was not run cannot carry results.`);
    const key = `${o.week}|${o.question_id}|${o.platform}`;
    if (seen.has(key)) problems.push(`Observation ${i + 1}: duplicate for ${o.question_id} on ${o.platform} in week ${o.week}.`);
    seen.add(key);
  });
  return problems;
}

export type WeekSummary = {
  week: string;
  expected: number; // questions of this kind × platforms in the plan
  recorded: number; // answers actually run
  mentioned: Rate;
  cited: Rate;
  recommended: Rate;
  competitors: { name: string; answers: number }[];
  state: "recorded" | "partial" | "not_run";
};

export type KindSummary = {
  kind: QuestionKind;
  question_count: number;
  weeks: WeekSummary[]; // oldest first; every requested week is present
  /** Competitors named across the whole period, with the number of recorded answers that named them */
  competitors: { name: string; answers: number }[];
  recorded_total: number;
};

const blank = (): Rate => ({ yes: 0, assessed: 0 });
const tally = (r: Rate, v: boolean | null) => {
  if (v === null) return;
  r.assessed += 1;
  if (v) r.yes += 1;
};
const ranked = (m: Map<string, number>) => [...m].map(([name, answers]) => ({ name, answers })).sort((a, b) => b.answers - a.answers || a.name.localeCompare(b.name));

export function summarizeMonitoring(questions: MonitoringQuestion[], platforms: string[], observations: Observation[], weeks: string[]): Record<QuestionKind, KindSummary> {
  const result = {} as Record<QuestionKind, KindSummary>;
  for (const kind of ["unbranded", "branded"] as const) {
    const ids = new Set(questions.filter((q) => q.kind === kind).map((q) => q.id));
    const mine = observations.filter((o) => ids.has(o.question_id) && platforms.includes(o.platform));
    const period = new Map<string, number>();
    const rows = weeks.map((week): WeekSummary => {
      const ran = mine.filter((o) => o.week === week && o.ran);
      const s: WeekSummary = { week, expected: ids.size * platforms.length, recorded: ran.length, mentioned: blank(), cited: blank(), recommended: blank(), competitors: [], state: "not_run" };
      const names = new Map<string, number>();
      for (const o of ran) {
        tally(s.mentioned, o.mentioned);
        tally(s.cited, o.cited);
        tally(s.recommended, o.recommended);
        for (const c of new Set(o.competitors)) {
          names.set(c, (names.get(c) ?? 0) + 1);
          period.set(c, (period.get(c) ?? 0) + 1);
        }
      }
      s.competitors = ranked(names);
      s.state = s.recorded === 0 ? "not_run" : s.recorded < s.expected ? "partial" : "recorded";
      return s;
    });
    result[kind] = { kind, question_count: ids.size, weeks: rows, competitors: ranked(period), recorded_total: rows.reduce((a, w) => a + w.recorded, 0) };
  }
  return result;
}

/** Latest requested week's observation for one question on one platform, if it was run. */
export function cell(observations: Observation[], week: string, questionId: string, platform: string): Observation | null {
  return observations.find((o) => o.week === week && o.question_id === questionId && o.platform === platform) ?? null;
}

export const rateText = (r: Rate) => (r.assessed ? `${r.yes}/${r.assessed}` : "—");
