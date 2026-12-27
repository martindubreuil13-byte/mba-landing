import { parseCsv } from "./benchmarks-model";

/**
 * Native AI-visibility reports (Google Search Console "Generative AI performance", Bing Webmaster "AI Performance"):
 * pure model. Nothing here reads a platform, a credential or a database. It validates a pasted export and summarises it
 * for one request. Principles:
 *   - a missing day is MISSING, never zero; a ratio with no denominator is unavailable (null), never 0
 *   - Google's AI clicks / impressions are a subset of Web search: they are never added to anything
 *   - Bing reports citations only: they are never converted into clicks or sessions
 *   - Google's column layout is CONFIRMED against a real export (2026-12-27); Bing's is still ASSUMED from the Phase 01C
 *     research and must be confirmed before a Bing connection is built (see EXPORT_FORMAT_NOTE)
 */
export type NativeSource = "google" | "bing";
export type NativeTable = "dates" | "pages";

export const MAX_NATIVE_ROWS = 1000; // Search Console's own row limit; also bounds what a paste may do
export const MAX_NATIVE_BYTES = 1_000_000;

export const EXPORT_FORMAT_NOTE =
  "Google's layout was confirmed against a real Generative AI features export on 2026-12-27 (Chart: Date, Clicks, Impressions, CTR, with a blank CTR when there are no impressions; Pages: Top pages, Clicks, Impressions, CTR). Bing's layout is still assumed from the Phase 01C research and must be confirmed against a real export.";

export type GoogleDay = { day: string; clicks: number; impressions: number; ctr_reported: number | null };
export type GooglePage = { page: string; clicks: number; impressions: number; ctr_reported: number | null };
export type BingDay = { day: string; citations: number; cited_pages: number | null };
export type BingPage = { page: string; citations: number };

export type NativeRows =
  | { source: "google"; table: "dates"; rows: GoogleDay[] }
  | { source: "google"; table: "pages"; rows: GooglePage[] }
  | { source: "bing"; table: "dates"; rows: BingDay[] }
  | { source: "bing"; table: "pages"; rows: BingPage[] };

export type NativeParse = { parsed: NativeRows | null; errors: string[]; warnings: string[] };

// --- small helpers ------------------------------------------------------------------------------------------------
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export function isIsoDay(value: string): boolean {
  if (!DAY_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Inclusive list of ISO days. Returns [] for an invalid or inverted range. */
export function eachDay(from: string, to: string): string[] {
  if (!isIsoDay(from) || !isIsoDay(to) || from > to) return [];
  const out: string[] = [];
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += DAY_MS) out.push(new Date(t).toISOString().slice(0, 10));
  return out.length > 3660 ? [] : out;
}

function count(raw: string): number | null {
  const cleaned = raw.replace(/[\s,_]/g, "");
  return /^\d{1,12}$/.test(cleaned) ? Number(cleaned) : null;
}

function decimal(raw: string): number | null {
  const cleaned = raw.replace(/[\s_]/g, "");
  return /^\d{1,9}(\.\d{1,6})?$/.test(cleaned) ? Number(cleaned) : null;
}

/** "2.5%" -> 0.025; "0.025" -> 0.025; a bare number above 1 is ambiguous and rejected. Empty -> null. */
function ctr(raw: string): number | null | "bad" {
  const v = raw.trim();
  if (!v) return null;
  if (v.endsWith("%")) {
    const n = decimal(v.slice(0, -1));
    return n === null || n > 100 ? "bad" : n / 100;
  }
  const n = decimal(v);
  return n === null || n > 1 ? "bad" : n;
}

function pageRef(raw: string): string | null {
  const v = raw.trim();
  if (v.startsWith("/") && !v.startsWith("//") && v.length <= 500) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? v.slice(0, 500) : null;
  } catch {
    return null;
  }
}

const ALIASES: Record<string, string[]> = {
  day: ["date", "day"],
  page: ["page", "pages", "top pages", "page url", "url", "cited page", "cited url"],
  clicks: ["clicks"],
  impressions: ["impressions"],
  ctr: ["ctr", "click-through rate", "click through rate"],
  citations: ["citations", "total citations"],
  cited_pages: ["cited pages", "average cited pages", "avg cited pages", "avg. cited pages", "cited pages per day"],
};

function columnIndex(header: string[], key: string): number {
  return header.findIndex((h) => ALIASES[key].includes(h));
}

type Ctx = { header: string[]; errors: string[] };
function need(ctx: Ctx, keys: string[]): Record<string, number> | null {
  const found: Record<string, number> = {};
  const missing: string[] = [];
  for (const k of keys) {
    const i = columnIndex(ctx.header, k);
    if (i < 0) missing.push(k === "day" ? "Date" : k === "page" ? "Page" : k.charAt(0).toUpperCase() + k.slice(1).replace("_", " "));
    else found[k] = i;
  }
  if (missing.length) {
    ctx.errors.push(`Missing required column(s): ${missing.join(", ")}. Found: ${ctx.header.filter(Boolean).join(", ") || "none"}.`);
    return null;
  }
  return found;
}

// --- parser -------------------------------------------------------------------------------------------------------
/**
 * Validates one export table. `expected` is the period the operator meant to export (optional): days outside it are
 * warned about; days inside it that are absent are reported as missing by `coverage`, never filled in.
 */
export function parseNativeExport(source: NativeSource, table: NativeTable, raw: string, expected?: { from: string; to: string }): NativeParse {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (new TextEncoder().encode(raw).length > MAX_NATIVE_BYTES) return { parsed: null, errors: [`The paste is larger than ${MAX_NATIVE_BYTES / 1000} KB; export a smaller range.`], warnings };
  const grid = parseCsv(raw);
  if (grid.length < 2) return { parsed: null, errors: ["The export needs a header row and at least one data row."], warnings };
  if (grid.length - 1 > MAX_NATIVE_ROWS) return { parsed: null, errors: [`At most ${MAX_NATIVE_ROWS} rows are accepted (Search Console's own export limit).`], warnings };

  const header = grid[0].map((h) => h.trim().toLowerCase());
  const ctx: Ctx = { header, errors };
  const body = grid.slice(1);
  const seen = new Set<string>();
  const out: unknown[] = []; // each branch below pushes one validated row type; finish() asserts the matching union

  const finish = (): NativeParse => {
    if (errors.length) return { parsed: null, errors, warnings };
    return { parsed: { source, table, rows: out } as NativeRows, errors, warnings };
  };

  if (table === "dates") {
    const idx = need(ctx, source === "google" ? ["day", "clicks", "impressions"] : ["day", "citations"]);
    if (!idx) return { parsed: null, errors, warnings };
    const ctrIdx = columnIndex(header, "ctr");
    const citedIdx = columnIndex(header, "cited_pages");
    body.forEach((cells, i) => {
      const line = i + 2;
      const day = (cells[idx.day] ?? "").trim();
      if (!isIsoDay(day)) return errors.push(`Row ${line}: date "${day}" must be YYYY-MM-DD.`);
      if (seen.has(day)) return errors.push(`Row ${line}: ${day} appears more than once.`);
      seen.add(day);
      if (expected && isIsoDay(expected.from) && isIsoDay(expected.to) && (day < expected.from || day > expected.to)) warnings.push(`Row ${line}: ${day} is outside the expected period.`);
      if (source === "google") {
        const clicks = count(cells[idx.clicks] ?? "");
        const impressions = count(cells[idx.impressions] ?? "");
        if (clicks === null || impressions === null) return errors.push(`Row ${line}: clicks and impressions must be whole numbers, not blank.`);
        if (clicks > impressions) return errors.push(`Row ${line}: clicks (${clicks}) exceed impressions (${impressions}).`);
        const reported = ctrIdx >= 0 ? ctr(cells[ctrIdx] ?? "") : null;
        if (reported === "bad") return errors.push(`Row ${line}: CTR "${cells[ctrIdx]}" is not a percentage (use 2.5% or 0.025).`);
        if (reported !== null && impressions > 0 && Math.abs(reported - clicks / impressions) > 0.005) warnings.push(`Row ${line}: reported CTR differs from clicks ÷ impressions by more than 0.5 percentage points.`);
        out.push({ day, clicks, impressions, ctr_reported: reported } satisfies GoogleDay);
      } else {
        const citations = count(cells[idx.citations] ?? "");
        if (citations === null) return errors.push(`Row ${line}: citations must be a whole number, not blank.`);
        let cited: number | null = null;
        if (citedIdx >= 0 && (cells[citedIdx] ?? "").trim() !== "") {
          cited = decimal(cells[citedIdx]);
          if (cited === null) return errors.push(`Row ${line}: cited pages "${cells[citedIdx]}" must be a number.`);
        }
        out.push({ day, citations, cited_pages: cited } satisfies BingDay);
      }
    });
    return finish();
  }

  const idx = need(ctx, source === "google" ? ["page", "clicks", "impressions"] : ["page", "citations"]);
  if (!idx) return { parsed: null, errors, warnings };
  const ctrIdx = columnIndex(header, "ctr");
  body.forEach((cells, i) => {
    const line = i + 2;
    const page = pageRef(cells[idx.page] ?? "");
    if (!page) return errors.push(`Row ${line}: page "${(cells[idx.page] ?? "").slice(0, 60)}" must be a URL or a path starting with /.`);
    if (seen.has(page)) return errors.push(`Row ${line}: ${page} appears more than once.`);
    seen.add(page);
    if (source === "google") {
      const clicks = count(cells[idx.clicks] ?? "");
      const impressions = count(cells[idx.impressions] ?? "");
      if (clicks === null || impressions === null) return errors.push(`Row ${line}: clicks and impressions must be whole numbers, not blank.`);
      if (clicks > impressions) return errors.push(`Row ${line}: clicks (${clicks}) exceed impressions (${impressions}).`);
      const reported = ctrIdx >= 0 ? ctr(cells[ctrIdx] ?? "") : null;
      if (reported === "bad") return errors.push(`Row ${line}: CTR "${cells[ctrIdx]}" is not a percentage (use 2.5% or 0.025).`);
      out.push({ page, clicks, impressions, ctr_reported: reported } satisfies GooglePage);
    } else {
      const citations = count(cells[idx.citations] ?? "");
      if (citations === null) return errors.push(`Row ${line}: citations must be a whole number, not blank.`);
      out.push({ page, citations } satisfies BingPage);
    }
  });
  return finish();
}

// --- summaries ----------------------------------------------------------------------------------------------------
export type Coverage = {
  from: string; // the period the report claims to cover
  to: string;
  days_in_period: number;
  days_with_data: number;
  missing_days: string[]; // inside the period, absent from the export: unavailable, not zero
};

/** Period = the expected period if given, else the first-to-last day present. */
export function coverageOf(days: string[], expected?: { from: string; to: string }): Coverage | null {
  const sorted = [...days].sort();
  const from = expected && isIsoDay(expected.from) ? expected.from : sorted[0];
  const to = expected && isIsoDay(expected.to) ? expected.to : sorted.at(-1);
  if (!from || !to) return null;
  const all = eachDay(from, to);
  if (!all.length) return null;
  const present = new Set(days);
  const missing = all.filter((d) => !present.has(d));
  return { from, to, days_in_period: all.length, days_with_data: all.length - missing.length, missing_days: missing };
}

export type GoogleSummary = { clicks: number; impressions: number; ctr: number | null; coverage: Coverage | null };
export function summarizeGoogle(days: GoogleDay[], expected?: { from: string; to: string }): GoogleSummary {
  const clicks = days.reduce((a, d) => a + d.clicks, 0);
  const impressions = days.reduce((a, d) => a + d.impressions, 0);
  return { clicks, impressions, ctr: impressions > 0 ? clicks / impressions : null, coverage: coverageOf(days.map((d) => d.day), expected) };
}

export type BingSummary = { citations: number; avg_cited_pages_per_day: number | null; coverage: Coverage | null };
export function summarizeBing(days: BingDay[], expected?: { from: string; to: string }): BingSummary {
  const reporting = days.filter((d) => d.cited_pages !== null);
  const avg = reporting.length ? reporting.reduce((a, d) => a + (d.cited_pages ?? 0), 0) / reporting.length : null;
  return { citations: days.reduce((a, d) => a + d.citations, 0), avg_cited_pages_per_day: avg, coverage: coverageOf(days.map((d) => d.day), expected) };
}

export const formatPercent = (v: number | null, digits = 1) => (v === null ? "Unavailable" : `${(v * 100).toFixed(digits)}%`);
export const formatCount = (v: number | null) => (v === null ? "Unavailable" : v.toLocaleString("en-CA"));
