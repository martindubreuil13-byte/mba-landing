import { GOOGLE_DEFINITIONS, GOOGLE_LIMITS, UNAVAILABLE_GOOGLE, type GoogleAiData, type SectionState } from "./ai-visibility";
import { readSnapshot, type SnapshotRead, type SnapshotRow, type SnapshotStore } from "./google-ai-snapshot-store";
import { summarizeGoogle } from "./native-reports-model";

/**
 * The Google AI section from a SAVED snapshot. Four honest outcomes, never a zero:
 *   found, fresh        -> available (figures as exported, with provenance)
 *   found, stale        -> available, flagged stale
 *   nothing saved       -> unavailable ("not imported"), including a table that does not exist yet
 *   read failed         -> unavailable ("read_failed"): a problem reading, which is not the same as nothing imported
 * Illustrative fixtures are a separate, flag-gated path and are handled by the caller, never mixed with this one.
 */
export const GOOGLE_SNAPSHOT_PAGE = "/admin/intelligence/ai-visibility/google-snapshot";

const day = (iso: string) => iso.slice(0, 10);

export function sectionFromRow(row: SnapshotRow, freshness: { stale: boolean; days_old: number }): Extract<SectionState<GoogleAiData>, { status: "available" }> {
  const summary = summarizeGoogle(row.days, { from: row.period_from, to: row.period_to });
  return {
    status: "available",
    illustrative: false,
    data: { summary, days: row.days, pages: row.pages, warnings: [] },
    meta: {
      source: "Google Search Console, Generative AI features report (a saved export snapshot)",
      last_update: `Imported ${day(row.imported_at)}; last reported day ${row.period_to}`,
      period: `${row.period_from} to ${row.period_to} (Pacific Time days)`,
      definitions: GOOGLE_DEFINITIONS,
      limitations: [
        "A saved export is a point-in-time copy. Days after its last reported day are not included until a newer export is saved, and the newest days can still change.",
        ...GOOGLE_LIMITS,
      ],
    },
    snapshot: {
      property: row.property, revision: row.revision, imported_at: row.imported_at, exported_on: row.exported_on,
      period_from: row.period_from, period_to: row.period_to, search_type: row.search_type, filters: row.filters,
      countries: row.countries, devices: row.devices, freshness, ref: row.content_sha256.slice(0, 8),
      zero_impression_days: row.summary.zero_impression_days, notes: row.warnings,
    },
  };
}

/** Every way a Search Console property for this host can be written; one site has one saved snapshot. */
export const propertyCandidates = (host: string) => [`https://${host}/`, `https://www.${host}/`, `sc-domain:${host}`];

export async function loadGoogleAiSnapshotSection(deps: { store: SnapshotStore; properties: string[]; today: string }): Promise<SectionState<GoogleAiData>> {
  try {
    const found: Extract<SnapshotRead, { kind: "found" }>[] = [];
    for (const property of deps.properties) {
      const read = await readSnapshot(deps.store, property, deps.today);
      if (read.kind === "found") found.push(read);
    }
    const best = found.sort((a, b) => b.row.period_to.localeCompare(a.row.period_to) || b.row.imported_at.localeCompare(a.row.imported_at))[0];
    return best ? sectionFromRow(best.row, best.freshness) : UNAVAILABLE_GOOGLE;
  } catch {
    return {
      status: "unavailable",
      kind: "read_failed",
      // We could not read it, so we do not know whether anything was ever imported: never say "Never imported" here.
      meta: { ...UNAVAILABLE_GOOGLE.meta, last_update: "Unknown: the saved snapshot could not be read", period: "Unknown" },
      reason: "The saved Google snapshot could not be read just now, so no Google figure is shown. This is a problem reading, not a zero and not an empty report.",
      to_connect: ["Reload the page. Nothing was changed or lost.", "If it keeps failing, the database connection needs checking."],
    };
  }
}

