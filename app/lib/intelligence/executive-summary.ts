import type { BingAiData, GoogleAiData, MonitoringState, SectionState } from "./ai-visibility";
import { percentChange } from "./ranges";
import type { AiReferrals } from "./reports";

/**
 * Presentation model for the executive view of AI Visibility.
 *
 * It only re-expresses figures the page already loads, in plain language. It adds no metric, source, request or
 * estimate, and it never combines the four sources: the "connected" figure is a count of sources, not a score.
 * A source that is not connected or has no history says so and is never turned into a zero, a trend or a conclusion.
 */

export type SourceId = "ai-referrals" | "google-ai" | "bing-ai" | "answer-monitoring";
export type CardState = "measured" | "illustrative" | "snapshot" | "pulled" | "none_reported" | "stale" | "not_connected" | "no_history" | "error";

export type ExecutiveCard = {
  id: SourceId;
  title: string;
  state: CardState;
  statusLabel: string;
  /** The one headline figure; null when the source has nothing to report. */
  metric: { value: string; unit: string } | null;
  /** Plain-language line under the metric, or the reason there is no metric. */
  note: string;
  secondary: string | null;
  /** Only where a comparison is supported by the data; never estimated. */
  change: { direction: "up" | "down" | "unchanged"; text: string } | null;
  spark: { points: number[]; label: string; caption: string } | null;
  period: string;
};

export type NextStep = { text: string; href: string; action: string };

export type ExecutiveModel = {
  headline: string;
  subline: string;
  connected: number;
  total: number;
  progress: string;
  cards: ExecutiveCard[];
  insights: string[];
  nextSteps: NextStep[];
};

export type ExecutiveInput = {
  illustrative: boolean;
  rangeLabel: string;
  current: AiReferrals;
  previous: AiReferrals;
  google: SectionState<GoogleAiData>;
  bing: SectionState<BingAiData>;
  monitoring: MonitoringState;
};

export const IMPORT_PREVIEW_HREF = "/admin/intelligence/ai-visibility/import-preview";
export const GOOGLE_SNAPSHOT_HREF = "/admin/intelligence/ai-visibility/google-snapshot";
const num = (n: number) => n.toLocaleString("en-CA");
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const pct = (n: number) => `${Math.round(Math.abs(n))}%`;

/** Sparklines need at least two real points; fewer would imply a trend that does not exist. */
const spark = (points: number[], label: string, caption: string) => (points.length >= 2 && points.some((n) => n > 0) ? { points, label, caption } : null);

export function buildExecutiveModel(i: ExecutiveInput): ExecutiveModel {
  const { current: c, previous: p, google, bing, monitoring } = i;
  const leads = c.platforms.reduce((a, x) => a + x.conversions, 0);
  const change = percentChange(c.ai_sessions, p.ai_sessions);

  const referrals: ExecutiveCard = {
    id: "ai-referrals",
    title: "AI visitors",
    state: i.illustrative ? "illustrative" : "measured",
    statusLabel: i.illustrative ? "Test data" : "Measured here",
    metric: { value: num(c.ai_sessions), unit: plural(c.ai_sessions, "visit from an AI assistant", "visits from AI assistants") },
    note: `${num(leads)} ${plural(leads, "visit", "visits")} led to a confirmed lead. Anonymous sessions, not people.`,
    secondary: null,
    change:
      change === null
        ? null
        : change === 0
          ? { direction: "unchanged", text: "Unchanged compared with the previous period" }
          : { direction: change > 0 ? "up" : "down", text: `${pct(change)} ${change > 0 ? "more" : "fewer"} than the previous period` },
    spark: spark(c.trend.map((t) => t.n), "AI visits per day", `Daily AI visits, ${i.rangeLabel.toLowerCase()}`),
    period: `${i.rangeLabel}, UTC`,
  };

  const zeroNote = (clicks: number, impressions: number) => (clicks === 0 || impressions === 0 ? " A zero is as exported: Google writes values it cannot show as zero." : "");
  const pulled = google.status === "available" ? google.pull : undefined;
  const pullStale = pulled?.freshness?.stale ?? false;
  const googleCard: ExecutiveCard =
    google.status === "unavailable" && google.kind === "none_reported"
      ? { id: "google-ai", title: "Google AI", state: "none_reported", statusLabel: "None reported", metric: null, note: "Google returned no rows for its AI features in the pulled period. That is not a measured zero.", secondary: google.note ?? null, change: null, spark: null, period: google.meta.period }
    : google.status === "available" && pulled
      ? {
          id: "google-ai", title: "Google AI", state: pullStale ? "stale" : "pulled",
          statusLabel: pullStale ? "Stale data" : "Pulled from Google",
          metric: { value: num(google.data.summary.impressions), unit: plural(google.data.summary.impressions, "impression in Google's AI features", "impressions in Google's AI features") },
          note: `${num(google.data.summary.clicks)} ${plural(google.data.summary.clicks, "click", "clicks")} on those results.`,
          secondary: pulled.last_failure ? `The last pull failed; these figures are from ${pulled.last_success_at.slice(0, 10)}.`
            : pullStale ? `The last reported day is ${pulled.freshness!.days_old} days old.` : `Pulled ${pulled.last_success_at.slice(0, 10)}.`,
          change: null,
          spark: spark(google.data.days.map((d) => d.impressions), "Google AI impressions per day", "Daily impressions, days reported only"),
          period: `${pulled.ai.from} to ${pulled.through}`,
        }
    : google.status === "unavailable"
      ? google.kind === "read_failed"
        ? { id: "google-ai", title: "Google AI", state: "error", statusLabel: "Couldn't read", metric: null, note: "The saved Google snapshot could not be read just now. No figure is shown; this is not a zero.", secondary: null, change: null, spark: null, period: "Read failed" }
        : { id: "google-ai", title: "Google AI", state: "not_connected", statusLabel: "Not connected", metric: null, note: "Impressions and clicks from Google's AI features will appear here once a Google export is saved.", secondary: null, change: null, spark: null, period: "No data imported" }
      : google.snapshot
        ? {
            id: "google-ai", title: "Google AI", state: google.snapshot.freshness.stale ? "stale" : "snapshot",
            statusLabel: google.snapshot.freshness.stale ? "Stale snapshot" : "Imported snapshot",
            metric: { value: num(google.data.summary.impressions), unit: plural(google.data.summary.impressions, "impression in Google's AI features, as exported", "impressions in Google's AI features, as exported") },
            note: `${num(google.data.summary.clicks)} ${plural(google.data.summary.clicks, "click", "clicks")} on those results.${zeroNote(google.data.summary.clicks, google.data.summary.impressions)}`,
            secondary: google.snapshot.freshness.stale ? `The last reported day is ${google.snapshot.freshness.days_old} days old.` : `Saved export, imported ${google.snapshot.imported_at.slice(0, 10)}.`,
            change: null,
            spark: spark(google.data.days.map((d) => d.impressions), "Google AI impressions per day", "Daily impressions, as exported"),
            period: `${google.snapshot.period_from} to ${google.snapshot.period_to}`,
          }
        : {
            id: "google-ai", title: "Google AI", state: "illustrative", statusLabel: "Illustrative",
            metric: { value: num(google.data.summary.impressions), unit: "impressions in Google's AI features" },
            note: `${num(google.data.summary.clicks)} ${plural(google.data.summary.clicks, "click", "clicks")} on those results.`,
            secondary: null, change: null,
            spark: spark(google.data.days.map((d) => d.impressions), "Google AI impressions per day", "Daily impressions, days reported only"),
            period: google.meta.period,
          };

  const bingCard: ExecutiveCard =
    bing.status === "unavailable"
      ? { id: "bing-ai", title: "Bing AI", state: "not_connected", statusLabel: "Not connected", metric: null, note: "How often Bing's AI answers cite this site will appear here once Bing data is imported.", secondary: null, change: null, spark: null, period: "No data imported" }
      : {
          id: "bing-ai", title: "Bing AI", state: "illustrative", statusLabel: "Illustrative",
          metric: { value: num(bing.data.summary.citations), unit: plural(bing.data.summary.citations, "citation in Bing's AI answers", "citations in Bing's AI answers") },
          note: "Times a page of this site was shown as a source. Not visits.",
          secondary: null, change: null,
          spark: spark(bing.data.days.map((d) => d.citations), "Bing AI citations per day", "Daily citations, days reported only"),
          period: bing.meta.period,
        };

  let monitoringCard: ExecutiveCard = {
    id: "answer-monitoring", title: "AI recommendations", state: "no_history", statusLabel: "No history yet", metric: null,
    note: "No weekly answer check has been run, so there is nothing to report yet.",
    secondary: `${monitoring.plan.questions.length} questions are proposed, not yet approved.`,
    change: null, spark: null, period: "No run recorded",
  };
  if (monitoring.history) {
    const { unbranded, branded } = monitoring.history.data.summary;
    const ran = unbranded.weeks.filter((w) => w.state !== "not_run");
    const latest = ran.at(-1);
    if (latest && latest.recommended.assessed > 0) {
      const bLatest = branded.weeks.filter((w) => w.state !== "not_run").at(-1);
      const rates = ran.filter((w) => w.mentioned.assessed > 0).map((w) => (w.mentioned.yes / w.mentioned.assessed) * 100);
      monitoringCard = {
        id: "answer-monitoring", title: "AI recommendations", state: "illustrative", statusLabel: "Illustrative",
        metric: { value: `${latest.recommended.yes} of ${latest.recommended.assessed}`, unit: "general-question answers recommend the business" },
        note: `Named in ${latest.mentioned.yes} of ${latest.mentioned.assessed}.${latest.state === "partial" ? " Partial week." : ""}${bLatest ? ` Questions that name the business: mentioned in ${bLatest.mentioned.yes} of ${bLatest.mentioned.assessed}, kept separate.` : ""}`,
        secondary: null, change: null,
        spark: spark(rates, "Share of general-question answers that name the business, by week", "Weekly, weeks run only"),
        period: `Week of ${latest.week}`,
      };
    }
  }

  const cards = [referrals, googleCard, bingCard, monitoringCard];
  const connected = i.illustrative ? 0 : 1 + (google.status === "available" || google.kind === "none_reported" ? 1 : 0) + (bing.status === "available" ? 1 : 0) + (monitoring.history ? 1 : 0);
  const waiting = cards.filter((x) => x.state === "not_connected" || x.state === "no_history").map((x) => x.title);
  const unreadable = cards.filter((x) => x.state === "error").map((x) => x.title);
  const withData = cards.filter((x) => x.state === "measured" || x.state === "snapshot" || x.state === "pulled" || x.state === "stale").map((x) => x.title);
  const dataOnlyVisits = withData.length === 1 && withData[0] === "AI visitors";

  const headline = i.illustrative
    ? "A preview of the finished dashboard."
    : c.ai_sessions > 0
      ? `AI assistants sent ${num(c.ai_sessions)} ${plural(c.ai_sessions, "visit", "visits")} to the website.`
      : "No visits from AI assistants were recorded in this period.";
  const subline = i.illustrative
    ? "Every figure is synthetic and describes nothing real. It shows how each source will look once connected."
    : waiting.length === 0 && unreadable.length === 0
      ? "All four sources have data."
      : [
          dataOnlyVisits ? "Only AI visits are measured so far." : `${listNames(withData)} ${withData.length === 1 ? "has" : "have"} data.`,
          waiting.length ? `${listNames(waiting)} ${waiting.length === 1 ? "is" : "are"} not connected yet.` : "",
          unreadable.length ? `${listNames(unreadable)} could not be read just now.` : "",
          cards.some((x) => x.state === "none_reported") ? "Google AI is connected, with none reported." : "",
        ].filter(Boolean).join(" ");
  const progress = i.illustrative ? "Illustrative preview" : `${connected} of 4 sources connected`;

  const insights: string[] = [];
  if (i.illustrative) {
    insights.push("This is an illustrative preview. No conclusions are drawn from synthetic figures.");
  } else {
    if (c.ai_sessions > 0) {
      const share = c.total_sessions > 0 ? ` (${((c.ai_sessions / c.total_sessions) * 100).toFixed(1)}% of all ${num(c.total_sessions)} sessions)` : "";
      const vs = change !== null && change !== 0 ? `, ${pct(change)} ${change > 0 ? "more" : "fewer"} than the previous period` : "";
      insights.push(`AI assistants sent ${num(c.ai_sessions)} ${plural(c.ai_sessions, "visit", "visits")}${share}${vs}, and ${num(leads)} led to a confirmed lead. This is a floor: some assistants send no referrer and appear as direct visits.`);
      const top = [...c.platforms].sort((a, b) => b.sessions - a.sessions)[0];
      const landing = c.landing[0];
      if (top || landing) insights.push([top ? `${top.key} sent the most visits (${num(top.sessions)})` : null, landing ? `the most common landing page was ${landing.key}` : null].filter(Boolean).join("; ").replace(/^./, (s) => s.toUpperCase()) + ".");
    } else {
      insights.push("No visits from AI assistants were recorded in this period.");
    }
    if (google.status === "available" && google.pull) {
      const g = google.data.summary;
      insights.push(`Google's AI features showed the site in ${num(g.impressions)} ${plural(g.impressions, "impression", "impressions")} and ${num(g.clicks)} ${plural(g.clicks, "click", "clicks")} from ${google.pull.ai.from} to ${google.pull.through} (pulled ${google.pull.last_success_at.slice(0, 10)}).${google.pull.freshness?.stale ? ` The last reported day is ${google.pull.freshness.days_old} days old.` : ""} This is a subset of Google Web search and a separate series from AI visits: the two are never added together.`);
    } else if (google.status === "unavailable" && google.kind === "none_reported") {
      insights.push("Google reported no AI rows in the pulled period, so nothing can be said about impressions or clicks.");
    } else if (google.status === "available" && google.snapshot) {
      const g = google.data.summary;
      insights.push(`Google's AI features showed the site in ${num(g.impressions)} ${plural(g.impressions, "impression", "impressions")} and ${num(g.clicks)} ${plural(g.clicks, "click", "clicks")} from ${google.snapshot.period_from} to ${google.snapshot.period_to} (saved export, imported ${google.snapshot.imported_at.slice(0, 10)}).${google.snapshot.freshness.stale ? ` That snapshot is ${google.snapshot.freshness.days_old} days old.` : ""} This is a subset of Google Web search and a separate series from AI visits: the two are never added together.`);
    } else if (google.status === "unavailable" && google.kind === "read_failed") {
      insights.push("The saved Google snapshot could not be read, so no Google figure is shown.");
    }
    const gone = [google.status === "unavailable" && google.kind !== "read_failed" && google.kind !== "none_reported" ? "Google" : "", bing.status === "unavailable" ? "Bing" : ""].filter(Boolean);
    if (gone.length) {
      const about = gone.length === 2 ? "impressions, clicks or citations" : gone[0] === "Google" ? "impressions or clicks" : "citations";
      insights.push(`${listNames(gone)} figures are not connected, so nothing can be said yet about ${about}.`);
    }
    if (!monitoring.history) insights.push("No weekly answer check has been run, so there is no evidence yet on whether assistants mention or recommend the business.");
  }

  const nextSteps: NextStep[] = [];
  if (google.status === "unavailable" && google.kind === "read_failed") nextSteps.push({ text: "Reload the page. If the Google snapshot still cannot be read, the database connection needs checking.", href: "#google-ai", action: "See details" });
  else if (google.status === "unavailable" && google.kind === "none_reported") nextSteps.push({ text: "Pull from Google again later; finalized days arrive with a delay.", href: GOOGLE_SNAPSHOT_HREF, action: "Open Google data" });
  else if (google.status === "unavailable") nextSteps.push({ text: "Save a Google AI features export (Search Console, Performance, Generative AI features, Export). Check it first; nothing is saved until you confirm.", href: GOOGLE_SNAPSHOT_HREF, action: "Save an export" });
  else if (pullStale || pulled?.last_failure) nextSteps.push({ text: "Pull from Google again: the figures shown are old or the last pull failed.", href: GOOGLE_SNAPSHOT_HREF, action: "Open Google data" });
  else if (google.snapshot?.freshness.stale) nextSteps.push({ text: `Save a fresher Google export: the saved snapshot's last day is ${google.snapshot.freshness.days_old} days old.`, href: GOOGLE_SNAPSHOT_HREF, action: "Save an export" });
  if (bing.status === "unavailable") nextSteps.push({ text: "Connect Bing data in Phase 03B. Check an export first, before anything is imported.", href: IMPORT_PREVIEW_HREF, action: "Check an export" });
  if (!monitoring.history) nextSteps.push({ text: `Approve the ${monitoring.plan.questions.length} proposed questions, then start the weekly manual check.`, href: "#answer-monitoring", action: "See the questions" });
  if (!nextSteps.length) nextSteps.push({ text: "Review the details for each source below.", href: "#ai-referrals", action: "Explore details" });

  return { headline, subline, connected, total: 4, progress, cards, insights, nextSteps };
}

function listNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
