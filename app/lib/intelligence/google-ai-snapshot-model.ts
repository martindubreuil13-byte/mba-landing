import { parseCsv } from "./benchmarks-model";
import {
  eachDay, isIsoDay, parseNativeExport, summarizeGoogle,
  type GoogleDay, type GooglePage,
} from "./native-reports-model";
import { readZip, type ZipLimits } from "./zip-lite";

/**
 * Google Search Console "Generative AI features" export -> one validated snapshot. Pure: no database, no network.
 *
 * What the official documentation says, and what this model therefore refuses to do (sources in
 * docs/website-intelligence/google-native-intelligence.md):
 *  - the report is a SUBSET of the Web search type: its figures are never added to Web totals or to anything else;
 *  - it has Dates, Pages, Countries and Devices only: no queries and no position, so none are ever shown or invented;
 *  - Google writes values it cannot show ("~" or "-") as zeros in the download, so a zero here is a zero AS EXPORTED, not
 *    proof that nothing happened. The snapshot says so rather than claiming a measured zero;
 *  - dates are Pacific Time and the newest days can be preliminary.
 *
 * Safety rules enforced here: the report name must be in the file name (the Filters sheet says only "Web (text-based)",
 * which an ordinary Web export says too); a filtered export is refused because it does not describe the property; only the
 * text-based Web search type is accepted; the property must be this site.
 */
export const GOOGLE_AI_SERIES = "generative_ai" as const;
export const EXPORT_FILE_NAMES = ["Chart.csv", "Pages.csv", "Countries.csv", "Devices.csv", "Filters.csv"] as const;
export type ExportFileName = (typeof EXPORT_FILE_NAMES)[number];
export const MAX_SNAPSHOT_DAYS = 500; // 16 months is about 487 days
export const STALE_AFTER_DAYS = 10; // days between the last reported day and today before a snapshot is called stale

export type BreakdownRow = { name: string; clicks: number; impressions: number };
export type FilterRow = { filter: string; value: string };

export type GoogleAiSnapshot = {
  series: typeof GOOGLE_AI_SERIES;
  property: string;
  search_type: "web_text";
  exported_on: string | null;
  period: { from: string; to: string };
  filters: FilterRow[];
  days: GoogleDay[];
  pages: GooglePage[];
  countries: BreakdownRow[];
  devices: BreakdownRow[];
  summary: { clicks: number; impressions: number; days_reported: number; zero_impression_days: number; missing_days: string[] };
};

export type SnapshotParse = { ok: true; snapshot: GoogleAiSnapshot; warnings: string[] } | { ok: false; errors: string[]; warnings: string[] };

/** `https___example.com_-Performance-on-Search-Generative-AI-Features-2026-12-26.zip` -> property, report, export date. */
export function parseExportFileName(name: string | null | undefined): { property: string | null; report: "generative_ai" | "web" | "unknown"; exported_on: string | null } {
  const base = (name ?? "").split(/[\\/]/).pop() ?? "";
  const m = /^(.+?)-Performance-on-Search(-Generative-AI-Features)?-(\d{4}-\d{2}-\d{2})\.zip$/i.exec(base);
  if (!m) return { property: null, report: "unknown", exported_on: null };
  const raw = m[1];
  let property: string | null = null;
  if (/^sc-domain_/i.test(raw)) property = `sc-domain:${raw.slice("sc-domain_".length).replace(/_/g, "")}`;
  else {
    const guess = raw.replace(/^(https?)___/i, "$1://").replace(/_$/, "/").replace(/_/g, "/");
    try {
      const u = new URL(guess);
      property = `${u.protocol}//${u.host}${u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`}`;
    } catch {
      property = null;
    }
  }
  return { property, report: m[2] ? "generative_ai" : "web", exported_on: isIsoDay(m[3]) ? m[3] : null };
}

/** The host of a property string (`https://example.com/` or `sc-domain:example.com`), lower-cased, without `www.`. */
export const propertyHost = (property: string): string | null => {
  if (property.startsWith("sc-domain:")) return property.slice(10).toLowerCase().replace(/^www\./, "");
  try {
    return new URL(property).host.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
};

function parseFilters(raw: string, errors: string[], warnings: string[]): { rows: FilterRow[]; dateRange: string | null } {
  const grid = parseCsv(raw);
  const header = (grid[0] ?? []).map((h) => h.trim().toLowerCase());
  if (header[0] !== "filter" || header[1] !== "value") {
    errors.push("Filters.csv must have the columns Filter and Value.");
    return { rows: [], dateRange: null };
  }
  const rows = grid.slice(1).map((c) => ({ filter: (c[0] ?? "").trim().slice(0, 80), value: (c[1] ?? "").trim().slice(0, 200) })).filter((r) => r.filter);
  if (rows.length > 20) errors.push("Filters.csv has more rows than a Search Console export can have.");
  const searchType = rows.find((r) => r.filter.toLowerCase() === "search type");
  const dateRow = rows.find((r) => r.filter.toLowerCase() === "date");
  if (!searchType) errors.push("Filters.csv does not say which search type the export covers, so it cannot be identified as the Generative AI features report.");
  else if (/multimodal/i.test(searchType.value)) errors.push("This export is for Web (multimodal) search. Only Web (text-based) is supported in this release; export that report separately.");
  else if (/image|video|news|discover/i.test(searchType.value)) errors.push(`This export is for "${searchType.value}", not Web (text-based) search.`);
  else if (!/web.*text/i.test(searchType.value)) errors.push(`The search type "${searchType.value}" is not Web (text-based), which the Generative AI features report uses.`);
  const extra = rows.filter((r) => !["search type", "date"].includes(r.filter.toLowerCase()));
  if (extra.length) errors.push(`The export was filtered (${extra.map((r) => r.filter).join(", ")}), so it does not describe the whole property. Remove the filters in Search Console and export again.`);
  if (!dateRow) warnings.push("Filters.csv has no Date row, so the period could not be cross-checked against the filter.");
  return { rows, dateRange: dateRow?.value ?? null };
}

function parseBreakdown(kind: "Country" | "Device", raw: string, errors: string[], warnings: string[]): BreakdownRow[] {
  const grid = parseCsv(raw);
  const header = (grid[0] ?? []).map((h) => h.trim().toLowerCase());
  const col = (n: string) => header.indexOf(n);
  const [nameI, clicksI, impI] = [col(kind.toLowerCase()), col("clicks"), col("impressions")];
  if (nameI < 0 || clicksI < 0 || impI < 0) {
    errors.push(`${kind === "Country" ? "Countries" : "Devices"}.csv must have the columns ${kind}, Clicks and Impressions.`);
    return [];
  }
  const out: BreakdownRow[] = [];
  const seen = new Set<string>();
  const limit = kind === "Country" ? 300 : 10;
  if (grid.length - 1 > limit) errors.push(`${kind === "Country" ? "Countries" : "Devices"}.csv has more than ${limit} rows.`);
  grid.slice(1).forEach((cells, i) => {
    const name = (cells[nameI] ?? "").trim();
    const clicks = /^\d{1,12}$/.test((cells[clicksI] ?? "").trim()) ? Number(cells[clicksI]) : null;
    const impressions = /^\d{1,12}$/.test((cells[impI] ?? "").trim()) ? Number(cells[impI]) : null;
    if (!name || name.length > 80) return errors.push(`${kind} row ${i + 2}: the name must be 1 to 80 characters.`);
    if (clicks === null || impressions === null) return errors.push(`${kind} row ${i + 2}: clicks and impressions must be whole numbers.`);
    if (clicks > impressions) return errors.push(`${kind} row ${i + 2}: clicks exceed impressions.`);
    if (seen.has(name.toLowerCase())) return errors.push(`${kind} row ${i + 2}: "${name}" appears more than once.`);
    seen.add(name.toLowerCase());
    out.push({ name, clicks, impressions });
  });
  if (kind === "Device") for (const r of out) if (!["desktop", "mobile", "tablet"].includes(r.name.toLowerCase())) warnings.push(`Devices.csv has an unexpected device "${r.name}".`);
  return out;
}

/** Parses the five files of one export. `files` maps an accepted file name to its text. */
export function parseGoogleAiExport(input: { files: Partial<Record<ExportFileName, string>>; fileName?: string | null; siteHost?: string | null }): SnapshotParse {
  const errors: string[] = [];
  const warnings: string[] = [];
  const fail = (): SnapshotParse => ({ ok: false, errors, warnings });
  const { files } = input;

  // 1. Which report and which property: from the file name (the only place the report name appears).
  const named = parseExportFileName(input.fileName);
  if (named.report === "web") errors.push("This is the ordinary Web search export, not the Generative AI features report. Open Performance > Generative AI features in Search Console and export from there.");
  else if (named.report === "unknown") errors.push('The file name must be the one Search Console gave it, "…-Performance-on-Search-Generative-AI-Features-YYYY-MM-DD.zip". It is the only place the report is named; do not rename it.');
  if (named.report === "generative_ai" && !named.property) errors.push("The property could not be read from the file name.");
  if (named.property && input.siteHost) {
    const host = propertyHost(named.property);
    if (host !== input.siteHost.toLowerCase().replace(/^www\./, "")) errors.push(`This export is for ${named.property}, not for ${input.siteHost}. Nothing was saved.`);
  }

  // 2. Required files.
  for (const need of ["Chart.csv", "Filters.csv"] as const) if (!files[need]) errors.push(`${need} is missing from the export.`);
  if (!files["Pages.csv"]) warnings.push("Pages.csv is missing, so no page table is shown.");
  if (!files["Countries.csv"]) warnings.push("Countries.csv is missing.");
  if (!files["Devices.csv"]) warnings.push("Devices.csv is missing.");
  if (errors.length || !files["Chart.csv"] || !files["Filters.csv"]) return fail();

  // 3. Filters: identity of the series, and no filtering.
  const filters = parseFilters(files["Filters.csv"], errors, warnings);

  // 4. Chart (daily). Reuses the existing validator: whole numbers, clicks <= impressions, no duplicate days, blank CTR allowed.
  const chart = parseNativeExport("google", "dates", files["Chart.csv"]);
  errors.push(...chart.errors);
  warnings.push(...chart.warnings);
  if (!chart.parsed) return fail();
  const days = (chart.parsed.rows as GoogleDay[]).slice().sort((a, b) => a.day.localeCompare(b.day));
  if (days.length > MAX_SNAPSHOT_DAYS) errors.push(`The chart has ${days.length} days; at most ${MAX_SNAPSHOT_DAYS} are accepted.`);
  const from = days[0].day;
  const to = days.at(-1)!.day;

  // 5. Pages, Countries, Devices.
  let pages: GooglePage[] = [];
  if (files["Pages.csv"]) {
    const p = parseNativeExport("google", "pages", files["Pages.csv"]);
    errors.push(...p.errors);
    warnings.push(...p.warnings);
    if (p.parsed) pages = (p.parsed.rows as GooglePage[]).slice().sort((a, b) => b.impressions - a.impressions || a.page.localeCompare(b.page));
  }
  const countries = files["Countries.csv"] ? parseBreakdown("Country", files["Countries.csv"], errors, warnings).sort((a, b) => b.impressions - a.impressions || a.name.localeCompare(b.name)) : [];
  const devices = files["Devices.csv"] ? parseBreakdown("Device", files["Devices.csv"], errors, warnings).sort((a, b) => b.impressions - a.impressions || a.name.localeCompare(b.name)) : [];
  if (errors.length) return fail();

  // 6. Date alignment.
  const summary = summarizeGoogle(days, { from, to });
  const span = eachDay(from, to);
  if (span.length > MAX_SNAPSHOT_DAYS) return { ok: false, errors: [`The chart spans ${span.length} days; at most ${MAX_SNAPSHOT_DAYS} are accepted.`], warnings };
  const missing = summary.coverage?.missing_days ?? [];
  if (missing.length) warnings.push(`${missing.length} day${missing.length === 1 ? "" : "s"} between ${from} and ${to} are absent from the chart. They are shown as missing, never as zero.`);
  const last = /^last (\d+) days$/i.exec(filters.dateRange ?? "");
  if (last && Number(last[1]) !== span.length) warnings.push(`The Filters sheet says "${filters.dateRange}" but the chart spans ${span.length} days (${from} to ${to}).`);
  else if (filters.dateRange && !last) warnings.push(`The date filter "${filters.dateRange}" was recorded as exported; it could not be checked against the chart.`);
  if (named.exported_on) {
    if (to > named.exported_on) errors.push(`The chart ends on ${to}, after the export date ${named.exported_on} in the file name.`);
    else {
      const gap = Math.round((Date.parse(`${named.exported_on}T00:00:00Z`) - Date.parse(`${to}T00:00:00Z`)) / 86_400_000);
      if (gap > 7) warnings.push(`The chart ends ${gap} days before the export date; the export may have been taken with an earlier end date.`);
    }
  }
  if (errors.length) return fail();

  // 7. Reconciliation. Countries and Devices are both aggregated by property, so they should equal the chart totals.
  // (Pages are aggregated per page, so their sum may legitimately exceed the chart; it is never reconciled.)
  const sum = (rows: { clicks: number; impressions: number }[]) => ({ clicks: rows.reduce((a, r) => a + r.clicks, 0), impressions: rows.reduce((a, r) => a + r.impressions, 0) });
  for (const [label, rows] of [["Countries", countries], ["Devices", devices]] as const) {
    if (!rows.length) continue;
    const s = sum(rows);
    if (s.clicks !== summary.clicks || s.impressions !== summary.impressions) warnings.push(`${label}.csv totals (${s.clicks} clicks, ${s.impressions} impressions) differ from the chart totals (${summary.clicks}, ${summary.impressions}). The export was kept as given.`);
  }
  warnings.push("Google writes values it cannot show as zeros in this download, so a zero is a zero as exported, not proof of no activity. The newest days can still change.");

  return {
    ok: true,
    warnings,
    snapshot: {
      series: GOOGLE_AI_SERIES,
      property: named.property as string,
      search_type: "web_text",
      exported_on: named.exported_on,
      period: { from, to },
      filters: filters.rows,
      days, pages, countries, devices,
      summary: {
        clicks: summary.clicks, impressions: summary.impressions, days_reported: days.length,
        zero_impression_days: days.filter((d) => d.impressions === 0).length, missing_days: missing,
      },
    },
  };
}

/** Reads a zip's bytes and parses it. The only entry point the admin action uses. */
export function parseGoogleAiZip(bytes: Uint8Array, fileName: string | null | undefined, siteHost: string | null, limits?: ZipLimits): SnapshotParse {
  const lookup = new Map(EXPORT_FILE_NAMES.map((n) => [n.toLowerCase(), n] as const));
  const zip = readZip(bytes, (base) => lookup.get(base.toLowerCase()) ?? null, limits);
  if (!zip.ok) return { ok: false, errors: [zip.error], warnings: [] };
  return parseGoogleAiExport({ files: zip.files as Partial<Record<ExportFileName, string>>, fileName, siteHost });
}

/** Stable text of the content that defines a snapshot (not when it was exported or imported), for dedup. */
export function canonicalSnapshot(s: GoogleAiSnapshot): string {
  return JSON.stringify({
    series: s.series, property: s.property, search_type: s.search_type, period: s.period,
    days: s.days.map((d) => [d.day, d.clicks, d.impressions]),
    pages: s.pages.map((p) => [p.page, p.clicks, p.impressions]),
    countries: s.countries.map((r) => [r.name, r.clicks, r.impressions]),
    devices: s.devices.map((r) => [r.name, r.clicks, r.impressions]),
  });
}

export type Freshness = { stale: boolean; days_old: number };
/** Days between the last reported day and `today` (UTC). Stale when it exceeds STALE_AFTER_DAYS. */
export function freshnessOf(periodTo: string, today: string): Freshness {
  const days_old = Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${periodTo}T00:00:00Z`)) / 86_400_000));
  return { stale: days_old > STALE_AFTER_DAYS, days_old };
}
