import { createPrivateKey, createSign, type KeyObject } from "node:crypto";
import { isProductionDeployment } from "@/app/lib/deployment";
import { GOOGLE_PULL_PROPERTY, parseDailyResponse, seriesFrom, type DailyRow, type Series, type Window } from "./google-pull-model";
import type { PullErrorCode } from "./google-pull-errors";

/**
 * Read-only Search Console adapter: a service account, the webmasters.readonly scope, one URL-prefix property.
 * Server only (it handles a private key). No SDK: a signed JWT, one token request and one query per series.
 *
 *  - Outside production the real Google hosts are never contacted: only a mock on this machine (GSC_MOCK_BASE_URL).
 *  - Every request has a timeout, a response size cap and no redirects. Nothing is retried: the admin can pull again.
 *  - Errors are a fixed set of codes. Google's response text, the token and the key are never returned or logged.
 */
export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_BASE = "https://www.googleapis.com/webmasters/v3";
export const REQUEST_TIMEOUT_MS = 10_000;
export const MAX_RESPONSE_BYTES = 200_000;

export class GscError extends Error {
  constructor(readonly code: PullErrorCode) {
    super(code);
  }
}

export type GscConfig = { email: string; key: KeyObject; tokenUrl: string; apiBase: string };
export type GscConfigResult = { ok: true; config: GscConfig } | { ok: false; code: "not_configured" | "bad_key" | "not_production" };

export function resolveGscConfig(env: Record<string, string | undefined> = process.env): GscConfigResult {
  let tokenUrl = TOKEN_URL;
  let apiBase = API_BASE;
  if (!isProductionDeployment(env)) {
    let mock: URL;
    try {
      mock = new URL(env.GSC_MOCK_BASE_URL ?? "");
    } catch {
      return { ok: false, code: "not_production" };
    }
    if (mock.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(mock.hostname)) return { ok: false, code: "not_production" };
    const base = mock.href.replace(/\/$/, "");
    tokenUrl = `${base}/token`;
    apiBase = `${base}/webmasters/v3`;
  }
  const email = env.GSC_SERVICE_ACCOUNT_EMAIL?.trim();
  const pem = env.GSC_SERVICE_ACCOUNT_PRIVATE_KEY?.trim().replace(/\\n/g, "\n");
  if (!email || !pem) return { ok: false, code: "not_configured" };
  if (!/^[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com$/.test(email)) return { ok: false, code: "bad_key" };
  try {
    const key = createPrivateKey(pem);
    if (key.asymmetricKeyType !== "rsa") return { ok: false, code: "bad_key" };
    return { ok: true, config: { email, key, tokenUrl, apiBase } };
  } catch {
    return { ok: false, code: "bad_key" };
  }
}

export function signAssertion(config: GscConfig, now: Date): string {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const iat = Math.floor(now.getTime() / 1000);
  // aud is always Google's real token endpoint, also against the local mock.
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: config.email, scope: GSC_SCOPE, aud: TOKEN_URL, iat, exp: iat + 600 })}`;
  return `${unsigned}.${createSign("RSA-SHA256").update(unsigned).sign(config.key).toString("base64url")}`;
}

async function readCapped(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      throw new GscError("bad_response");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

type Fetch = typeof fetch;
async function post(fetchImpl: Fetch, url: string, init: { headers: Record<string, string>; body: string }, timeoutMs: number, kind: "token" | "query"): Promise<unknown> {
  let status: number;
  let text: string;
  try {
    const res = await fetchImpl(url, { method: "POST", ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    status = res.status;
    text = await readCapped(res);
  } catch (e) {
    if (e instanceof GscError) throw e;
    const name = (e as { name?: string })?.name;
    throw new GscError(name === "TimeoutError" || name === "AbortError" ? "timeout" : "network");
  }
  if (status !== 200) {
    if (status === 429 || (status === 403 && /quota|ratelimit/i.test(text))) throw new GscError("quota");
    if (status >= 500) throw new GscError("google_error");
    if (kind === "token" || status === 401) throw new GscError("auth_failed");
    if (status === 403 || status === 404) throw new GscError("permission_denied");
    throw new GscError("google_error");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new GscError("bad_response");
  }
}

export function queryBody(series: Series, window: Window) {
  return {
    startDate: seriesFrom(series, window),
    endDate: window.to,
    type: "web",
    ...(series === "generative_ai" ? { scope: "generativeAi" } : {}),
    dimensions: ["date"],
    dataState: "final",
    rowLimit: 100,
    startRow: 0,
  };
}

/** One token, then exactly one query per series. Either both series come back valid or the pull fails as a whole. */
export async function fetchDailySeries(config: GscConfig, window: Window, deps: { fetch?: Fetch; now: Date; timeoutMs?: number }): Promise<DailyRow[]> {
  const f = deps.fetch ?? fetch;
  const timeout = deps.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const token = await post(f, config.tokenUrl, {
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signAssertion(config, deps.now) }).toString(),
  }, timeout, "token");
  const access = (token as { access_token?: unknown })?.access_token;
  if (typeof access !== "string" || !access) throw new GscError("auth_failed");

  const url = `${config.apiBase}/sites/${encodeURIComponent(GOOGLE_PULL_PROPERTY)}/searchAnalytics/query`;
  const rows: DailyRow[] = [];
  for (const series of ["generative_ai", "web"] as const) {
    if (seriesFrom(series, window) > window.to) continue;
    const body = await post(f, url, { headers: { authorization: `Bearer ${access}`, "content-type": "application/json" }, body: JSON.stringify(queryBody(series, window)) }, timeout, "query");
    const parsed = parseDailyResponse(series, body, window);
    if (!parsed.ok) throw new GscError("bad_response");
    rows.push(...parsed.rows);
  }
  return rows;
}
