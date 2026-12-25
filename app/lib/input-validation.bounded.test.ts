import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import zodPackage from "zod/package.json";
import { collectSchema } from "@/app/lib/intelligence/payload";
import { NapkinInputsSchema } from "@/app/lib/napkin/validation";

vi.mock("server-only", () => ({}));

/**
 * Zod advisory (zod < 4.6.6): validating an oversized array against a .max() constraint could exhaust memory.
 * The public intake schemas bound their collections, so an oversized synthetic payload must be refused quickly, with a
 * short error list and without a large heap spike. Synthetic data only; nothing here is sent anywhere.
 */
const HEAP_BUDGET = 150 * 1024 * 1024;
const TIME_BUDGET_MS = 2_000;

/** Runs the check and returns how long it took and how much the heap grew (garbage collection allowing). */
function measure<T>(run: () => T) {
  globalThis.gc?.();
  const before = process.memoryUsage().heapUsed;
  const started = performance.now();
  const result = run();
  return { result, ms: performance.now() - started, heapGrowth: process.memoryUsage().heapUsed - before };
}

const oversized = (length: number, item: unknown) => Array.from({ length }, () => item);
const session = "abcdefghijklmnop1234";

describe("zod is on a patched release", () => {
  it("is 4.6.6 or later", () => {
    const [major, minor, patch] = zodPackage.version.split(".").map(Number);
    expect(major).toBe(4);
    expect(minor > 6 || (minor === 6 && patch >= 6)).toBe(true);
  });
});

describe("oversized collections are refused, quickly and with bounded memory", () => {
  it("rejects a million-element array against a .max() constraint", () => {
    const schema = z.array(z.object({ id: z.string() })).max(10);
    const { result, ms, heapGrowth } = measure(() => schema.safeParse(oversized(1_000_000, { id: "x" })));
    expect(result.success).toBe(false);
    expect(ms).toBeLessThan(TIME_BUDGET_MS);
    expect(heapGrowth).toBeLessThan(HEAP_BUDGET);
  });

  it("rejects an oversized analytics beacon (pv, lv and ev each capped)", () => {
    const base = { sid: session, entry: { land: "/" } };
    for (const key of ["pv", "lv", "ev"] as const) {
      const item = { id: "abcdefgh1234", seq: 1, path: "/", ms: 1, name: "page_view" };
      const { result, ms, heapGrowth } = measure(() => collectSchema.safeParse({ ...base, [key]: oversized(500_000, item) }));
      expect(result.success, key).toBe(false);
      expect(ms, key).toBeLessThan(TIME_BUDGET_MS);
      expect(heapGrowth, key).toBeLessThan(HEAP_BUDGET);
      if (!result.success) expect(result.error.issues.length, key).toBeLessThanOrEqual(25);
    }
  });

  it("rejects oversized cost lists in the Napkin Principle inputs", () => {
    const line = { id: "a", label: "Synthetic cost", amount: 1 };
    for (const key of ["directCostItems", "monthlyCostItems"] as const) {
      const { result, ms, heapGrowth } = measure(() => NapkinInputsSchema.safeParse({ [key]: oversized(500_000, line) }));
      expect(result.success, key).toBe(false);
      expect(ms, key).toBeLessThan(TIME_BUDGET_MS);
      expect(heapGrowth, key).toBeLessThan(HEAP_BUDGET);
      if (!result.success) expect(result.error.issues.some((issue) => issue.path[0] === key && issue.code === "too_big"), key).toBe(true);
    }
  });

  it("still accepts a payload inside the limits", () => {
    const ok = collectSchema.safeParse({ sid: session, entry: { land: "/" }, pv: [{ id: "abcdefgh1234", seq: 1, path: "/", age: 0 }], ev: [], lv: [] });
    expect(ok.success).toBe(true);
  });
});
