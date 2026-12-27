import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { canonicalSnapshot, parseGoogleAiExport, type GoogleAiSnapshot } from "./google-ai-snapshot-model";
import { readSnapshot, saveSnapshot, SnapshotStoreError, type SnapshotRow, type SnapshotStore } from "./google-ai-snapshot-store";
import { syntheticGoogleAiExport } from "./google-ai-synthetic-export";

const snap = (to: string, mutate?: (f: Record<string, string>) => void): GoogleAiSnapshot => {
  const e = syntheticGoogleAiExport({ to, exportedOn: to, mutate });
  const r = parseGoogleAiExport({ files: e.files, fileName: e.fileName, siteHost: "example.invalid" });
  if (!r.ok) throw new Error(r.errors.join(" "));
  return r.snapshot;
};
const sha = (s: GoogleAiSnapshot) => createHash("sha256").update(canonicalSnapshot(s)).digest("hex");
const NOW = new Date("2026-12-27T09:00:00Z");

function memory(opts: { failGet?: SnapshotStoreError; raceInsert?: boolean; raceReplace?: boolean } = {}) {
  const rows = new Map<string, SnapshotRow>();
  const calls = { get: 0, insert: 0, replace: 0 };
  const store: SnapshotStore = {
    async get(property, series) { calls.get++; if (opts.failGet) throw opts.failGet; return rows.get(`${property}|${series}`) ?? null; },
    async insert(row) { calls.insert++; if (opts.raceInsert) return "conflict"; if (rows.has(`${row.property}|${row.series}`)) return "conflict"; rows.set(`${row.property}|${row.series}`, row); return "ok"; },
    async replace(row, rev) { calls.replace++; const k = `${row.property}|${row.series}`; if (opts.raceReplace || rows.get(k)?.revision !== rev) return "conflict"; rows.set(k, row); return "ok"; },
  };
  return { store, rows, calls };
}
const save = (m: ReturnType<typeof memory>, s: GoogleAiSnapshot) => saveSnapshot(m.store, s, { sha256: sha(s), warnings: ["w"], now: NOW });

describe("saving a snapshot", () => {
  it("creates revision 1 with provenance when none exists", async () => {
    const m = memory();
    const s = snap("2026-12-23");
    const r = await save(m, s);
    expect(r.status).toBe("created");
    const row = m.rows.get("https://example.invalid/|generative_ai")!;
    expect(row).toMatchObject({ revision: 1, previous_sha256: null, period_to: "2026-12-23", imported_at: NOW.toISOString(), exported_on: "2026-12-23", warnings: ["w"] });
    expect(row.content_sha256).toBe(sha(s));
    expect(row.filters.length).toBe(2);
    // Must equal the columns of the staged migration (google-ai-snapshots-db.test.mjs asserts the same list against the real SQL).
    expect(Object.keys(row).sort()).toEqual(["content_sha256", "countries", "days", "devices", "exported_on", "filters", "imported_at", "pages", "period_from", "period_to", "previous_sha256", "property", "revision", "search_type", "series", "summary", "warnings"]);
  });

  it("does nothing when the same content is saved again (dedup), even from a later export", async () => {
    const m = memory();
    await save(m, snap("2026-12-23"));
    const again = await save(m, snap("2026-12-23"));
    expect(again.status).toBe("unchanged");
    expect(m.calls.insert).toBe(1);
    expect(m.calls.replace).toBe(0);
  });

  it("replaces a snapshot with a later one: one row, revision 2, linked to the one it replaced, never summed", async () => {
    const m = memory();
    const first = snap("2026-12-16");
    await save(m, first);
    const r = await save(m, snap("2026-12-23"));
    expect(r.status).toBe("replaced");
    expect(m.rows.size).toBe(1);
    const row = m.rows.get("https://example.invalid/|generative_ai")!;
    expect(row).toMatchObject({ revision: 2, previous_sha256: sha(first), period_to: "2026-12-23" });
    expect(row.days).toHaveLength(28);
    if (r.status === "replaced") expect(r.previous).toEqual({ period_from: first.period.from, period_to: "2026-12-16", revision: 1 });
  });

  it("replaces when the same period is re-exported with changed numbers (late corrections)", async () => {
    const m = memory();
    await save(m, snap("2026-12-23"));
    const changed = snap("2026-12-23", (f) => { f["Chart.csv"] = f["Chart.csv"].replace(/\n(\d{4}-\d{2}-\d{2}),0,(\d+)/, "\n$1,0,$2999"); f["Devices.csv"] = "Device,Clicks,Impressions,CTR\nMobile,0,0,"; f["Countries.csv"] = "Country,Clicks,Impressions,CTR\nFreedonia,0,0,"; });
    // totals no longer reconcile; that is only a warning, so the export still parses
    expect((await save(m, changed)).status).toBe("replaced");
    expect(m.rows.get("https://example.invalid/|generative_ai")!.revision).toBe(2);
  });

  it("refuses to replace a newer snapshot with an older one", async () => {
    const m = memory();
    await save(m, snap("2026-12-23"));
    const r = await save(m, snap("2026-12-16"));
    expect(r.status).toBe("refused_older");
    if (r.status === "refused_older") expect(r.current.period_to).toBe("2026-12-23");
    expect(m.rows.get("https://example.invalid/|generative_ai")!.period_to).toBe("2026-12-23");
    expect(m.calls.replace).toBe(0);
  });

  it("reports a conflict, and writes nothing, when another save got there first", async () => {
    expect((await save(memory({ raceInsert: true }), snap("2026-12-23"))).status).toBe("conflict");
    const m = memory({ raceReplace: true });
    await m.store.insert({ ...(await (async () => { const t = memory(); await save(t, snap("2026-12-16")); return [...t.rows.values()][0]; })()) });
    const r = await save(m, snap("2026-12-23"));
    expect(r.status).toBe("conflict");
    expect([...m.rows.values()][0].period_to).toBe("2026-12-16");
  });

  it("keeps properties and series apart", async () => {
    const m = memory();
    await save(m, snap("2026-12-23"));
    const other = syntheticGoogleAiExport({ to: "2026-12-23", property: "https___other.invalid_" });
    const r = parseGoogleAiExport({ files: other.files, fileName: other.fileName, siteHost: "other.invalid" });
    if (!r.ok) throw new Error("fixture");
    expect((await save(m, r.snapshot)).status).toBe("created");
    expect(m.rows.size).toBe(2);
  });
});

describe("reading the snapshot", () => {
  it("none when nothing was saved", async () => {
    expect(await readSnapshot(memory().store, "https://example.invalid/", "2026-12-27")).toEqual({ kind: "none" });
  });
  it("found, with freshness measured from the last reported day", async () => {
    const m = memory();
    await save(m, snap("2026-12-23"));
    const fresh = await readSnapshot(m.store, "https://example.invalid/", "2026-12-27");
    expect(fresh.kind === "found" && fresh.freshness).toEqual({ stale: false, days_old: 4 });
    const stale = await readSnapshot(m.store, "https://example.invalid/", "2027-01-20");
    expect(stale.kind === "found" && stale.freshness.stale).toBe(true);
  });
  it("a table that is not installed yet reads as none, not as an error", async () => {
    const r = await readSnapshot(memory({ failGet: new SnapshotStoreError("not_installed", "no table") }).store, "p", "2026-12-27");
    expect(r).toEqual({ kind: "none" });
  });
  it("any other read failure is thrown, never turned into 'nothing imported' or a zero", async () => {
    await expect(readSnapshot(memory({ failGet: new SnapshotStoreError("read_failed", "boom") }).store, "p", "2026-12-27")).rejects.toThrow("boom");
  });
});
