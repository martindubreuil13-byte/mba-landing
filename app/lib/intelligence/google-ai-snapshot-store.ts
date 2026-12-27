import { freshnessOf, GOOGLE_AI_SERIES, type BreakdownRow, type FilterRow, type Freshness, type GoogleAiSnapshot } from "./google-ai-snapshot-model";
import type { GoogleDay, GooglePage } from "./native-reports-model";

/**
 * Persistence rules for the single saved Google AI snapshot, with no database in sight. The store is a three-method
 * interface; production uses Supabase (google-ai-snapshots.ts), tests use memory.
 *
 *  - One current snapshot per (property, series). Each export is a rolling window, so snapshots are NEVER summed or
 *    stacked: that is how double counting is prevented. Saving replaces.
 *  - Identical content (same days, pages, countries, devices) is "unchanged": nothing is written.
 *  - A snapshot that ends before the saved one is refused: an old export must not silently overwrite a newer one.
 *  - Replacement is optimistic: it only succeeds if the revision read is still the current one.
 */
export type SnapshotRow = {
  property: string;
  series: typeof GOOGLE_AI_SERIES;
  revision: number;
  content_sha256: string;
  previous_sha256: string | null;
  search_type: "web_text";
  period_from: string;
  period_to: string;
  exported_on: string | null;
  imported_at: string;
  filters: FilterRow[];
  days: GoogleDay[];
  pages: GooglePage[];
  countries: BreakdownRow[];
  devices: BreakdownRow[];
  summary: GoogleAiSnapshot["summary"];
  warnings: string[];
};

export interface SnapshotStore {
  get(property: string, series: typeof GOOGLE_AI_SERIES): Promise<SnapshotRow | null>;
  insert(row: SnapshotRow): Promise<"ok" | "conflict">;
  replace(row: SnapshotRow, expectedRevision: number): Promise<"ok" | "conflict">;
}

/** Thrown by a store: the table is not there yet (not a failure: nothing has been imported), or it could not be read. */
export class SnapshotStoreError extends Error {
  constructor(readonly kind: "not_installed" | "read_failed" | "write_failed", message: string) {
    super(message);
  }
}

export type SaveOutcome =
  | { status: "created" | "replaced" | "unchanged"; row: SnapshotRow; previous: { period_from: string; period_to: string; revision: number } | null }
  | { status: "refused_older"; current: { period_from: string; period_to: string }; incoming: { from: string; to: string } }
  | { status: "conflict" };

export async function saveSnapshot(store: SnapshotStore, snapshot: GoogleAiSnapshot, opts: { sha256: string; warnings: string[]; now: Date }): Promise<SaveOutcome> {
  const current = await store.get(snapshot.property, snapshot.series);
  const row: SnapshotRow = {
    property: snapshot.property, series: snapshot.series, revision: 1, content_sha256: opts.sha256, previous_sha256: null,
    search_type: snapshot.search_type, period_from: snapshot.period.from, period_to: snapshot.period.to, exported_on: snapshot.exported_on,
    imported_at: opts.now.toISOString(), filters: snapshot.filters, days: snapshot.days, pages: snapshot.pages,
    countries: snapshot.countries, devices: snapshot.devices, summary: snapshot.summary, warnings: opts.warnings,
  };
  if (!current) return (await store.insert(row)) === "ok" ? { status: "created", row, previous: null } : { status: "conflict" };

  const previous = { period_from: current.period_from, period_to: current.period_to, revision: current.revision };
  if (current.content_sha256 === opts.sha256) return { status: "unchanged", row: current, previous };
  if (snapshot.period.to < current.period_to) return { status: "refused_older", current: { period_from: current.period_from, period_to: current.period_to }, incoming: snapshot.period };
  const next: SnapshotRow = { ...row, revision: current.revision + 1, previous_sha256: current.content_sha256 };
  return (await store.replace(next, current.revision)) === "ok" ? { status: "replaced", row: next, previous } : { status: "conflict" };
}

export type SnapshotRead = { kind: "none" } | { kind: "found"; row: SnapshotRow; freshness: Freshness };

/** `today` is an ISO day (UTC). A missing table reads as "none": nothing has been imported, which is not an error. */
export async function readSnapshot(store: SnapshotStore, property: string, today: string): Promise<SnapshotRead> {
  try {
    const row = await store.get(property, GOOGLE_AI_SERIES);
    return row ? { kind: "found", row, freshness: freshnessOf(row.period_to, today) } : { kind: "none" };
  } catch (e) {
    if (e instanceof SnapshotStoreError && e.kind === "not_installed") return { kind: "none" };
    throw e;
  }
}
