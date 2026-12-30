#!/usr/bin/env node
/**
 * LOCAL PREVIEW ONLY. A tiny stand-in for Supabase so an admin page can be rendered through the REAL sign-in, proxy and
 * data layer on a developer machine with no real service, credential or data.
 *
 *   - binds to 127.0.0.1 only; never imported by the app or the build
 *   - accepts ONE synthetic admin login (ADMIN_EMAIL + the fixed password below), nothing else
 *   - answers only the handful of endpoints the AI Visibility page reads, with SYNTHETIC numbers (and an in-memory
 *     stand-in for the saved Google snapshot table, the staged Google pull SQL in PGlite, and a fake Google token/query)
 *   - everything is invented; none of it describes this site's real traffic
 *
 * Run:   node scripts/preview-mock-supabase.mjs
 * Then start the app with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 (see docs/website-intelligence/ai-visibility-preview.md).
 */
import http from "node:http";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const PORT = Number(process.env.MOCK_SUPABASE_PORT ?? 54399);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "preview-admin@example.invalid";
const PASSWORD = "preview-only-password";
const USER_ID = "00000000-0000-4000-8000-000000000001";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const user = () => ({ id: USER_ID, aud: "authenticated", role: "authenticated", email: ADMIN_EMAIL, email_confirmed_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "email" }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" });
function session() {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER_ID, email: ADMIN_EMAIL, role: "authenticated", aud: "authenticated", exp })}.synthetic-signature`;
  return { access_token: token, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "synthetic-refresh-token", user: user() };
}

const day = (t) => new Date(t).toISOString().slice(0, 10);
function days(from, to) {
  const out = [];
  for (let t = Date.parse(from); t < Date.parse(to) && out.length < 400; t += 86_400_000) out.push(day(t));
  return out;
}

/** wi_ai_referrals(p_from, p_to): synthetic, deterministic from the dates. */
function referrals(from, to, factor) {
  const trend = days(from, to).map((d, i) => ({ day: d, n: Math.max(0, Math.round(factor * (2 + ((i * 7 + Number(d.slice(-2))) % 6)))) }));
  const ai = trend.reduce((a, x) => a + x.n, 0);
  const split = [["ChatGPT", 0.5, "chatgpt.com"], ["Perplexity", 0.2, "perplexity.ai"], ["Claude", 0.15, "claude.ai"], ["Gemini", 0.1, "gemini.google.com"], ["Microsoft Copilot", 0.05, "copilot.microsoft.com"]];
  const platforms = split.map(([key, w]) => {
    const sessions = Math.round(ai * w);
    return { key, sessions, engaged: Math.round(sessions * 0.55), engaged_ms: sessions * 41_000, conversions: key === "ChatGPT" ? Math.round(ai * 0.03) : 0 };
  });
  const landing = [["/answers/how-to-reach-more-potential-customers", 0.34], ["/answers", 0.2], ["/thinking/how-to-define-your-ideal-customer", 0.18], ["/martin", 0.12], ["/", 0.16]]
    .map(([key, w]) => ({ key, sessions: Math.round(ai * w), conversions: key === "/martin" ? Math.round(ai * 0.02) : 0 }));
  const evidence = split.map(([platform, w, host]) => ({ platform, evidence: `referrer ${host}`, sessions: Math.round(ai * w) }));
  return { total_sessions: ai * 14, ai_sessions: ai, platforms, landing, evidence, trend };
}

const DOMAINS = [["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"], ["perplexity.ai", "Perplexity"], ["claude.ai", "Claude"], ["gemini.google.com", "Gemini"], ["copilot.microsoft.com", "Microsoft Copilot"]]
  .map(([domain, platform]) => ({ domain, platform, active: true, note: null }));

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile, content-profile, prefer, range", "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS", "access-control-expose-headers": "content-range" };
const send = (res, status, body, extra = {}) => {
  res.writeHead(status, { "content-type": "application/json", ...CORS, ...extra });
  res.end(body === undefined ? undefined : JSON.stringify(body));
};

// wi_google_ai_snapshots: an in-memory stand-in for the new table, SYNTHETIC rows only. Modes let the preview show the honest
// states: "present" (default), "missing" (the migration is not applied: PostgREST says the table is not in its schema cache)
// and "error" (the database fails). Switch with POST /__mock/snapshot-mode?mode=..., clear with POST /__mock/snapshot-reset.
const snapshots = new Map();
let snapshotMode = process.env.MOCK_SNAPSHOT_MODE ?? "present";
const eqFilters = (url) => [...url.searchParams].filter(([, v]) => v.startsWith("eq.")).map(([k, v]) => [k, v.slice(3)]);
const matches = (row, filters) => filters.every(([k, v]) => String(row[k]) === v);
function snapshotsEndpoint(req, url, body, res) {
  if (snapshotMode === "missing") return send(res, 404, { code: "PGRST205", message: "Could not find the table 'public.wi_google_ai_snapshots' in the schema cache" });
  if (snapshotMode === "error") return send(res, 500, { code: "XX000", message: "mock database failure" });
  const filters = eqFilters(url);
  if (req.method === "GET") return send(res, 200, [...snapshots.values()].filter((r) => matches(r, filters)));
  if (req.method === "POST") {
    const key = `${body.property}|${body.series}`;
    if (snapshots.has(key)) return send(res, 409, { code: "23505", message: "duplicate key value violates unique constraint" });
    snapshots.set(key, body);
    return send(res, 201);
  }
  if (req.method === "PATCH") {
    const hit = [...snapshots.entries()].filter(([, r]) => matches(r, filters));
    for (const [k, r] of hit) snapshots.set(k, { ...r, ...body });
    return send(res, 200, hit.map(([, r]) => ({ revision: body.revision ?? r.revision })));
  }
  return send(res, 405, { message: "not supported by the mock" });
}

// Google pulls (Phase 03B-2): the REAL migration SQL in an in-memory Postgres, plus a stand-in for Google's two endpoints.
// POST /__mock/pull-storage?mode=present|missing|error and /__mock/google-mode?mode=ok|empty|denied|over|bad|slow.
const PULL_SQL = readFileSync(new URL("../supabase/migrations/20261230132052_wi_google_daily_pull.sql", import.meta.url), "utf8");
let pullDb;
let pullStorage = process.env.MOCK_PULL_STORAGE ?? "present";
let googleMode = "ok";
async function freshPullDb() {
  pullDb = new PGlite({ parsers: { 1082: (v) => v, 1184: (v) => new Date(v).toISOString() } });
  await pullDb.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  await pullDb.exec(PULL_SQL);
}
const RPC = {
  wi_google_claim_pull: (b) => ["select public.wi_google_claim_pull($1,$2) as r", [b.p_property, b.p_token]],
  wi_google_apply_pull: (b) => ["select public.wi_google_apply_pull($1,$2,$3,$4,$5::jsonb) as r", [b.p_property, b.p_token, b.p_from, b.p_to, JSON.stringify(b.p_rows)]],
};
const COLUMN = /^[a-z_]+$/;
async function pullEndpoint(req, url, body, res) {
  if (pullStorage === "missing") return send(res, 404, { code: "PGRST205", message: "Could not find the table in the schema cache" });
  if (pullStorage === "error") return send(res, 500, { code: "XX000", message: "mock database failure" });
  if (!pullDb) await freshPullDb();
  const name = url.pathname.split("/").pop();
  try {
    if (RPC[name]) {
      const [sql, values] = RPC[name](body);
      return send(res, 200, (await pullDb.query(sql, values)).rows[0].r);
    }
    const values = [];
    const where = [...url.searchParams]
      .map(([k, v]) => [k, /^(eq|gte|lte)\.(.*)$/.exec(v)])
      .filter(([k, m]) => m && COLUMN.test(k))
      .map(([k, m]) => { values.push(m[2]); return `${k} ${{ eq: "=", gte: ">=", lte: "<=" }[m[1]]} $${values.length}`; })
      .join(" and ");
    if (req.method === "GET") {
      const rows = (await pullDb.query(`select * from public.${name}${where ? ` where ${where}` : ""}`, values)).rows;
      return send(res, 200, rows);
    }
    if (req.method === "PATCH") {
      const sets = Object.entries(body).filter(([k]) => COLUMN.test(k));
      const set = sets.map(([k, v]) => { values.push(v); return `${k} = $${values.length}`; }).join(", ");
      await pullDb.query(`update public.${name} set ${set} where ${where}`, values);
      return send(res, 204);
    }
    return send(res, 405, { message: "not supported by the mock" });
  } catch (e) {
    return send(res, 400, { code: e.code, message: e.message });
  }
}

async function googleEndpoint(url, body, res) {
  if (url.pathname.endsWith("/token")) return send(res, 200, { access_token: "synthetic-google-token", token_type: "Bearer", expires_in: 3600 });
  if (googleMode === "denied") return send(res, 403, { error: { code: 403, message: "synthetic: forbidden" } });
  if (googleMode === "slow") await new Promise((r) => setTimeout(r, 15_000));
  if (googleMode === "bad") return send(res, 200, { rows: [{ keys: ["not-a-day"], clicks: 1, impressions: 1 }] });
  if (googleMode === "empty") return send(res, 200, {});
  const ai = body.scope === "generativeAi";
  // Finalized data lags: nothing for the last two days; every ninth day has no AI impressions, so no row.
  const rows = days(body.startDate, body.endDate).slice(0, -1)
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => !ai || i % 9 !== 4)
    .map(({ d, i }) => {
      const impressions = ai ? (googleMode === "over" ? 900 : 5 + (i % 7)) : 60 + (i % 11);
      const clicks = ai ? i % 3 === 0 ? 1 : 0 : 4 + (i % 3);
      return { keys: [d], clicks, impressions, ctr: clicks / impressions, ...(ai ? {} : { position: 12 }) };
    });
  return send(res, 200, { rows, responseAggregationType: "byProperty" });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  console.log(`${new Date().toISOString()} ${req.method} ${url.pathname}`);
  if (req.method === "OPTIONS") return send(res, 204);
  let raw = "";
  for await (const chunk of req) raw += chunk;
  let body = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch { /* leave empty */ }

  if (url.pathname.startsWith("/__google/")) return googleEndpoint(url, body, res);
  if (url.pathname === "/__mock/google-mode" && req.method === "POST") { googleMode = url.searchParams.get("mode") ?? "ok"; return send(res, 200, { mode: googleMode }); }
  if (url.pathname === "/__mock/pull-storage" && req.method === "POST") { pullStorage = url.searchParams.get("mode") ?? "present"; return send(res, 200, { mode: pullStorage }); }
  if (url.pathname === "/__mock/pull-reset" && req.method === "POST") { pullDb = undefined; return send(res, 200, { cleared: true }); }
  if (url.pathname === "/__mock/pull-sql" && req.method === "POST") { if (!pullDb) await freshPullDb(); await pullDb.exec(body.sql); return send(res, 200, { done: true }); }
  if (/^\/rest\/v1\/(rpc\/)?wi_google_(daily|pull_state|claim_pull|apply_pull)$/.test(url.pathname)) return pullEndpoint(req, url, body, res);

  if (url.pathname === "/auth/v1/token" && req.method === "POST") {
    const grant = url.searchParams.get("grant_type");
    if (grant === "password" && body.email === ADMIN_EMAIL && body.password === PASSWORD) return send(res, 200, session());
    if (grant === "refresh_token") return send(res, 200, session());
    return send(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials" });
  }
  if (url.pathname === "/auth/v1/user") return (req.headers.authorization ?? "").startsWith("Bearer ") ? send(res, 200, user()) : send(res, 401, { message: "No token" });
  if (url.pathname === "/auth/v1/logout") return send(res, 204);

  if (url.pathname === "/rest/v1/rpc/wi_ai_referrals") {
    const span = Date.parse(body.p_to) - Date.parse(body.p_from);
    const isPrevious = Date.parse(body.p_to) <= Date.now() - span;
    return send(res, 200, referrals(body.p_from, body.p_to, isPrevious ? 0.7 : 1));
  }
  if (url.pathname === "/__mock/snapshot-mode" && req.method === "POST") { snapshotMode = url.searchParams.get("mode") ?? "present"; return send(res, 200, { mode: snapshotMode }); }
  if (url.pathname === "/__mock/snapshot-reset" && req.method === "POST") { snapshots.clear(); return send(res, 200, { cleared: true }); }
  if (url.pathname === "/rest/v1/wi_google_ai_snapshots") return snapshotsEndpoint(req, url, body, res);
  if (url.pathname === "/rest/v1/wi_sessions") return send(res, 200, [{ started_at: "2026-11-02T08:00:00Z" }]);
  if (url.pathname === "/rest/v1/wi_ai_referral_domains") return send(res, 200, DOMAINS);
  if (url.pathname === "/rest/v1/wi_benchmark_results" || url.pathname === "/rest/v1/wi_benchmark_questions") return send(res, 200, []);
  return send(res, 404, { message: `Not provided by the preview mock: ${url.pathname}` });
});

server.listen(PORT, "127.0.0.1", () => console.log(`Preview mock listening on http://127.0.0.1:${PORT} (synthetic data, local only). Admin: ${ADMIN_EMAIL} / ${PASSWORD}`));
