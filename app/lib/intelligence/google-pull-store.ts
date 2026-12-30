import "server-only";
import { getServiceClient } from "@/app/lib/supabase/service";
import { PullStoreError, type PullStore } from "./google-pull";
import type { PullState, StoredDailyRow } from "./google-pull-model";

/** Supabase-backed store. Service role only: both tables have row-level security on and no policy. */
type DbError = { code?: string; message?: string };
const missing = (e: DbError) => ["PGRST205", "PGRST202", "42P01", "42883"].includes(e.code ?? "");
const wrap = (e: DbError) => new PullStoreError(missing(e) ? "not_installed" : "failed");

export function supabasePullStore(): PullStore {
  const db = () => getServiceClient();
  return {
    async claim(property, token) {
      const { data, error } = await db().rpc("wi_google_claim_pull", { p_property: property, p_token: token });
      if (error) throw wrap(error);
      if (data === "claimed" || data === "busy" || data === "cooldown") return data;
      throw new PullStoreError("failed");
    },
    async apply(property, token, window, rows) {
      const { data, error } = await db().rpc("wi_google_apply_pull", { p_property: property, p_token: token, p_from: window.from, p_to: window.to, p_rows: rows });
      if (error) {
        if (/wi_ai_exceeds_web/.test(error.message ?? "")) return "ai_exceeds_web";
        throw wrap(error);
      }
      if (data === "ok" || data === "lost_lease") return data;
      throw new PullStoreError("failed");
    },
    async fail(property, token, code) {
      const { error } = await db().from("wi_google_pull_state").update({ last_attempt_code: code, lease_token: null, lease_until: null }).eq("property", property).eq("lease_token", token);
      if (error) throw wrap(error);
    },
    async read(property) {
      const state = await db().from("wi_google_pull_state").select("property, revision, last_attempt_at, last_attempt_code, last_success_at, window_from, window_to").eq("property", property).maybeSingle();
      if (state.error) throw wrap(state.error);
      if (!state.data) return null;
      const s = state.data as PullState;
      if (!s.window_from || !s.window_to) return { state: s, rows: [] };
      // At most two series times the window: far below PostgREST's row cap.
      const rows = await db().from("wi_google_daily").select("series, day, clicks, impressions, pulled_at").eq("property", property).gte("day", s.window_from).lte("day", s.window_to).order("day");
      if (rows.error) throw wrap(rows.error);
      return { state: s, rows: (rows.data ?? []) as StoredDailyRow[] };
    },
  };
}
