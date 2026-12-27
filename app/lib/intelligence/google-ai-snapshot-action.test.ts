import { beforeEach, describe, expect, it, vi } from "vitest";
import { processGoogleSnapshotUpload, type SnapshotFormState } from "./google-ai-snapshot-action";
import type { SnapshotRow, SnapshotStore } from "./google-ai-snapshot-store";
import { syntheticGoogleAiExport } from "./google-ai-synthetic-export";

const mocks = vi.hoisted(() => ({ admin: vi.fn(), store: vi.fn(), revalidate: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate, revalidateTag: vi.fn() }));
vi.mock("@/app/lib/supabase/admin-session", () => ({ requireAdmin: async () => { if (!(await mocks.admin())) throw new Error("NEXT_REDIRECT /admin"); } }));
vi.mock("@/app/lib/intelligence/google-ai-snapshots", () => ({ supabaseSnapshotStore: () => { mocks.store(); return memory(); } }));

const rows = new Map<string, SnapshotRow>();
const writes = { insert: 0, replace: 0, fail: false };
function memory(): SnapshotStore {
  return {
    async get(p, s) { return rows.get(`${p}|${s}`) ?? null; },
    async insert(r) { if (writes.fail) throw new Error("secret database detail"); writes.insert++; rows.set(`${r.property}|${r.series}`, r); return "ok"; },
    async replace(r) { writes.replace++; rows.set(`${r.property}|${r.series}`, r); return "ok"; },
  };
}
const NOW = new Date("2026-12-27T09:00:00Z");
const run = (e: ReturnType<typeof syntheticGoogleAiExport>, intent: "check" | "save", confirmed = true, extra: Partial<Parameters<typeof processGoogleSnapshotUpload>[0]> = {}): Promise<SnapshotFormState> =>
  processGoogleSnapshotUpload({ bytes: e.bytes, fileName: e.fileName, intent, confirmed, siteHost: "example.invalid", store: memory(), now: NOW, ...extra });
const exp = (to: string, o: Parameters<typeof syntheticGoogleAiExport>[0] extends infer T ? Partial<T> : never = {}) => syntheticGoogleAiExport({ to, exportedOn: to, ...o });

beforeEach(() => { rows.clear(); writes.insert = 0; writes.replace = 0; writes.fail = false; });

describe("check and save", () => {
  it("'check' validates and reports, and never writes", async () => {
    const s = await run(exp("2026-12-24"), "check", false);
    expect(s.status).toBe("checked");
    if (s.status === "checked") { expect(s.message).toMatch(/Nothing has been saved/); expect(s.summary).toMatchObject({ period_to: "2026-12-24", days: 28, property: "https://example.invalid/" }); }
    expect(rows.size + writes.insert + writes.replace).toBe(0);
  });

  it("'save' needs the confirmation box", async () => {
    const s = await run(exp("2026-12-24"), "save", false);
    expect(s).toMatchObject({ status: "error" });
    expect(rows.size).toBe(0);
  });

  it("saves, then an identical export changes nothing, then a later one replaces it", async () => {
    expect((await run(exp("2026-12-17"), "save")).status).toBe("saved");
    const again = await run(exp("2026-12-17"), "save");
    expect(again).toMatchObject({ status: "saved", outcome: "unchanged" });
    const later = await run(exp("2026-12-24"), "save");
    expect(later).toMatchObject({ status: "saved", outcome: "replaced" });
    if (later.status === "saved") expect(later.message).toMatch(/not added together/);
    expect(rows.size).toBe(1);
    expect([...rows.values()][0]).toMatchObject({ revision: 2, period_to: "2026-12-24" });
  });

  it("refuses an older export and leaves the saved one alone", async () => {
    await run(exp("2026-12-24"), "save");
    const s = await run(exp("2026-12-10"), "save");
    expect(s.status).toBe("refused");
    expect([...rows.values()][0].period_to).toBe("2026-12-24");
  });

  it("explains validation failures and saves nothing", async () => {
    for (const [e, re] of [
      [exp("2026-12-24", { property: "https___other.invalid_" }), /not for example\.invalid/],
      [exp("2026-12-24", { filters: [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Last 28 days" }, { filter: "Country", value: "Freedonia" }] }), /was filtered/],
    ] as const) {
      const s = await run(e, "save");
      expect(s.status).toBe("error");
      expect(s.status === "error" && s.errors.join(" ")).toMatch(re);
    }
    expect(rows.size).toBe(0);
  });

  it("rejects no file, an oversize file and a file that is not a zip, without reading further", async () => {
    const e = exp("2026-12-24");
    expect(await processGoogleSnapshotUpload({ bytes: null, fileName: null, intent: "check", confirmed: false, siteHost: "example.invalid", store: memory(), now: NOW })).toMatchObject({ status: "error" });
    expect(await run(e, "check", false, { tooLarge: true, bytes: null })).toMatchObject({ status: "error", errors: [expect.stringMatching(/far larger/)] });
    expect(await run({ ...e, bytes: new TextEncoder().encode("not a zip at all, just words and more words") }, "check", false)).toMatchObject({ status: "error" });
  });

  it("a database failure is reported plainly and does not leak the database's message", async () => {
    writes.fail = true;
    const s = await run(exp("2026-12-24"), "save");
    expect(s.status).toBe("error");
    expect(JSON.stringify(s)).not.toContain("secret database detail");
    expect(s.status === "error" && s.errors[0]).toMatch(/Nothing was changed/);
  });
});

describe("the server action", () => {
  const form = (e: ReturnType<typeof syntheticGoogleAiExport>, intent: string, confirm = true) => {
    const f = new FormData();
    f.set("export", new File([e.bytes as BlobPart], e.fileName, { type: "application/zip" }));
    f.set("intent", intent);
    if (confirm) f.set("confirm", "yes");
    return f;
  };
  beforeEach(() => { mocks.admin.mockReset(); mocks.store.mockReset(); mocks.revalidate.mockReset(); });

  it("with nobody signed in it throws before touching the file or the store", async () => {
    const { googleSnapshotAction } = await import("@/app/admin/intelligence/ai-visibility/google-snapshot/actions");
    mocks.admin.mockResolvedValue(null);
    await expect(googleSnapshotAction({ status: "idle" }, form(exp("2026-12-24"), "save"))).rejects.toThrow(/NEXT_REDIRECT/);
    expect(mocks.store).not.toHaveBeenCalled();
    expect(rows.size).toBe(0);
  });

  it("signed in as admin, 'check' writes nothing and does not refresh pages", async () => {
    const { googleSnapshotAction } = await import("@/app/admin/intelligence/ai-visibility/google-snapshot/actions");
    mocks.admin.mockResolvedValue({ email: "admin@example.invalid" });
    // the real action checks the site host; use the real property name for the synthetic file
    const e = exp("2026-12-24", { property: "https___modernbusinessarchitect.com_" });
    const s = await googleSnapshotAction({ status: "idle" }, form(e, "check", false));
    expect(s.status).toBe("checked");
    expect(rows.size).toBe(0);
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });

  it("signed in as admin, 'save' writes once and refreshes the dashboard and this page", async () => {
    const { googleSnapshotAction } = await import("@/app/admin/intelligence/ai-visibility/google-snapshot/actions");
    mocks.admin.mockResolvedValue({ email: "admin@example.invalid" });
    const s = await googleSnapshotAction({ status: "idle" }, form(exp("2026-12-24", { property: "https___modernbusinessarchitect.com_" }), "save"));
    expect(s).toMatchObject({ status: "saved", outcome: "created" });
    expect(rows.size).toBe(1);
    expect(mocks.revalidate).toHaveBeenCalledWith("/admin/intelligence/ai-visibility");
    expect(mocks.revalidate).toHaveBeenCalledWith("/admin/intelligence/ai-visibility/google-snapshot");
  });

  it("refuses an export for another property even for an admin", async () => {
    const { googleSnapshotAction } = await import("@/app/admin/intelligence/ai-visibility/google-snapshot/actions");
    mocks.admin.mockResolvedValue({ email: "admin@example.invalid" });
    const s = await googleSnapshotAction({ status: "idle" }, form(exp("2026-12-24"), "save"));
    expect(s.status).toBe("error");
    expect(rows.size).toBe(0);
  });
});
