import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/app/lib/seo";
import { parseGoogleAiZip, propertyHost } from "./google-ai-snapshot-model";

/**
 * LOCAL ONLY. Skipped unless GSC_EXPORT_ZIP points at a real Search Console "Generative AI features" export:
 *   GSC_EXPORT_ZIP="$HOME/Downloads/<export>.zip" npx vitest run app/lib/intelligence/google-ai-export.local.test.ts
 * It checks that the parser's summary matches the source, recomputed independently (system `unzip` and plain string
 * splitting, sharing no code with the parser). It reads the file in place, writes nothing, sends nothing, and asserts
 * booleans only so that a failure can never print business figures. The export is private: never commit it.
 */
const zipPath = process.env.GSC_EXPORT_ZIP;
const unzipText = (entry: string) => execFileSync("unzip", ["-p", zipPath as string, entry], { encoding: "utf8", maxBuffer: 5_000_000 });
const rowsOf = (text: string) => text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim()).slice(1).map((l) => l.split(","));
const total = (rows: string[][], col: number) => rows.reduce((a, r) => a + Number(r[col]), 0);

describe.skipIf(!zipPath)("the real export (local only, booleans only)", () => {
  // Lazy: describe.skipIf still runs this body, and without the env var there is no file to read.
  let cached: ReturnType<typeof parseGoogleAiZip> | null = null;
  const load = () => (cached ??= parseGoogleAiZip(new Uint8Array(readFileSync(zipPath as string)), basename(zipPath as string), propertyHost(SITE_URL)));

  it("is accepted as a Generative AI features snapshot for this site", () => {
    expect(load().ok).toBe(true);
  });

  it("matches the source: days, period, clicks and impressions, recomputed independently", () => {
    const parsed = load();
    if (!parsed.ok) throw new Error("not parsed");
    const chart = rowsOf(unzipText("Chart.csv"));
    const dates = chart.map((r) => r[0]).sort();
    expect(parsed.snapshot.days.length === chart.length).toBe(true);
    expect(parsed.snapshot.period.from === dates[0] && parsed.snapshot.period.to === dates.at(-1)).toBe(true);
    expect(parsed.snapshot.summary.clicks === total(chart, 1)).toBe(true);
    expect(parsed.snapshot.summary.impressions === total(chart, 2)).toBe(true);
    expect(parsed.snapshot.summary.zero_impression_days === chart.filter((r) => Number(r[2]) === 0).length).toBe(true);
  });

  it("matches the source for pages, countries and devices (row counts and totals)", () => {
    const parsed = load();
    if (!parsed.ok) throw new Error("not parsed");
    const pages = rowsOf(unzipText("Pages.csv"));
    const countries = rowsOf(unzipText("Countries.csv"));
    const devices = rowsOf(unzipText("Devices.csv"));
    expect(parsed.snapshot.pages.length === pages.length).toBe(true);
    expect(parsed.snapshot.countries.length === countries.length).toBe(true);
    expect(parsed.snapshot.devices.length === devices.length).toBe(true);
    expect(parsed.snapshot.pages.reduce((a, p) => a + p.impressions, 0) === total(pages, 2)).toBe(true);
    expect(parsed.snapshot.countries.reduce((a, p) => a + p.clicks, 0) === total(countries, 1)).toBe(true);
    expect(parsed.snapshot.devices.reduce((a, p) => a + p.impressions, 0) === total(devices, 2)).toBe(true);
  });

  it("reconciles: Countries and Devices equal the chart, and the parser raised no reconciliation warning", () => {
    const parsed = load();
    if (!parsed.ok) throw new Error("not parsed");
    expect(parsed.warnings.some((w) => /differ from the chart totals/.test(w))).toBe(false);
  });

  it("records the Filters sheet as provenance and finds no extra filter", () => {
    const parsed = load();
    if (!parsed.ok) throw new Error("not parsed");
    expect(parsed.snapshot.filters.length === rowsOf(unzipText("Filters.csv")).length).toBe(true);
    expect(parsed.snapshot.filters.every((f) => ["search type", "date"].includes(f.filter.toLowerCase()))).toBe(true);
  });

  it("carries no query and no position", () => {
    const parsed = load();
    if (!parsed.ok) throw new Error("not parsed");
    expect(/"query"|"position"/i.test(JSON.stringify(parsed.snapshot))).toBe(false);
  });
});
