import { GOOGLE_PULL_PROPERTY } from "@/app/lib/seo";
import { eachDay, isIsoDay } from "./native-reports-model";
import { freshnessOf, type Freshness } from "./google-ai-snapshot-model";

/**
 * Daily figures pulled from the Search Console API. Pure: no database, no network.
 *
 *  - Two separate series, generative AI features and ordinary Web. AI is a SUBSET of Web: they are never added.
 *  - Google omits days without data. A day with no row is "none reported": never stored, never shown as zero.
 *  - Only finalized data is requested, so the newest days are absent for a while. "Through" is the last day either series
 *    reported; days after it are "not available yet", which is not the same as none reported.
 *  - Clicks and impressions only. No query, no position, no page is requested or stored.
 */
export { GOOGLE_PULL_PROPERTY };
export const PULL_WINDOW_DAYS = 90;
export const AI_DATA_START = "2026-05-18"; // Google: generativeAi data is available from this day
export const SERIES = ["generative_ai", "web"] as const;
export type Series = (typeof SERIES)[number];

export type DailyRow = { series: Series; day: string; clicks: number; impressions: number };
export type StoredDailyRow = DailyRow & { pulled_at: string };
export type PullState = {
  property: string;
  revision: number;
  last_attempt_at: string | null;
  last_attempt_code: string | null; // "ok", "running" or a PullErrorCode
  last_success_at: string | null;
  window_from: string | null;
  window_to: string | null;
};

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** Search Console dates are Pacific Time. */
export const pacificDay = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export type Window = { from: string; to: string };
/** The fixed, bounded window: the PULL_WINDOW_DAYS days ending yesterday (Pacific Time). Every pull overlaps the last one. */
export function pullWindow(now: Date): Window {
  const to = addDays(pacificDay(now), -1);
  return { from: addDays(to, -(PULL_WINDOW_DAYS - 1)), to };
}
export const seriesFrom = (series: Series, window: Window) => (series === "generative_ai" && window.from < AI_DATA_START ? AI_DATA_START : window.from);

const whole = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 2_147_483_647;

/** Validates one Search Analytics response for dimensions ["date"]. Anything unexpected refuses the whole response. */
export function parseDailyResponse(series: Series, body: unknown, window: Window): { ok: true; rows: DailyRow[] } | { ok: false } {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false };
  const raw = (body as { rows?: unknown }).rows;
  if (raw === undefined) return { ok: true, rows: [] }; // Google leaves `rows` out when there is nothing to report
  if (!Array.isArray(raw) || raw.length > PULL_WINDOW_DAYS) return { ok: false };
  const from = seriesFrom(series, window);
  const seen = new Set<string>();
  const rows: DailyRow[] = [];
  for (const item of raw) {
    const r = item as { keys?: unknown; clicks?: unknown; impressions?: unknown };
    const day = Array.isArray(r?.keys) && r.keys.length === 1 ? r.keys[0] : null;
    if (typeof day !== "string" || !isIsoDay(day) || day < from || day > window.to || seen.has(day)) return { ok: false };
    if (!whole(r.clicks) || !whole(r.impressions) || r.clicks > r.impressions) return { ok: false };
    seen.add(day);
    rows.push({ series, day, clicks: r.clicks, impressions: r.impressions });
  }
  return { ok: true, rows: rows.sort((a, b) => a.day.localeCompare(b.day)) };
}

/** Days where both series report and AI is larger than Web, which cannot be true of a subset. */
export function aiExceedsWeb(rows: DailyRow[]): string[] {
  const web = new Map(rows.filter((r) => r.series === "web").map((r) => [r.day, r]));
  return rows
    .filter((r) => r.series === "generative_ai")
    .filter((r) => { const w = web.get(r.day); return w !== undefined && (r.clicks > w.clicks || r.impressions > w.impressions); })
    .map((r) => r.day)
    .sort();
}

export type SeriesView = {
  days: { day: string; clicks: number; impressions: number }[];
  clicks: number;
  impressions: number;
  /** First day this series could report in the window. */
  from: string;
  days_expected: number;
  none_reported: string[];
};
export type PullView = {
  property: string;
  from: string;
  to: string;
  /** Last day either series reported; null when Google reported nothing at all. */
  through: string | null;
  last_success_at: string;
  freshness: Freshness | null;
  ai: SeriesView;
  web: SeriesView;
  /** Days AI reports that Web does not (the subset check cannot be made). */
  ai_without_web: string[];
  /** Stored days Google did not return in the latest successful pull; the earlier value is kept. */
  kept_from_earlier: number;
  last_failure: { code: string; at: string } | null;
};

/** `today` is an ISO day. Returns null until a pull has succeeded. */
export function buildPullView(state: PullState, stored: StoredDailyRow[], today: string): PullView | null {
  if (!state.last_success_at || !state.window_from || !state.window_to) return null;
  const window = { from: state.window_from, to: state.window_to };
  const rows = stored.filter((r) => r.day >= window.from && r.day <= window.to);
  const through = rows.reduce<string | null>((max, r) => (max === null || r.day > max ? r.day : max), null);
  const view = (series: Series): SeriesView => {
    const mine = rows.filter((r) => r.series === series).sort((a, b) => a.day.localeCompare(b.day));
    const from = seriesFrom(series, window);
    const span = through ? eachDay(from, through) : [];
    const have = new Set(mine.map((r) => r.day));
    return {
      days: mine.map(({ day, clicks, impressions }) => ({ day, clicks, impressions })),
      clicks: mine.reduce((a, r) => a + r.clicks, 0),
      impressions: mine.reduce((a, r) => a + r.impressions, 0),
      from,
      days_expected: span.length,
      none_reported: span.filter((d) => !have.has(d)),
    };
  };
  const ai = view("generative_ai");
  const web = view("web");
  const webDays = new Set(web.days.map((d) => d.day));
  const success = Date.parse(state.last_success_at);
  const failed = state.last_attempt_code && state.last_attempt_code !== "ok" && state.last_attempt_code !== "running";
  return {
    property: state.property, ...window, through, last_success_at: state.last_success_at,
    freshness: through ? freshnessOf(through, today) : null,
    ai, web,
    ai_without_web: ai.days.filter((d) => !webDays.has(d.day)).map((d) => d.day),
    kept_from_earlier: rows.filter((r) => Date.parse(r.pulled_at) < success).length,
    last_failure: failed && state.last_attempt_at ? { code: state.last_attempt_code!, at: state.last_attempt_at } : null,
  };
}
