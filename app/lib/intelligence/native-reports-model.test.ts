import { describe, expect, it } from "vitest";
import {
  coverageOf, eachDay, formatPercent, MAX_NATIVE_ROWS, parseNativeExport, summarizeBing, summarizeGoogle,
  type BingDay, type GoogleDay,
} from "./native-reports-model";
import { BING_DATES_CSV, BING_PAGES_CSV, GOOGLE_DATES_CSV, GOOGLE_EXPECTED, GOOGLE_PAGES_CSV } from "./ai-visibility-fixtures";

const g = (csv: string, table: "dates" | "pages" = "dates", expected?: { from: string; to: string }) => parseNativeExport("google", table, csv, expected);
const b = (csv: string, table: "dates" | "pages" = "dates") => parseNativeExport("bing", table, csv);

describe("native export validation: Google", () => {
  it("accepts the illustrative fixtures with no errors or warnings", () => {
    for (const [csv, table] of [[GOOGLE_DATES_CSV, "dates"], [GOOGLE_PAGES_CSV, "pages"]] as const) {
      const r = g(csv, table, GOOGLE_EXPECTED);
      expect(r.errors).toEqual([]);
      expect(r.warnings).toEqual([]);
      expect(r.parsed?.rows.length).toBeGreaterThan(5);
    }
  });

  it("parses percentages, fractions and thousands separators", () => {
    const r = g('Date,Clicks,Impressions,CTR\n2026-12-01,"1,200","20,000",6%\n2026-12-02,1,100,0.01');
    expect(r.errors).toEqual([]);
    expect(r.parsed?.rows).toMatchObject([{ clicks: 1200, impressions: 20000, ctr_reported: 0.06 }, { clicks: 1, impressions: 100, ctr_reported: 0.01 }]);
  });

  it("rejects what it cannot trust: bad dates, blanks, duplicates, clicks above impressions, ambiguous CTR", () => {
    expect(g("Date,Clicks,Impressions\n01/12/2026,1,2").errors[0]).toMatch(/YYYY-MM-DD/);
    expect(g("Date,Clicks,Impressions\n2026-02-30,1,2").errors[0]).toMatch(/YYYY-MM-DD/);
    expect(g("Date,Clicks,Impressions\n2026-12-01,,2").errors[0]).toMatch(/whole numbers/);
    expect(g("Date,Clicks,Impressions\n2026-12-01,1,2\n2026-12-01,1,2").errors[0]).toMatch(/more than once/);
    expect(g("Date,Clicks,Impressions\n2026-12-01,5,2").errors[0]).toMatch(/exceed impressions/);
    expect(g("Date,Clicks,Impressions,CTR\n2026-12-01,1,2,50").errors[0]).toMatch(/not a percentage/);
    expect(g("Date,Clicks,Impressions\n2026-12-01,-1,2").errors[0]).toMatch(/whole numbers/);
    expect(g("Date,Clicks,Impressions\n2026-12-01,1.5,2").errors[0]).toMatch(/whole numbers/);
  });

  it("never returns partial rows when any row is invalid", () => {
    const r = g("Date,Clicks,Impressions\n2026-12-01,1,2\n2026-12-02,x,2");
    expect(r.parsed).toBeNull();
    expect(r.errors).toHaveLength(1);
  });

  it("reports missing columns by name and tolerates alias headers and column order", () => {
    expect(g("Date,Clicks\n2026-12-01,1").errors[0]).toMatch(/Missing required column\(s\): Impressions/);
    const r = g("impressions,Day,clicks\n10,2026-12-01,1");
    expect(r.errors).toEqual([]);
    expect(r.parsed?.rows).toEqual([{ day: "2026-12-01", clicks: 1, impressions: 10, ctr_reported: null }]);
  });

  it("warns, rather than fails, when reported CTR disagrees with clicks ÷ impressions, and when a day is outside the expected period", () => {
    const r = g("Date,Clicks,Impressions,CTR\n2026-12-01,1,100,9%\n2027-01-01,1,100,1%", "dates", { from: "2026-12-01", to: "2026-12-31" });
    expect(r.errors).toEqual([]);
    expect(r.warnings.some((w) => /reported CTR differs/.test(w))).toBe(true);
    expect(r.warnings.some((w) => /outside the expected period/.test(w))).toBe(true);
  });

  it("parses the pages table and requires URLs or paths", () => {
    expect(g("Top pages,Clicks,Impressions\n/answers,1,2\nhttps://example.invalid/x,0,4", "pages").errors).toEqual([]);
    expect(g("Top pages,Clicks,Impressions\njavascript:alert(1),1,2", "pages").errors[0]).toMatch(/must be a URL or a path/);
    expect(g("Top pages,Clicks,Impressions\n//evil.example,1,2", "pages").errors[0]).toMatch(/must be a URL or a path/);
    expect(g("Top pages,Clicks,Impressions\n/a,1,2\n/a,1,2", "pages").errors[0]).toMatch(/more than once/);
  });

  it("bounds the input: row count and size", () => {
    const rows = Array.from({ length: MAX_NATIVE_ROWS + 1 }, (_, i) => `/p${i},1,2`).join("\n");
    expect(g(`Top pages,Clicks,Impressions\n${rows}`, "pages").errors[0]).toMatch(/At most/);
    expect(g(`Date,Clicks,Impressions\n${"x".repeat(1_100_000)}`).errors[0]).toMatch(/larger than/);
    expect(g("").errors[0]).toMatch(/header row/);
  });
});

describe("native export validation: Bing", () => {
  it("accepts the illustrative fixtures", () => {
    expect(b(BING_DATES_CSV).errors).toEqual([]);
    expect(b(BING_PAGES_CSV, "pages").errors).toEqual([]);
  });

  it("requires citations as whole numbers and treats cited pages as optional", () => {
    expect(b("Date,Citations\n2026-12-01,3").parsed?.rows).toEqual([{ day: "2026-12-01", citations: 3, cited_pages: null }]);
    expect(b("Date,Citations\n2026-12-01,3.5").errors[0]).toMatch(/whole number/);
    expect(b("Date,Citations,Cited pages\n2026-12-01,3,two").errors[0]).toMatch(/must be a number/);
    expect(b("Date,Clicks\n2026-12-01,3").errors[0]).toMatch(/Missing required column\(s\): Citations/);
  });
});

describe("summaries never invent a zero", () => {
  it("lists missing days inside the period as missing, not zero", () => {
    const parsed = g("Date,Clicks,Impressions\n2026-12-01,1,10\n2026-12-03,2,20", "dates", { from: "2026-12-01", to: "2026-12-05" }).parsed;
    const days = parsed!.rows as GoogleDay[];
    const s = summarizeGoogle(days, { from: "2026-12-01", to: "2026-12-05" });
    expect(s).toMatchObject({ clicks: 3, impressions: 30 });
    expect(s.coverage).toMatchObject({ days_in_period: 5, days_with_data: 2, missing_days: ["2026-12-02", "2026-12-04", "2026-12-05"] });
  });

  it("returns CTR null (Unavailable) when there are no impressions, and for an empty export", () => {
    expect(summarizeGoogle([{ day: "2026-12-01", clicks: 0, impressions: 0, ctr_reported: null }]).ctr).toBeNull();
    expect(summarizeGoogle([]).ctr).toBeNull();
    expect(summarizeGoogle([]).coverage).toBeNull();
    expect(formatPercent(null)).toBe("Unavailable");
  });

  it("averages cited pages only over days that report a figure", () => {
    const days: BingDay[] = [{ day: "2026-12-01", citations: 4, cited_pages: 2 }, { day: "2026-12-02", citations: 1, cited_pages: null }, { day: "2026-12-03", citations: 0, cited_pages: 0 }];
    expect(summarizeBing(days).avg_cited_pages_per_day).toBe(1);
    expect(summarizeBing([{ day: "2026-12-01", citations: 4, cited_pages: null }]).avg_cited_pages_per_day).toBeNull();
    expect(summarizeBing(days).citations).toBe(5);
  });

  it("derives the period from the data when none is expected, and rejects impossible ranges", () => {
    expect(coverageOf(["2026-12-03", "2026-12-01"])).toMatchObject({ from: "2026-12-01", to: "2026-12-03", missing_days: ["2026-12-02"] });
    expect(eachDay("2026-12-05", "2026-12-01")).toEqual([]);
    expect(eachDay("nope", "2026-12-01")).toEqual([]);
  });

  it("the Google fixture shows a two-day reporting lag as missing, not as zeros", () => {
    const days = g(GOOGLE_DATES_CSV, "dates", GOOGLE_EXPECTED).parsed!.rows as GoogleDay[];
    const s = summarizeGoogle(days, GOOGLE_EXPECTED);
    expect(s.coverage?.missing_days).toEqual(["2026-12-23", "2026-12-24"]);
    expect(days.every((d) => d.impressions > 0)).toBe(true);
  });
});
