import { randomUUID } from "node:crypto";
import { aiExceedsWeb, GOOGLE_PULL_PROPERTY, pullWindow, type DailyRow, type PullState, type StoredDailyRow, type Window } from "./google-pull-model";
import { PULL_ERRORS, type PullErrorCode } from "./google-pull-errors";
import { fetchDailySeries, GscError, resolveGscConfig } from "./google-search-console";

/**
 * "Pull now", with the store, the environment, the network and the clock injected.
 * Order matters: configuration, then claim (so missing tables or a running pull mean Google is never called), then
 * fetch, validate, and one atomic apply. A failure writes nothing but the failure code: saved figures stay as they were.
 */
export interface PullStore {
  claim(property: string, token: string): Promise<"claimed" | "busy" | "cooldown">;
  apply(property: string, token: string, window: Window, rows: DailyRow[]): Promise<"ok" | "lost_lease" | "ai_exceeds_web">;
  fail(property: string, token: string, code: PullErrorCode): Promise<void>;
  read(property: string): Promise<{ state: PullState; rows: StoredDailyRow[] } | null>;
}
export class PullStoreError extends Error {
  constructor(readonly kind: "not_installed" | "failed") {
    super(kind);
  }
}

export type PullResult =
  | { status: "ok"; message: string }
  | { status: "error"; code: PullErrorCode; message: string };

const failure = (code: PullErrorCode, extra = ""): PullResult => ({ status: "error", code, message: `${PULL_ERRORS[code]}${extra} Nothing that was already saved has changed.` });
const storeCode = (e: unknown): PullErrorCode => (e instanceof PullStoreError && e.kind === "not_installed" ? "storage_missing" : "storage_failed");

export async function runGooglePull(deps: { store: PullStore; env?: Record<string, string | undefined>; fetch?: typeof fetch; now: Date; timeoutMs?: number }): Promise<PullResult> {
  const resolved = resolveGscConfig(deps.env);
  if (!resolved.ok) return failure(resolved.code);
  const property = GOOGLE_PULL_PROPERTY;
  const token = randomUUID();
  try {
    const claim = await deps.store.claim(property, token);
    if (claim !== "claimed") return failure(claim);
  } catch (e) {
    return failure(storeCode(e));
  }

  const stop = async (code: PullErrorCode, extra = "") => {
    // Best effort: if even this fails the lease expires by itself and the attempt shows as unfinished.
    await deps.store.fail(property, token, code).catch(() => {});
    return failure(code, extra);
  };

  const window = pullWindow(deps.now);
  let rows: DailyRow[];
  try {
    rows = await fetchDailySeries(resolved.config, window, { fetch: deps.fetch, now: deps.now, timeoutMs: deps.timeoutMs });
  } catch (e) {
    return stop(e instanceof GscError ? e.code : "google_error");
  }
  const over = aiExceedsWeb(rows);
  if (over.length) return stop("ai_exceeds_web", ` Days: ${over.slice(0, 5).join(", ")}${over.length > 5 ? " and more" : ""}.`);

  try {
    const applied = await deps.store.apply(property, token, window, rows);
    if (applied !== "ok") return stop(applied);
  } catch (e) {
    return stop(storeCode(e));
  }
  const n = (series: DailyRow["series"]) => rows.filter((r) => r.series === series).length;
  return { status: "ok", message: `Pulled ${window.from} to ${window.to}: Google reported ${n("generative_ai")} days for AI features and ${n("web")} days for ordinary Web. Days it did not report are not stored.` };
}
