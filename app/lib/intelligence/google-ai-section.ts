import { GOOGLE_DEFINITIONS, GOOGLE_LIMITS, UNAVAILABLE_GOOGLE, type GoogleAiData, type SectionState } from "./ai-visibility";
import { readSnapshot, type SnapshotRead, type SnapshotRow, type SnapshotStore } from "./google-ai-snapshot-store";
import { summarizeGoogle } from "./native-reports-model";
import { PullStoreError, type PullStore } from "./google-pull";
import { buildPullView, GOOGLE_PULL_PROPERTY, type PullView } from "./google-pull-model";
import { pullErrorText } from "./google-pull-errors";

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


export type PullRead = { kind: "none"; failure: string | null } | { kind: "read_failed" } | { kind: "found"; view: PullView };

/** Missing tables mean pulls are not set up: that reads as "none", and the page behaves as before. */
export async function readGooglePull(store: PullStore, today: string): Promise<PullRead> {
  try {
    const got = await store.read(GOOGLE_PULL_PROPERTY);
    if (!got) return { kind: "none", failure: null };
    const view = buildPullView(got.state, got.rows, today);
    if (view) return { kind: "found", view };
    const code = got.state.last_attempt_code;
    return { kind: "none", failure: code && code !== "running" && code !== "ok" ? pullErrorText(code) : null };
  } catch (e) {
    return e instanceof PullStoreError && e.kind === "not_installed" ? { kind: "none", failure: null } : { kind: "read_failed" };
  }
}

const PULL_SOURCE = "Google Search Console API, read only (finalized daily rows)";
const PULL_LIMITS = [
  ...GOOGLE_LIMITS.slice(0, 3),
  "Reported in Pacific Time, finalized data only, so the newest days arrive later. A day Google does not report is shown as none reported, never as zero.",
  "Pulled by hand: nothing is scheduled, so these figures are as old as the last pull.",
];
const pullMeta = (v: PullView) => ({
  source: PULL_SOURCE,
  last_update: `Pulled ${day(v.last_success_at)}; ${v.through ? `last reported day ${v.through}` : "no day reported"}`,
  period: `${v.ai.from} to ${v.through ?? v.to} (Pacific Time days)`,
  definitions: GOOGLE_DEFINITIONS,
  limitations: PULL_LIMITS,
});

export function sectionFromPull(view: PullView): Extract<SectionState<GoogleAiData>, { status: "available" }> {
  const days = view.ai.days.map((d) => ({ ...d, ctr_reported: null }));
  return {
    status: "available",
    illustrative: false,
    data: { summary: summarizeGoogle(days, { from: view.ai.from, to: view.through! }), days, pages: [], warnings: [] },
    meta: pullMeta(view),
    pull: view,
  };
}

/**
 * One Google AI section from the two sources, never a sum of them. The API pull is shown when it has AI rows and reaches at
 * least as far as the saved export; otherwise the saved export is shown, and the note says why.
 */
export function chooseGoogleSection(snapshot: SectionState<GoogleAiData>, pull: PullRead): SectionState<GoogleAiData> {
  if (pull.kind === "read_failed") {
    const note = "The figures pulled from Google could not be read just now.";
    if (snapshot.status === "available") return { ...snapshot, note: `${note} The saved export is shown instead.` };
    return {
      status: "unavailable", kind: "read_failed",
      meta: { ...snapshot.meta, last_update: "Unknown: the pulled figures could not be read", period: "Unknown" },
      reason: `${note} No Google figure is shown. This is a problem reading, not a zero.`,
      to_connect: ["Reload the page. Nothing was changed or lost.", "If it keeps failing, the database connection needs checking."],
    };
  }
  if (pull.kind === "none") return pull.failure ? { ...snapshot, note: `The last pull from Google failed: ${pull.failure}` } : snapshot;

  const v = pull.view;
  const failed = v.last_failure ? `The last pull from Google, on ${day(v.last_failure.at)}, failed: ${pullErrorText(v.last_failure.code)}` : null;
  const saved = snapshot.status === "available" && snapshot.snapshot ? snapshot.snapshot : null;
  if (v.through && v.ai.days.length && (!saved || v.through >= saved.period_to)) {
    const also = saved ? `A saved export (${saved.period_from} to ${saved.period_to}) is also kept. It is not added to these figures.` : null;
    const note = [failed, also].filter(Boolean).join(" ");
    return { ...sectionFromPull(v), ...(note ? { note } : {}) };
  }
  const none = `The pull on ${day(v.last_success_at)} found no AI rows from ${v.ai.from} to ${v.through ?? v.to}: none reported, which is not a measured zero.`;
  if (saved && snapshot.status === "available") {
    const why = v.through && v.ai.days.length ? `Figures pulled from Google reach only ${v.through}, so the newer saved export is shown.` : none;
    return { ...snapshot, note: [failed, why].filter(Boolean).join(" ") };
  }
  return {
    status: "unavailable", kind: "none_reported", meta: pullMeta(v), reason: none,
    to_connect: ["Pull again later: Google publishes finalized days with a delay."],
    ...(failed ? { note: failed } : {}),
  };
}
