#!/usr/bin/env node
/**
 * LOCAL PREVIEW ONLY. A tiny stand-in for Supabase so an admin page can be rendered through the REAL sign-in, proxy and
 * data layer on a developer machine with no real service, credential or data.
 *
 *   - binds to 127.0.0.1 only; never imported by the app or the build
 *   - accepts ONE synthetic admin login (ADMIN_EMAIL + the fixed password below), nothing else
 *   - answers only the handful of endpoints the AI Visibility page reads, with SYNTHETIC numbers
 *   - everything is invented; none of it describes this site's real traffic
 *
 * Run:   node scripts/preview-mock-supabase.mjs
 * Then start the app with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 (see docs/website-intelligence/ai-visibility-preview.md).
 */
import http from "node:http";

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

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  console.log(`${new Date().toISOString()} ${req.method} ${url.pathname}`);
  if (req.method === "OPTIONS") return send(res, 204);
  let raw = "";
  for await (const chunk of req) raw += chunk;
  let body = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch { /* leave empty */ }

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
  if (url.pathname === "/rest/v1/wi_sessions") return send(res, 200, [{ started_at: "2026-11-02T08:00:00Z" }]);
  if (url.pathname === "/rest/v1/wi_ai_referral_domains") return send(res, 200, DOMAINS);
  if (url.pathname === "/rest/v1/wi_benchmark_results" || url.pathname === "/rest/v1/wi_benchmark_questions") return send(res, 200, []);
  return send(res, 404, { message: `Not provided by the preview mock: ${url.pathname}` });
});

server.listen(PORT, "127.0.0.1", () => console.log(`Preview mock listening on http://127.0.0.1:${PORT} (synthetic data, local only). Admin: ${ADMIN_EMAIL} / ${PASSWORD}`));
