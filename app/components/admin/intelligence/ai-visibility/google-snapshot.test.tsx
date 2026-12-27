import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadAnswerMonitoring, loadBingAi, loadGoogleAi, type GoogleAiData, type SectionState } from "@/app/lib/intelligence/ai-visibility";
import { loadGoogleAiSnapshotSection, propertyCandidates } from "@/app/lib/intelligence/google-ai-section";
import { canonicalSnapshot, parseGoogleAiExport } from "@/app/lib/intelligence/google-ai-snapshot-model";
import { saveSnapshot, SnapshotStoreError, type SnapshotRow, type SnapshotStore } from "@/app/lib/intelligence/google-ai-snapshot-store";
import { syntheticGoogleAiExport } from "@/app/lib/intelligence/google-ai-synthetic-export";
import { buildExecutiveModel, type ExecutiveInput } from "@/app/lib/intelligence/executive-summary";
import type { AiReferrals } from "@/app/lib/intelligence/reports";
import { ExecutiveCockpit } from "./ExecutiveCockpit";
import { GoogleReportView } from "./NativeReportView";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const TODAY = "2026-12-27";
const refs = (): AiReferrals => ({ total_sessions: 1000, ai_sessions: 150, platforms: [{ key: "ChatGPT", sessions: 150, engaged: 50, engaged_ms: 1000, conversions: 3 }], landing: [{ key: "/answers/x", sessions: 70, conversions: 2 }], evidence: [], trend: [4, 6, 3, 9].map((n, i) => ({ day: `2026-12-0${i + 1}`, n })) });

function memory(rows: SnapshotRow[] = [], failure?: SnapshotStoreError | Error): SnapshotStore {
  const m = new Map(rows.map((r) => [`${r.property}|${r.series}`, r]));
  return {
    async get(p, s) { if (failure) throw failure; return m.get(`${p}|${s}`) ?? null; },
    async insert(r) { m.set(`${r.property}|${r.series}`, r); return "ok"; },
    async replace(r) { m.set(`${r.property}|${r.series}`, r); return "ok"; },
  };
}
async function savedRow(to: string, o: { property?: string; mutate?: (f: Record<string, string>) => void } = {}): Promise<SnapshotRow> {
  const e = syntheticGoogleAiExport({ to, exportedOn: to, property: o.property, mutate: o.mutate });
  const host = o.property?.includes("sc-domain") ? "example.invalid" : "example.invalid";
  const r = parseGoogleAiExport({ files: e.files, fileName: e.fileName, siteHost: host });
  if (!r.ok) throw new Error(r.errors.join(" "));
  const store = memory();
  const out = await saveSnapshot(store, r.snapshot, { sha256: createHash("sha256").update(canonicalSnapshot(r.snapshot)).digest("hex"), warnings: r.warnings, now: new Date("2026-12-27T09:00:00Z") });
  if (out.status !== "created") throw new Error("fixture");
  return out.row;
}
const section = async (store: SnapshotStore, today = TODAY) => loadGoogleAiSnapshotSection({ store, properties: propertyCandidates("example.invalid"), today });
const input = (google: SectionState<GoogleAiData>): ExecutiveInput => ({ illustrative: false, rangeLabel: "Last 30 days", current: refs(), previous: refs(), google, bing: loadBingAi({}), monitoring: loadAnswerMonitoring({}) });

describe("loading the Google section from a saved snapshot", () => {
  it("nothing saved: unavailable, 'not imported', never a figure", async () => {
    const s = await section(memory());
    expect(s).toMatchObject({ status: "unavailable", kind: "not_imported" });
    expect(JSON.stringify(s)).not.toMatch(/"impressions":|"clicks":/);
  });

  it("a table that is not installed yet reads as nothing imported, not as a failure", async () => {
    expect(await section(memory([], new SnapshotStoreError("not_installed", "no table")))).toMatchObject({ status: "unavailable", kind: "not_imported" });
  });

  it("any other failure is 'read failed': distinct from nothing imported and from a zero", async () => {
    for (const failure of [new SnapshotStoreError("read_failed", "boom"), new Error("Supabase is not configured")]) {
      const s = await section(memory([], failure));
      expect(s).toMatchObject({ status: "unavailable", kind: "read_failed" });
      if (s.status === "unavailable") {
        expect(s.reason).toMatch(/not a zero/);
        expect(s.meta.last_update).toMatch(/^Unknown/);
        expect(s.meta.period).toBe("Unknown");
        expect(JSON.stringify(s.meta)).not.toMatch(/Never imported/);
      }
    }
  });

  it("a fresh snapshot is available with figures as exported and full provenance", async () => {
    const row = await savedRow("2026-12-24");
    const s = await section(memory([row]));
    expect(s.status).toBe("available");
    if (s.status !== "available") return;
    expect(s.illustrative).toBe(false);
    expect(s.data.summary.impressions).toBe(row.summary.impressions);
    expect(s.data.summary.coverage?.days_with_data).toBe(28);
    expect(s.snapshot).toMatchObject({ property: "https://example.invalid/", revision: 1, period_to: "2026-12-24", freshness: { stale: false, days_old: 3 }, ref: row.content_sha256.slice(0, 8) });
    expect(s.meta.source).toMatch(/saved export snapshot/);
    expect(s.meta.last_update).toBe("Imported 2026-12-27; last reported day 2026-12-24");
  });

  it("an old snapshot is still real data, flagged stale", async () => {
    const s = await section(memory([await savedRow("2026-12-01")]));
    expect(s.status === "available" && s.snapshot?.freshness).toEqual({ stale: true, days_old: 26 });
  });

  it("finds the snapshot under a domain property too", async () => {
    const row = await savedRow("2026-12-24");
    const s = await section(memory([{ ...row, property: "sc-domain:example.invalid" }]));
    expect(s.status === "available" && s.snapshot?.property).toBe("sc-domain:example.invalid");
    expect(propertyCandidates("example.invalid")).toEqual(["https://example.invalid/", "https://www.example.invalid/", "sc-domain:example.invalid"]);
  });
});

describe("executive view of the Google source", () => {
  it("fresh snapshot: a measured card with the figure as exported, its period, and no invented comparison", async () => {
    const g = await section(memory([await savedRow("2026-12-24")]));
    const m = buildExecutiveModel(input(g));
    const card = m.cards[1];
    expect(card).toMatchObject({ state: "snapshot", statusLabel: "Imported snapshot", period: expect.stringMatching(/^2026-11-27 to 2026-12-24$/), change: null });
    expect(card.metric?.unit).toMatch(/as exported/);
    expect(card.spark?.points.length).toBeGreaterThan(1);
    expect(m.connected).toBe(2);
    expect(m.subline).toBe("AI visitors and Google AI have data. Bing AI and AI recommendations are not connected yet.");
    expect(m.insights.join(" ")).toMatch(/Google's AI features showed the site in \d+ impressions? and \d+ clicks? from 2026-11-27 to 2026-12-24 \(saved export, imported 2026-12-27\)\..*never added together/);
    expect(m.nextSteps.map((s) => s.href)).not.toContain("/admin/intelligence/ai-visibility/google-snapshot");
  });

  it("stale snapshot: flagged stale, and the next step is to save a fresher export", async () => {
    const m = buildExecutiveModel(input(await section(memory([await savedRow("2026-12-01")]))));
    expect(m.cards[1]).toMatchObject({ state: "stale", statusLabel: "Stale snapshot" });
    expect(m.cards[1].secondary).toMatch(/26 days old/);
    expect(m.nextSteps[0]).toMatchObject({ href: "/admin/intelligence/ai-visibility/google-snapshot", action: "Save an export" });
    expect(m.nextSteps[0].text).toMatch(/26 days old/);
  });

  it("an exported zero is shown as a zero, with the 'as exported' caveat, never as 'unavailable'", async () => {
    const row = await savedRow("2026-12-24");
    const zero: SnapshotRow = { ...row, days: row.days.map((d) => ({ ...d, clicks: 0, impressions: 0 })), summary: { ...row.summary, clicks: 0, impressions: 0 } };
    const card = buildExecutiveModel(input(await section(memory([zero])))).cards[1];
    expect(card.metric?.value).toBe("0");
    expect(card.note).toMatch(/0 clicks on those results\. A zero is as exported/);
    expect(card.spark).toBeNull();
  });

  it("read failure: no figure, no trend, says it is not a zero, and does not call the source 'not connected'", async () => {
    const g = await section(memory([], new Error("x")));
    const m = buildExecutiveModel(input(g));
    expect(m.cards[1]).toMatchObject({ state: "error", statusLabel: "Couldn't read", metric: null, spark: null });
    expect(m.cards[1].note).toMatch(/not a zero/);
    expect(m.subline).toMatch(/Google AI could not be read just now/);
    expect(m.subline).not.toMatch(/Google AI.*not connected/);
    expect(m.insights.join(" ")).toMatch(/could not be read, so no Google figure is shown/);
    expect(m.connected).toBe(1);
  });

  it("nothing saved: not connected, and the next step points at the snapshot page", async () => {
    const m = buildExecutiveModel(input(await section(memory())));
    expect(m.cards[1]).toMatchObject({ state: "not_connected", metric: null });
    expect(m.nextSteps[0].href).toBe("/admin/intelligence/ai-visibility/google-snapshot");
  });

  it("illustrative mode is untouched: fixtures only, no snapshot, nothing counted as connected", () => {
    const m = buildExecutiveModel({ ...input(loadGoogleAi({ WI_ILLUSTRATIVE_PREVIEW: "1" })), illustrative: true, bing: loadBingAi({ WI_ILLUSTRATIVE_PREVIEW: "1" }), monitoring: loadAnswerMonitoring({ WI_ILLUSTRATIVE_PREVIEW: "1" }) });
    expect(m.cards[1].state).toBe("illustrative");
    expect(m.connected).toBe(0);
  });

  it("renders the new card states with text, not colour alone", async () => {
    const fresh = html(<ExecutiveCockpit model={buildExecutiveModel(input(await section(memory([await savedRow("2026-12-24")]))))} />);
    expect(fresh).toContain("Imported snapshot");
    const stale = html(<ExecutiveCockpit model={buildExecutiveModel(input(await section(memory([await savedRow("2026-12-01")]))))} />);
    expect(stale).toContain("Stale snapshot");
    const failed = html(<ExecutiveCockpit model={buildExecutiveModel(input(await section(memory([], new Error("x")))))} />);
    expect(failed).toContain("Couldn&#x27;t read");
    expect(failed).toContain("Unavailable");
  });
});

describe("the Google panel with a saved snapshot", () => {
  it("leads with the figures, then source and period, then provenance, then the collapsed method", async () => {
    const out = html(<GoogleReportView state={await section(memory([await savedRow("2026-12-24")]))} />);
    const order = ["AI impressions", "as exported", "By country", "Last update", "Where this snapshot came from", "How we measure this"].map((t) => out.indexOf(t));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(out).toContain("Filters as exported");
    expect(out).toContain("Search type: Web (text-based); Date: Last 28 days");
    expect(out).toContain("By device");
    expect(out).toContain("Revision 1, reference");
    expect(out).not.toContain("Stale snapshot");
    expect(out).not.toContain("Illustrative data");
  });

  it("says what a bar-less day means, and only claims 'no day is missing' when that is true", async () => {
    const full = html(<GoogleReportView state={await section(memory([await savedRow("2026-12-24")]))} />);
    expect(full).toMatch(/a day with no bar is a zero as exported/);
    expect(full).toMatch(/lists every day of its period, so no day is missing/);
    const gap = html(<GoogleReportView state={await section(memory([await savedRow("2026-12-24", { mutate: (f) => { const r = f["Chart.csv"].split("\n"); r.splice(5, 2); f["Chart.csv"] = r.join("\n"); } })]))} />);
    expect(gap).toMatch(/2 days are absent from the export and shown as missing, never as zero/);
    expect(gap).not.toMatch(/so no day is missing/);
  });

  it("a stale snapshot says so at the top and offers the admin page", async () => {
    const out = html(<GoogleReportView state={await section(memory([await savedRow("2026-12-01")]))} />);
    expect(out.indexOf("Stale snapshot.")).toBeGreaterThan(-1);
    expect(out.indexOf("Stale snapshot.")).toBeLessThan(out.indexOf("AI impressions"));
    expect(out).toContain("/admin/intelligence/ai-visibility/google-snapshot");
  });

  it("a read failure is not presented as an empty report and does not offer to 'save' as the fix", async () => {
    const out = html(<GoogleReportView state={await section(memory([], new Error("x")))} />);
    expect(out).toContain("What to try");
    expect(out).not.toContain("Save a Google export");
    expect(out).toContain("not a zero");
    expect(out).toContain("Unknown: the saved snapshot could not be read");
    expect(out).not.toContain("Never imported");
  });

  it("no snapshot: unavailable metrics, the link to the snapshot page, source and period still shown", async () => {
    const out = html(<GoogleReportView state={await section(memory())} />);
    expect(out).toContain("Save a Google export");
    expect(out).toContain("Never imported");
  });
});

describe("the synthetic export generator never reaches runtime code", () => {
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const n of readdirSync(join(process.cwd(), dir))) {
      const rel = `${dir}/${n}`;
      if (n === "node_modules" || n === ".next") continue;
      if (statSync(join(process.cwd(), rel)).isDirectory()) walk(rel, out);
      else if (/\.(ts|tsx)$/.test(n)) out.push(rel);
    }
    return out;
  };
  it("is imported only by tests", () => {
    const importers = walk("app").filter((f) => /google-ai-synthetic-export["']|zip-lite-build["']/.test(readFileSync(join(process.cwd(), f), "utf8")) && !f.includes(".test."));
    expect(importers.filter((f) => !f.endsWith("google-ai-synthetic-export.ts"))).toEqual([]);
  });
});
