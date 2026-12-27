import { buildZip } from "./zip-lite-build";

/**
 * SYNTHETIC Search Console "Generative AI features" export, shaped like the real one (Chart, Pages, Countries, Devices,
 * Filters; ISO dates; blank CTR on zero-impression days; "Top pages" column). Every value is invented: fictional pages on
 * example.invalid and fictional countries. For tests and the local preview only. No app code may import this file
 * (a test enforces it), and nothing here is derived from any real export.
 */
export type SyntheticOptions = {
  to: string; // last day, YYYY-MM-DD
  days?: number;
  exportedOn?: string;
  property?: string; // as it appears in the file name, e.g. "https___example.invalid_"
  filters?: { filter: string; value: string }[];
  mutate?: (files: Record<string, string>) => void;
};

const DAY_MS = 86_400_000;
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const pct = (c: number, i: number) => (i > 0 ? `${((c / i) * 100).toFixed(1)}%` : "");

export function syntheticGoogleAiExport(o: SyntheticOptions) {
  const days = o.days ?? 28;
  const from = addDays(o.to, -(days - 1));
  const exportedOn = o.exportedOn ?? addDays(o.to, 2);
  const rows: { day: string; clicks: number; impressions: number }[] = [];
  for (let i = 0; i < days; i++) {
    const impressions = i % 9 === 4 ? 0 : 3 + ((i * 7) % 11);
    const clicks = impressions > 0 && i % 6 === 1 ? 1 : 0;
    rows.push({ day: addDays(from, i), clicks, impressions });
  }
  const totalC = rows.reduce((a, r) => a + r.clicks, 0);
  const totalI = rows.reduce((a, r) => a + r.impressions, 0);
  const split = (total: number, weights: number[]) => {
    const parts = weights.map((w) => Math.floor((total * w) / weights.reduce((a, b) => a + b, 0)));
    parts[0] += total - parts.reduce((a, b) => a + b, 0);
    return parts;
  };
  const table = (head: string, names: string[], wI: number[], wC: number[]) => {
    const imp = split(totalI, wI);
    const clk = split(totalC, wC).map((c, i) => Math.min(c, imp[i]));
    clk[0] += totalC - clk.reduce((a, b) => a + b, 0);
    return `${head},Clicks,Impressions,CTR\n${names.map((n, i) => `${n},${clk[i]},${imp[i]},${pct(clk[i], imp[i])}`).join("\n")}`;
  };
  const pageNames = ["answers/example-topic-one", "answers/example-topic-two", "guides/example-guide", "about"];
  const impP = split(Math.round(totalI * 1.1), [5, 3, 2, 1]);
  const clkP = split(totalC, [4, 2, 1, 1]).map((c, i) => Math.min(c, impP[i]));
  const files: Record<string, string> = {
    "Chart.csv": `Date,Clicks,Impressions,CTR\n${rows.map((r) => `${r.day},${r.clicks},${r.impressions},${pct(r.clicks, r.impressions)}`).join("\n")}`,
    "Pages.csv": `Top pages,Clicks,Impressions,CTR\n${pageNames.map((p, i) => `https://example.invalid/${p},${clkP[i]},${impP[i]},${pct(clkP[i], impP[i])}`).join("\n")}`,
    "Countries.csv": table("Country", ["Freedonia", "Sylvania", "Ruritania"], [6, 3, 1], [3, 2, 1]),
    "Devices.csv": table("Device", ["Mobile", "Desktop", "Tablet"], [5, 4, 1], [3, 2, 1]),
    "Filters.csv": `Filter,Value\n${(o.filters ?? [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: `Last ${days} days` }]).map((f) => `${f.filter},${f.value}`).join("\n")}`,
  };
  o.mutate?.(files);
  const fileName = `${o.property ?? "https___example.invalid_"}-Performance-on-Search-Generative-AI-Features-${exportedOn}.zip`;
  const bytes = buildZip(Object.entries(files).map(([name, content]) => ({ name, content, deflate: name !== "Filters.csv" })));
  return { fileName, files, bytes, from, to: o.to, exportedOn, totals: { clicks: totalC, impressions: totalI } };
}
