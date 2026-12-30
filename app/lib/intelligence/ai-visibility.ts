import { isProductionDeployment } from "@/app/lib/deployment";
import type { PullView } from "./google-pull-model";
import {
  parseNativeExport, summarizeBing, summarizeGoogle,
  type BingDay, type BingPage, type BingSummary, type GoogleDay, type GooglePage, type GoogleSummary,
} from "./native-reports-model";
import { PROPOSED_QUESTION_SET, summarizeMonitoring, validateMonitoring, type KindSummary, type MonitoringQuestion, type Observation, type QuestionKind } from "./answer-monitoring-model";
import {
  BING_DATES_CSV, BING_EXPECTED, BING_PAGES_CSV, GOOGLE_DATES_CSV, GOOGLE_EXPECTED, GOOGLE_PAGES_CSV, ILLUSTRATIVE_CAPTURED,
  MONITORING_OBSERVATIONS, MONITORING_PLATFORMS, MONITORING_WEEKS,
} from "./ai-visibility-fixtures";

/**
 * What the AI Visibility panel shows for the three non-referral sections.
 *
 * Today nothing is connected, so every section resolves to "unavailable" with the reason and what would connect it.
 * Illustrative figures appear only when WI_ILLUSTRATIVE_PREVIEW=1 AND the deployment is not production: a server
 * environment variable, never a request parameter, and production can never honour it. Illustrative data is parsed with
 * the same validators a real import uses, and the page labels every such section "Illustrative".
 *
 * A real source later plugs in by returning the same shapes from here (a validated import, then perhaps a read-only API
 * pull). No other file changes.
 */
export const illustrativePreviewEnabled = (env: Record<string, string | undefined> = process.env) =>
  !isProductionDeployment(env) && env.WI_ILLUSTRATIVE_PREVIEW === "1";

export type SourceMeta = {
  source: string;
  last_update: string;
  period: string;
  definitions: { term: string; text: string }[];
  limitations: string[];
};

/** Provenance of a saved (imported) snapshot. Present only when the figures come from a saved export, never for fixtures. */
export type SnapshotInfo = {
  property: string;
  revision: number;
  imported_at: string;
  exported_on: string | null;
  period_from: string;
  period_to: string;
  search_type: string;
  filters: { filter: string; value: string }[];
  countries: { name: string; clicks: number; impressions: number }[];
  devices: { name: string; clicks: number; impressions: number }[];
  freshness: { stale: boolean; days_old: number };
  ref: string; // first 8 characters of the content hash
  zero_impression_days: number;
  notes: string[];
};

export type SectionState<T> =
  | { status: "available"; illustrative: boolean; meta: SourceMeta; data: T; snapshot?: SnapshotInfo; pull?: PullView; note?: string }
  /** kind: nothing was imported ("not_imported", the default), the saved data could not be read ("read_failed"), or an API
   *  pull succeeded and Google reported no rows ("none_reported"). None of these is a zero. */
  | { status: "unavailable"; meta: SourceMeta; reason: string; to_connect: string[]; kind?: "not_imported" | "read_failed" | "none_reported"; note?: string };

export type GoogleAiData = { summary: GoogleSummary; days: GoogleDay[]; pages: GooglePage[]; warnings: string[] };
export type BingAiData = { summary: BingSummary; days: BingDay[]; pages: BingPage[]; warnings: string[] };

export const GOOGLE_DEFINITIONS = [
  { term: "Clicks", text: "Clicks on a result shown inside Google's generative AI features (AI Overviews and AI Mode, combined)." },
  { term: "Impressions", text: "Times such a result was shown to a searcher." },
  { term: "CTR", text: "Clicks ÷ impressions over the period, calculated here. Unavailable when there are no impressions." },
];
export const GOOGLE_LIMITS = [
  "A subset of Web search results, so it is never added to Web search totals and never presented as extra traffic.",
  "AI Overviews and AI Mode cannot be separated. The Gemini app and Search Labs are excluded. No position is reported.",
  "Clicks and impressions only: not citations, not recommendations, and not what the answer said.",
  "Reported in Pacific Time with a delay. Days not yet reported are shown as missing, never as zero.",
  "A property with few AI impressions may show nothing. Property type and access are not yet verified (Phase 01C, C1).",
];
const BING_DEFINITIONS = [
  { term: "Citations", text: "Times a page of this site was displayed as a source in an AI-generated answer in Microsoft Copilot, AI summaries in Bing and select partner experiences." },
  { term: "Average cited pages", text: "Distinct pages cited per day, averaged over the days that report a figure." },
  { term: "Cited pages", text: "Citations per page, over the period." },
];
const BING_LIMITS = [
  "Citations only: not clicks, impressions, ranking or visits. Citations are never converted into traffic.",
  "Public preview, with some features in beta; small sites may not see every report.",
  "Competitor domains and what the answer said are not shown. Grounding queries are only a sample, and are not imported yet.",
  "Export and API availability, delay and permissions are unverified. Days not yet reported are shown as missing, never as zero.",
];
export const MONITORING_DEFINITIONS = [
  { term: "Answers recorded", text: "Answers actually obtained that week. A question that was not run is not an answer and is never counted as one." },
  { term: "Mentioned", text: "The answer names Martin Dubreuil or The Modern Business Architect." },
  { term: "Cited", text: "A page on modernbusinessarchitect.com appears among the answer's sources." },
  { term: "Recommended", text: "The answer presents the business as an option for the need asked about." },
  { term: "Competitors", text: "Other named advisors or firms in the answer, with the number of recorded answers that named them." },
];
const MONITORING_LIMITS = [
  "Each figure is one answer, from one platform, on one day. It does not describe every answer a platform gives.",
  "Small fixed sets mean small denominators: every rate is shown as yes/answers assessed, and an unassessed flag is never counted as no.",
  "Branded and unbranded questions answer different things and are never pooled. Mentions, citations and recommendations are never combined into a score.",
  "Run by hand, logged out, one repetition. API answers would be a separate series, never mixed with these.",
  "Results vary with location, account and time, and cannot show how many people saw an answer.",
];

export const UNAVAILABLE_GOOGLE: Extract<SectionState<GoogleAiData>, { status: "unavailable" }> = {
  status: "unavailable",
  kind: "not_imported",
  reason: "No Google snapshot has been saved and no pull has succeeded, so no figure is shown.",
  to_connect: [
    "Export the Generative AI features report from Search Console (Performance, Generative AI features, Export), check it with the export checker, then save it on the Google snapshot page. Needs a user of the Search Console property to run the export.",
    "Or set up the read-only Search Console API pull and press Pull now on the Google data page.",
  ],
  meta: { source: "Google Search Console, Generative AI performance report", last_update: "Never imported", period: "None", definitions: GOOGLE_DEFINITIONS, limitations: GOOGLE_LIMITS },
};
const UNAVAILABLE_BING: SectionState<BingAiData> = {
  status: "unavailable",
  reason: "No Bing Webmaster data is connected. Nothing has been imported, and it is not yet confirmed that this site is verified in Bing Webmaster Tools.",
  to_connect: [
    "Confirm the site is verified in Bing Webmaster Tools and the AI Performance report shows data (Phase 01C, C1).",
    "A manual export of AI Performance, checked with the import preview. Whether an export or API exists is unverified.",
  ],
  meta: { source: "Bing Webmaster Tools, AI Performance (public preview)", last_update: "Never imported", period: "None", definitions: BING_DEFINITIONS, limitations: BING_LIMITS },
};

function must<T>(parse: { parsed: T | null; errors: string[] }, what: string): T {
  if (!parse.parsed) throw new Error(`Illustrative ${what} failed validation: ${parse.errors.join(" ")}`);
  return parse.parsed;
}

export function loadGoogleAi(env: Record<string, string | undefined> = process.env): SectionState<GoogleAiData> {
  if (!illustrativePreviewEnabled(env)) return UNAVAILABLE_GOOGLE;
  const dates = must(parseNativeExport("google", "dates", GOOGLE_DATES_CSV, GOOGLE_EXPECTED), "Google dates");
  const pages = must(parseNativeExport("google", "pages", GOOGLE_PAGES_CSV), "Google pages");
  const days = dates.rows as GoogleDay[];
  const summary = summarizeGoogle(days, GOOGLE_EXPECTED);
  return {
    status: "available",
    illustrative: true,
    data: { summary, days, pages: pages.rows as GooglePage[], warnings: [] },
    meta: {
      ...UNAVAILABLE_GOOGLE.meta,
      last_update: `Illustrative capture, ${ILLUSTRATIVE_CAPTURED}`,
      period: `${GOOGLE_EXPECTED.from} to ${GOOGLE_EXPECTED.to} (Pacific Time days)`,
    },
  };
}
export function loadBingAi(env: Record<string, string | undefined> = process.env): SectionState<BingAiData> {
  if (!illustrativePreviewEnabled(env)) return UNAVAILABLE_BING;
  const dates = must(parseNativeExport("bing", "dates", BING_DATES_CSV, BING_EXPECTED), "Bing dates");
  const pages = must(parseNativeExport("bing", "pages", BING_PAGES_CSV), "Bing pages");
  const days = dates.rows as BingDay[];
  return {
    status: "available",
    illustrative: true,
    data: { summary: summarizeBing(days, BING_EXPECTED), days, pages: pages.rows as BingPage[], warnings: [] },
    meta: {
      ...UNAVAILABLE_BING.meta,
      last_update: `Illustrative capture, ${ILLUSTRATIVE_CAPTURED}`,
      period: `${BING_EXPECTED.from} to ${BING_EXPECTED.to}`,
    },
  };
}

export type MonitoringPlan = {
  version: string;
  status: string;
  cadence: string;
  platforms: string[];
  questions: MonitoringQuestion[];
};
export type MonitoringHistory = { weeks: string[]; observations: Observation[]; summary: Record<QuestionKind, KindSummary> };
export type MonitoringState = {
  plan: MonitoringPlan;
  meta: SourceMeta;
  history: { illustrative: boolean; data: MonitoringHistory } | null;
  reason: string | null;
  to_connect: string[];
};

const PLAN: MonitoringPlan = {
  version: PROPOSED_QUESTION_SET.version,
  status: PROPOSED_QUESTION_SET.status,
  cadence: "Weekly, by hand, logged out, one repetition per question and platform",
  platforms: MONITORING_PLATFORMS,
  questions: PROPOSED_QUESTION_SET.questions,
};

export function loadAnswerMonitoring(env: Record<string, string | undefined> = process.env): MonitoringState {
  const base = { plan: PLAN, meta: { source: "Weekly manual runs of a fixed question set", last_update: "No run recorded", period: "None", definitions: MONITORING_DEFINITIONS, limitations: MONITORING_LIMITS } };
  if (!illustrativePreviewEnabled(env)) {
    return {
      ...base,
      history: null,
      reason: "No weekly history exists. The fixed question set above is a proposal; no question has been run and no platform has been asked.",
      to_connect: [
        "Martin approves the fixed set (5 to 10 questions) and the platforms.",
        "Phase 01C preflight confirms each platform can be asked logged out with visible citations.",
        "Results are entered weekly by hand, or through a validated CSV import like the Google and Bing previews. Storing them needs a table, which is a production database change and its own approval.",
      ],
    };
  }
  const problems = validateMonitoring(PLAN.questions, MONITORING_OBSERVATIONS);
  if (problems.length) throw new Error(`Illustrative monitoring data failed validation: ${problems.join(" ")}`);
  const ranWeeks = MONITORING_WEEKS.filter((w) => MONITORING_OBSERVATIONS.some((o) => o.week === w && o.ran));
  return {
    ...base,
    meta: { ...base.meta, last_update: `Illustrative; latest run in the week of ${ranWeeks.at(-1)}`, period: `${MONITORING_WEEKS[0]} to ${MONITORING_WEEKS.at(-1)} (8 weeks, weeks start on Monday)` },
    history: { illustrative: true, data: { weeks: MONITORING_WEEKS, observations: MONITORING_OBSERVATIONS, summary: summarizeMonitoring(PLAN.questions, PLAN.platforms, MONITORING_OBSERVATIONS, MONITORING_WEEKS) } },
    reason: null,
    to_connect: [],
  };
}
