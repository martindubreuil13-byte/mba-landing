import { describe, expect, it } from "vitest";
import { canonicalSnapshot, freshnessOf, parseExportFileName, parseGoogleAiExport, parseGoogleAiZip, propertyHost, STALE_AFTER_DAYS } from "./google-ai-snapshot-model";
import { syntheticGoogleAiExport } from "./google-ai-synthetic-export";
import { buildZip } from "./zip-lite-build";

const HOST = "example.invalid";
const make = (o: Partial<Parameters<typeof syntheticGoogleAiExport>[0]> = {}) => syntheticGoogleAiExport({ to: "2026-12-23", exportedOn: "2026-12-26", ...o });
const parse = (e: ReturnType<typeof make>, host: string | null = HOST) => parseGoogleAiExport({ files: e.files, fileName: e.fileName, siteHost: host });
const errorsOf = (r: ReturnType<typeof parseGoogleAiExport>) => (r.ok ? [] : r.errors);

describe("export file name", () => {
  it("reads the property, the report and the export date", () => {
    expect(parseExportFileName("https___example.invalid_-Performance-on-Search-Generative-AI-Features-2026-12-26.zip")).toEqual({ property: "https://example.invalid/", report: "generative_ai", exported_on: "2026-12-26" });
    expect(parseExportFileName("/Users/x/Downloads/https___example.invalid_-Performance-on-Search-2026-12-26.zip").report).toBe("web");
    expect(parseExportFileName("sc-domain_example.invalid-Performance-on-Search-Generative-AI-Features-2026-12-26.zip").property).toBe("sc-domain:example.invalid");
    expect(parseExportFileName("renamed.zip").report).toBe("unknown");
    expect(parseExportFileName(null).report).toBe("unknown");
  });
  it("compares hosts without www", () => {
    expect(propertyHost("https://www.example.invalid/")).toBe("example.invalid");
    expect(propertyHost("sc-domain:Example.Invalid")).toBe("example.invalid");
  });
});

describe("a valid synthetic export", () => {
  const e = make();
  const r = parse(e);
  it("parses into one snapshot with the right period, totals and provenance", () => {
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s = r.snapshot;
    expect(s.series).toBe("generative_ai");
    expect(s.property).toBe("https://example.invalid/");
    expect(s.period).toEqual({ from: e.from, to: "2026-12-23" });
    expect(s.days).toHaveLength(28);
    expect(s.summary.clicks).toBe(e.totals.clicks);
    expect(s.summary.impressions).toBe(e.totals.impressions);
    expect(s.filters).toEqual([{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Last 28 days" }]);
    expect(s.exported_on).toBe("2026-12-26");
    expect(s.countries.length).toBe(3);
    expect(s.devices.length).toBe(3);
  });
  it("keeps zero-impression days (blank CTR) as zero days, not as missing", () => {
    if (!r.ok) throw new Error("fixture");
    expect(r.snapshot.summary.zero_impression_days).toBeGreaterThan(0);
    expect(r.snapshot.summary.missing_days).toEqual([]);
    expect(r.snapshot.days.filter((d) => d.impressions === 0).every((d) => d.clicks === 0)).toBe(true);
  });
  it("reconciles Countries and Devices to the chart without warnings, and warns that zeros are as exported", () => {
    if (!r.ok) throw new Error("fixture");
    expect(r.warnings.some((w) => /differ from the chart totals/.test(w))).toBe(false);
    expect(r.warnings.some((w) => /zeros in this download/.test(w))).toBe(true);
  });
  it("holds no query and no position anywhere", () => {
    if (!r.ok) throw new Error("fixture");
    expect(JSON.stringify(r.snapshot)).not.toMatch(/"query"|"position"|keyword/i);
  });
  it("is the same snapshot whatever the row order or export date, and a different one when a number changes", () => {
    if (!r.ok) throw new Error("fixture");
    const shuffled = make({ exportedOn: "2026-12-27", mutate: (f) => { const [h, ...rows] = f["Chart.csv"].split("\n"); f["Chart.csv"] = [h, ...rows.reverse()].join("\n"); } });
    const s2 = parse(shuffled);
    if (!s2.ok) throw new Error("fixture");
    expect(canonicalSnapshot(s2.snapshot)).toBe(canonicalSnapshot(r.snapshot));
    const changed = make({ mutate: (f) => { f["Chart.csv"] = f["Chart.csv"].replace(/\n(\d{4}-\d{2}-\d{2}),0,(\d+)/, "\n$1,0,$2999"); } });
    const s3 = parse(changed);
    expect(s3.ok && canonicalSnapshot(s3.snapshot) !== canonicalSnapshot(r.snapshot)).toBe(true);
  });
});

describe("what is refused", () => {
  it("the ordinary Web export (the report name is not in the file name)", () => {
    const e = make();
    const r = parseGoogleAiExport({ files: e.files, fileName: "https___example.invalid_-Performance-on-Search-2026-12-26.zip", siteHost: HOST });
    expect(errorsOf(r).join(" ")).toMatch(/ordinary Web search export/);
  });
  it("a renamed file", () => {
    const e = make();
    expect(errorsOf(parseGoogleAiExport({ files: e.files, fileName: "export.zip", siteHost: HOST })).join(" ")).toMatch(/do not rename it/);
  });
  it("another property", () => {
    const e = make({ property: "https___other.invalid_" });
    expect(errorsOf(parse(e)).join(" ")).toMatch(/not for example\.invalid/);
  });
  it("a filtered export", () => {
    const e = make({ filters: [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Last 28 days" }, { filter: "Page", value: "Contains: /answers" }] });
    expect(errorsOf(parse(e)).join(" ")).toMatch(/was filtered \(Page\)/);
  });
  it("another search type", () => {
    for (const [value, re] of [["Web (multimodal)", /multimodal/], ["Image", /not Web/], ["Web", /not Web \(text-based\)/]] as const) {
      const e = make({ filters: [{ filter: "Search type", value }, { filter: "Date", value: "Last 28 days" }] });
      expect(errorsOf(parse(e)).join(" "), value).toMatch(re);
    }
  });
  it("a missing Chart or Filters sheet", () => {
    const e = make();
    const noFilters = { ...e.files }; delete noFilters["Filters.csv"];
    expect(errorsOf(parseGoogleAiExport({ files: noFilters, fileName: e.fileName, siteHost: HOST })).join(" ")).toMatch(/Filters\.csv is missing/);
    const noChart = { ...e.files }; delete noChart["Chart.csv"];
    expect(errorsOf(parseGoogleAiExport({ files: noChart, fileName: e.fileName, siteHost: HOST })).join(" ")).toMatch(/Chart\.csv is missing/);
  });
  it("bad numbers, duplicate days, impossible clicks and a chart dated after the export", () => {
    const bad = (mut: (c: string) => string, re: RegExp) => expect(errorsOf(parse(make({ mutate: (f) => { f["Chart.csv"] = mut(f["Chart.csv"]); } }))).join(" ")).toMatch(re);
    bad((c) => c.replace(/\n(\d{4}-\d{2}-\d{2}),(\d+),(\d+)/, "\n$1,9,3"), /exceed impressions/);
    bad((c) => `${c}\n${c.split("\n")[1]}`, /more than once/);
    bad((c) => c.replace(/\n\d{4}-\d{2}-\d{2},/, "\n12/25/2026,"), /YYYY-MM-DD/);
    expect(errorsOf(parse(make({ to: "2026-12-30" }))).join(" ")).toMatch(/after the export date/);
  });
  it("a Countries or Devices sheet that is malformed", () => {
    expect(errorsOf(parse(make({ mutate: (f) => { f["Countries.csv"] = "Country,Clicks\nFreedonia,1"; } }))).join(" ")).toMatch(/Countries\.csv must have the columns/);
    expect(errorsOf(parse(make({ mutate: (f) => { f["Devices.csv"] = "Device,Clicks,Impressions,CTR\nMobile,5,2,"; } }))).join(" ")).toMatch(/clicks exceed impressions/);
  });
});

describe("what is accepted with a warning, never silently", () => {
  it("missing days are listed as missing, not zero", () => {
    const e = make({ mutate: (f) => { const rows = f["Chart.csv"].split("\n"); rows.splice(10, 2); f["Chart.csv"] = rows.join("\n"); } });
    const r = parse(e);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.snapshot.summary.missing_days).toHaveLength(2);
    expect(r.warnings.join(" ")).toMatch(/absent from the chart/);
  });
  it("a Filters date that disagrees with the chart", () => {
    const r = parse(make({ filters: [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Last 7 days" }] }));
    expect(r.ok && r.warnings.join(" ")).toMatch(/says "Last 7 days" but the chart spans 28 days/);
  });
  it("a custom date filter is recorded, not guessed", () => {
    const r = parse(make({ filters: [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Custom (2026-11-26 - 2026-12-23)" }] }));
    expect(r.ok && r.warnings.join(" ")).toMatch(/could not be checked against the chart/);
  });
  it("breakdown totals that differ from the chart", () => {
    const r = parse(make({ mutate: (f) => { f["Devices.csv"] = "Device,Clicks,Impressions,CTR\nMobile,0,1,0.0%"; } }));
    expect(r.ok && r.warnings.join(" ")).toMatch(/Devices\.csv totals .* differ from the chart totals/);
  });
  it("a Pages sheet whose total exceeds the chart is not treated as an error (per-page counting)", () => {
    const r = parse(make());
    if (!r.ok) throw new Error("fixture");
    expect(r.snapshot.pages.reduce((a, p) => a + p.impressions, 0)).toBeGreaterThanOrEqual(r.snapshot.summary.impressions);
    expect(r.warnings.join(" ")).not.toMatch(/Pages\.csv totals/);
  });
});

describe("the whole zip", () => {
  it("parses end to end", () => {
    const e = make();
    const r = parseGoogleAiZip(e.bytes, e.fileName, HOST);
    expect(r.ok && r.snapshot.summary.impressions).toBe(e.totals.impressions);
  });
  it("reports a clear error for a zip with the wrong content", () => {
    const r = parseGoogleAiZip(buildZip([{ name: "readme.txt", content: "hi" }]), make().fileName, HOST);
    expect(r.ok).toBe(false);
    expect(errorsOf(r).join(" ")).toMatch(/Chart\.csv is missing/);
  });
});

describe("freshness", () => {
  it("is stale only after the threshold, and counts days from the last reported day", () => {
    expect(freshnessOf("2026-12-24", "2026-12-27")).toEqual({ stale: false, days_old: 3 });
    expect(freshnessOf("2026-12-17", "2026-12-27")).toEqual({ stale: false, days_old: STALE_AFTER_DAYS });
    expect(freshnessOf("2026-12-16", "2026-12-27")).toEqual({ stale: true, days_old: 11 });
    expect(freshnessOf("2026-12-30", "2026-12-27").days_old).toBe(0);
  });
});
