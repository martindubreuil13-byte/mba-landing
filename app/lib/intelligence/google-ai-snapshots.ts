import "server-only";
import { getServiceClient } from "@/app/lib/supabase/service";
import { SnapshotStoreError, type SnapshotRow, type SnapshotStore } from "./google-ai-snapshot-store";

/** Supabase-backed store. Service role only: the table has row-level security on and no policy. */
const TABLE = "wi_google_ai_snapshots";

const notInstalled = (e: { code?: string; message?: string }) => e.code === "PGRST205" || e.code === "42P01" || /could not find the table|does not exist/i.test(e.message ?? "");



export function supabaseSnapshotStore(): SnapshotStore {
  const db = () => getServiceClient();
  return {
    async get(property, series) {
      const { data, error } = await db().from(TABLE).select("*").eq("property", property).eq("series", series).maybeSingle();
      if (error) throw new SnapshotStoreError(notInstalled(error) ? "not_installed" : "read_failed", error.message);
      return (data as SnapshotRow | null) ?? null;
    },
    async insert(row) {
      const { error } = await db().from(TABLE).insert(row);
      if (!error) return "ok";
      if (error.code === "23505") return "conflict";
      throw new SnapshotStoreError(notInstalled(error) ? "not_installed" : "write_failed", error.message);
    },
    async replace(row, expectedRevision) {
      const { property, series, ...rest } = row;
      const { data, error } = await db().from(TABLE).update(rest).eq("property", property).eq("series", series).eq("revision", expectedRevision).select("revision");
      if (error) throw new SnapshotStoreError(notInstalled(error) ? "not_installed" : "write_failed", error.message);
      return data && data.length === 1 ? "ok" : "conflict";
    },
  };
}
