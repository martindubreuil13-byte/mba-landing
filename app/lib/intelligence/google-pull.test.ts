import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { runGooglePull, PullStoreError, type PullStore } from "./google-pull";
import { aiExceedsWeb, buildPullView, parseDailyResponse, pullWindow, type DailyRow, type PullState, type StoredDailyRow } from "./google-pull-model";
import { GSC_SCOPE, queryBody, resolveGscConfig } from "./google-search-console";
import { chooseGoogleSection, readGooglePull, sectionFromRow } from "./google-ai-section";
import { UNAVAILABLE_GOOGLE, loadAnswerMonitoring, loadBingAi } from "./ai-visibility";
import { buildExecutiveModel } from "./executive-summary";
import type { SnapshotRow } from "./google-ai-snapshot-store";

// A throwaway key generated for this run. Nothing here is a real credential and nothing leaves the process.
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const EMAIL = "synthetic-reader@synthetic-project.iam.gserviceaccount.com";
const ENV = { VERCEL_ENV: "production", GSC_SERVICE_ACCOUNT_EMAIL: EMAIL, GSC_SERVICE_ACCOUNT_PRIVATE_KEY: PEM.replace(/\n/g, "\\n") };
const NOW = new Date("2026-12-30T12:00:00Z");

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const row = (day: string, clicks: number, impressions: number) => ({ keys: [day], clicks, impressions, ctr: 0, position: 3 });
function google(over: { token?: () => Response; ai?: () => Response; web?: () => Response } = {}) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    if (String(url).endsWith("/token")) return over.token?.() ?? json({ access_token: "synthetic-token" });
    const ai = String(init?.body).includes("generativeAi");
    if (ai) return over.ai?.() ?? json({ rows: [row("2026-12-20", 1, 5), row("2026-12-22", 0, 3)] });
    return over.web?.() ?? json({ rows: [row("2026-12-20", 4, 50), row("2026-12-21", 2, 40), row("2026-12-22", 1, 30)] });
  });
}
function memoryStore(over: Partial<PullStore> = {}) {
  const calls: string[] = [];
  const applied: DailyRow[][] = [];
  const failed: string[] = [];
  const store: PullStore = {
    async claim() { calls.push("claim"); return "claimed"; },
    async apply(_p, _t, _w, rows) { calls.push("apply"); applied.push(rows); return "ok"; },
    async fail(_p, _t, code) { calls.push("fail"); failed.push(code); },
    async read() { return null; },
    ...over,
  };
  return { store, calls, applied, failed };
}

describe("configuration", () => {
  it("contacts real Google only in production", () => {
    const real = resolveGscConfig(ENV);
    expect(real.ok && real.config.apiBase).toBe("https://www.googleapis.com/webmasters/v3");
    // Production ignores a mock address.
    const still = resolveGscConfig({ ...ENV, GSC_MOCK_BASE_URL: "http://127.0.0.1:1/x" });
    expect(still.ok && still.config.tokenUrl).toBe("https://oauth2.googleapis.com/token");
    for (const env of [{ ...ENV, VERCEL_ENV: "preview" }, { ...ENV, VERCEL_ENV: undefined }, { ...ENV, VERCEL_ENV: "preview", GSC_MOCK_BASE_URL: "https://evil.example/x" }, { ...ENV, VERCEL_ENV: "preview", GSC_MOCK_BASE_URL: "http://127.0.0.1.evil.example/" }]) {
      expect(resolveGscConfig(env)).toEqual({ ok: false, code: "not_production" });
    }
    const mock = resolveGscConfig({ ...ENV, VERCEL_ENV: "preview", GSC_MOCK_BASE_URL: "http://127.0.0.1:54399/__google" });
    expect(mock.ok && mock.config.tokenUrl).toBe("http://127.0.0.1:54399/__google/token");
  });
  it("says what is missing or malformed without echoing it", () => {
    expect(resolveGscConfig({ VERCEL_ENV: "production" })).toEqual({ ok: false, code: "not_configured" });
    expect(resolveGscConfig({ ...ENV, GSC_SERVICE_ACCOUNT_PRIVATE_KEY: "nonsense" })).toEqual({ ok: false, code: "bad_key" });
    expect(resolveGscConfig({ ...ENV, GSC_SERVICE_ACCOUNT_EMAIL: "someone@example.com" })).toEqual({ ok: false, code: "bad_key" });
  });
});

describe("requests", () => {
  it("signs a read-only assertion and asks for finalized daily rows of one fixed property", async () => {
    const f = google();
    const m = memoryStore();
    const result = await runGooglePull({ store: m.store, env: ENV, fetch: f, now: NOW });
    expect(result.status).toBe("ok");
    expect(f).toHaveBeenCalledTimes(3);
    const assertion = new URLSearchParams(String(f.mock.calls[0][1]?.body)).get("assertion")!;
    const [h, c, sig] = assertion.split(".");
    expect(createVerify("RSA-SHA256").update(`${h}.${c}`).verify(publicKey, sig, "base64url")).toBe(true);
    const claims = JSON.parse(Buffer.from(c, "base64url").toString());
    expect(claims).toMatchObject({ iss: EMAIL, scope: GSC_SCOPE, aud: "https://oauth2.googleapis.com/token" });
    expect(claims.exp - claims.iat).toBe(600);
    const bodies = f.mock.calls.slice(1).map(([url, init]) => {
      expect(String(url)).toBe("https://www.googleapis.com/webmasters/v3/sites/https%3A%2F%2Fmodernbusinessarchitect.com%2F/searchAnalytics/query");
      expect(init?.redirect).toBe("error");
      expect(init?.signal).toBeInstanceOf(AbortSignal);
      return JSON.parse(String(init?.body));
    });
    expect(bodies[0]).toEqual({ startDate: "2026-10-01", endDate: "2026-12-29", type: "web", scope: "generativeAi", dimensions: ["date"], dataState: "final", rowLimit: 100, startRow: 0 });
    expect(bodies[1].scope).toBeUndefined();
    expect(bodies[1].dimensions).toEqual(["date"]);
    // Only days Google reported, and only clicks and impressions: nothing invented, no position.
    expect(m.applied[0]).toHaveLength(5);
    expect(Object.keys(m.applied[0][0]).sort()).toEqual(["clicks", "day", "impressions", "series"]);
  });
  it("uses Pacific Time days and never asks for AI data before it exists", () => {
    expect(pullWindow(new Date("2026-12-30T05:00:00Z"))).toEqual({ from: "2026-09-30", to: "2026-12-28" });
    expect(queryBody("generative_ai", { from: "2026-05-01", to: "2026-07-29" }).startDate).toBe("2026-05-18");
    expect(queryBody("web", { from: "2026-05-01", to: "2026-07-29" }).startDate).toBe("2026-05-01");
  });
  it("refuses anything unexpected in a response", () => {
    const w = { from: "2026-10-01", to: "2026-12-29" };
    expect(parseDailyResponse("web", {}, w)).toEqual({ ok: true, rows: [] });
    for (const bad of [null, [], { rows: {} }, { rows: [row("2026-09-30", 0, 1)] }, { rows: [row("2026-12-20", 2, 1)] }, { rows: [row("2026-12-20", 0, 1.5)] }, { rows: [row("2026-12-20", -1, 1)] },
      { rows: [row("2026-12-20", 0, 1), row("2026-12-20", 0, 1)] }, { rows: [{ keys: ["2026-12-20", "a query"], clicks: 0, impressions: 1 }] }, { rows: Array.from({ length: 91 }, () => row("2026-12-20", 0, 1)) }]) {
      expect(parseDailyResponse("web", bad, w)).toEqual({ ok: false });
    }
  });
});

describe("failures write no figures and leak nothing", () => {
  const cases: [string, Parameters<typeof google>[0], string][] = [
    ["rejected key", { token: () => json({ error: "invalid_grant", secret: "SECRET-TEXT" }, 400) }, "auth_failed"],
    ["no access to the property", { web: () => json({ error: { message: "SECRET-TEXT" } }, 403) }, "permission_denied"],
    ["expired token", { ai: () => json({}, 401) }, "auth_failed"],
    ["quota", { ai: () => json({ error: { errors: [{ reason: "quotaExceeded" }] } }, 403) }, "quota"],
    ["too many requests", { ai: () => json({}, 429) }, "quota"],
    ["server error", { web: () => json({}, 503) }, "google_error"],
    ["not JSON", { ai: () => new Response("<html>") }, "bad_response"],
    ["oversized", { ai: () => new Response("x".repeat(300_000)) }, "bad_response"],
    ["wrong shape", { web: () => json({ rows: "no" }) }, "bad_response"],
    ["no token in the answer", { token: () => json({}) }, "auth_failed"],
    ["AI above Web", { ai: () => json({ rows: [row("2026-12-20", 0, 51)] }) }, "ai_exceeds_web"],
  ];
  it.each(cases)("%s", async (_name, over, code) => {
    const m = memoryStore();
    const result = await runGooglePull({ store: m.store, env: ENV, fetch: google(over), now: NOW });
    expect(result).toMatchObject({ status: "error", code });
    expect(result.message).not.toMatch(/SECRET-TEXT|synthetic-token|PRIVATE KEY/);
    expect(m.calls).toEqual(["claim", "fail"]);
    expect(m.failed).toEqual([code]);
  });
  it("times out and reports the network", async () => {
    const hang = vi.fn((_u: unknown, init?: RequestInit) => new Promise<Response>((_res, rej) => init!.signal!.addEventListener("abort", () => rej(init!.signal!.reason))));
    expect(await runGooglePull({ store: memoryStore().store, env: ENV, fetch: hang as unknown as typeof fetch, now: NOW, timeoutMs: 20 })).toMatchObject({ code: "timeout" });
    const down = vi.fn(async () => { throw new TypeError("fetch failed"); });
    expect(await runGooglePull({ store: memoryStore().store, env: ENV, fetch: down as unknown as typeof fetch, now: NOW })).toMatchObject({ code: "network" });
  });
  it("never calls Google without configuration, storage or the lease", async () => {
    const f = google();
    const cases: [PullStore, Record<string, string>, string][] = [
      [memoryStore().store, {}, "not_production"],
      [memoryStore().store, { VERCEL_ENV: "production" }, "not_configured"],
      [memoryStore({ claim: async () => "busy" }).store, ENV, "busy"],
      [memoryStore({ claim: async () => "cooldown" }).store, ENV, "cooldown"],
      [memoryStore({ claim: async () => { throw new PullStoreError("not_installed"); } }).store, ENV, "storage_missing"],
      [memoryStore({ claim: async () => { throw new Error("boom"); } }).store, ENV, "storage_failed"],
    ];
    for (const [store, env, code] of cases) expect(await runGooglePull({ store, env, fetch: f, now: NOW })).toMatchObject({ code });
    expect(f).not.toHaveBeenCalled();
  });
  it("reports a lost lease and a failed write", async () => {
    expect(await runGooglePull({ store: memoryStore({ apply: async () => "lost_lease" }).store, env: ENV, fetch: google(), now: NOW })).toMatchObject({ code: "lost_lease" });
    expect(await runGooglePull({ store: memoryStore({ apply: async () => { throw new PullStoreError("failed"); } }).store, env: ENV, fetch: google(), now: NOW })).toMatchObject({ code: "storage_failed" });
  });
});

const state = (over: Partial<PullState> = {}): PullState => ({ property: "https://modernbusinessarchitect.com/", revision: 1, last_attempt_at: "2026-12-30T10:00:00Z", last_attempt_code: "ok", last_success_at: "2026-12-30T10:00:00Z", window_from: "2026-10-01", window_to: "2026-12-29", ...over });
const stored = (series: DailyRow["series"], day: string, clicks: number, impressions: number, pulled_at = "2026-12-30T10:00:00Z"): StoredDailyRow => ({ series, day, clicks, impressions, pulled_at });
const ROWS = [stored("generative_ai", "2026-12-20", 1, 5), stored("web", "2026-12-20", 4, 50), stored("web", "2026-12-21", 2, 40), stored("web", "2026-12-27", 1, 30)];
const snapshot = (period_to: string) => sectionFromRow({
  property: "https://modernbusinessarchitect.com/", series: "generative_ai", revision: 1, content_sha256: "a".repeat(64), previous_sha256: null, search_type: "web_text",
  period_from: "2026-11-27", period_to, exported_on: period_to, imported_at: "2026-12-30T00:00:00Z", filters: [], days: [{ day: period_to, clicks: 0, impressions: 74, ctr_reported: null }],
  pages: [], countries: [], devices: [], summary: { clicks: 0, impressions: 74, days_reported: 1, zero_impression_days: 0, missing_days: [] }, warnings: [],
} as SnapshotRow, { stale: false, days_old: 3 });
const view = (s = state(), rows = ROWS) => buildPullView(s, rows, "2026-12-30")!;
const card = (google: ReturnType<typeof chooseGoogleSection>) => buildExecutiveModel({
  illustrative: false, rangeLabel: "Last 28 days", current: { total_sessions: 0, ai_sessions: 0, platforms: [], landing: [], evidence: [], trend: [] }, previous: { total_sessions: 0, ai_sessions: 0, platforms: [], landing: [], evidence: [], trend: [] },
  google, bing: loadBingAi({}), monitoring: loadAnswerMonitoring({}),
}).cards[1];

describe("what the dashboard shows", () => {
  it("counts only reported days, and only up to the last reported one", () => {
    const v = view();
    expect(v.through).toBe("2026-12-27");
    expect(v.ai).toMatchObject({ clicks: 1, impressions: 5, days_expected: 88 });
    expect(v.ai.none_reported).toContain("2026-12-21");
    expect(v.ai.none_reported).not.toContain("2026-12-28"); // not finalized yet, so not "none reported"
    expect(v.web.impressions).toBe(120);
    expect(v.freshness).toEqual({ days_old: 3, stale: false });
    expect(buildPullView(state({ last_success_at: null }), ROWS, "2026-12-30")).toBeNull();
    expect(aiExceedsWeb([...ROWS, stored("generative_ai", "2026-12-21", 3, 3)])).toEqual(["2026-12-21"]);
  });
  it("flags old data, a failed latest pull and values kept from an earlier pull", () => {
    const old = buildPullView(state(), ROWS, "2027-01-30")!;
    expect(old.freshness!.stale).toBe(true);
    const failed = view(state({ last_attempt_code: "quota", last_attempt_at: "2026-12-30T11:00:00Z" }), [...ROWS, stored("web", "2026-12-10", 0, 1, "2026-12-01T00:00:00Z")]);
    expect(failed.kept_from_earlier).toBe(1);
    const section = chooseGoogleSection(UNAVAILABLE_GOOGLE, { kind: "found", view: failed });
    expect(section.note).toMatch(/failed.*usage limit/i);
    expect(card(section)).toMatchObject({ state: "pulled" });
    expect(card(chooseGoogleSection(UNAVAILABLE_GOOGLE, { kind: "found", view: old }))).toMatchObject({ state: "stale" });
  });
  it("shows one source, never a sum, and keeps the saved export as fallback", () => {
    const pulled = chooseGoogleSection(snapshot("2026-12-24"), { kind: "found", view: view() });
    expect(pulled.status === "available" && pulled.data.summary.impressions).toBe(5); // not 79
    expect(pulled.note).toMatch(/not added/);
    const newerExport = chooseGoogleSection(snapshot("2026-12-28"), { kind: "found", view: view() });
    expect(newerExport.status === "available" && newerExport.data.summary.impressions).toBe(74);
    for (const read of [{ kind: "none", failure: null }, { kind: "read_failed" }, { kind: "none", failure: "Google refused access." }] as const) {
      const s = chooseGoogleSection(snapshot("2026-12-24"), read);
      expect(s.status === "available" && s.data.summary.impressions).toBe(74);
    }
    const noAi = view(state(), ROWS.filter((r) => r.series === "web"));
    const fallback = chooseGoogleSection(snapshot("2026-12-24"), { kind: "found", view: noAi });
    expect(fallback.status === "available" && fallback.data.summary.impressions).toBe(74);
    expect(fallback.note).toMatch(/no AI rows/);
  });
  it("never turns none reported or a read problem into a zero", () => {
    const none = card(chooseGoogleSection(UNAVAILABLE_GOOGLE, { kind: "found", view: view(state(), []) }));
    expect(none).toMatchObject({ state: "none_reported", metric: null });
    expect(card(chooseGoogleSection(UNAVAILABLE_GOOGLE, { kind: "read_failed" }))).toMatchObject({ state: "error", metric: null });
    expect(chooseGoogleSection(UNAVAILABLE_GOOGLE, { kind: "none", failure: null })).toBe(UNAVAILABLE_GOOGLE);
  });
  it("reads missing tables as not set up, and other problems as a read failure", async () => {
    const failing = (e: Error) => memoryStore({ read: async () => { throw e; } }).store;
    expect(await readGooglePull(failing(new PullStoreError("not_installed")), "2026-12-30")).toEqual({ kind: "none", failure: null });
    expect(await readGooglePull(failing(new PullStoreError("failed")), "2026-12-30")).toEqual({ kind: "read_failed" });
    const never = memoryStore({ read: async () => ({ state: state({ last_success_at: null, last_attempt_code: "auth_failed" }), rows: [] }) }).store;
    expect(await readGooglePull(never, "2026-12-30")).toMatchObject({ kind: "none", failure: expect.stringMatching(/did not accept/) });
  });
});
