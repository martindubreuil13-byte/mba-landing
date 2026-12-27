import { createHash } from "node:crypto";
import { canonicalSnapshot, parseGoogleAiZip, type FilterRow, type GoogleAiSnapshot } from "./google-ai-snapshot-model";
import { saveSnapshot, type SnapshotStore } from "./google-ai-snapshot-store";

/**
 * What the admin "Google snapshot" form does, with the store and the clock injected. The server action is a thin wrapper
 * (admin check, form reading, cache refresh). "check" validates and reports; it never writes. "save" validates again from
 * the same bytes (nothing the browser says is trusted), needs an explicit confirmation, and writes through the store.
 */
export const MAX_UPLOAD_BYTES = 900_000; // below the default 1 MB server action body limit; a real export is about 1.5 KB

export type SnapshotSummary = {
  property: string; period_from: string; period_to: string; exported_on: string | null; days: number; clicks: number; impressions: number;
  zero_impression_days: number; pages: number; countries: number; devices: number; filters: FilterRow[];
};
export type SnapshotFormState =
  | { status: "idle" }
  | { status: "error"; errors: string[]; warnings: string[] }
  | { status: "checked"; summary: SnapshotSummary; warnings: string[]; message: string }
  | { status: "saved"; outcome: "created" | "replaced" | "unchanged"; summary: SnapshotSummary; warnings: string[]; message: string }
  | { status: "refused"; errors: string[]; summary: SnapshotSummary; warnings: string[] };

export const summaryOf = (s: GoogleAiSnapshot): SnapshotSummary => ({
  property: s.property, period_from: s.period.from, period_to: s.period.to, exported_on: s.exported_on, days: s.summary.days_reported, clicks: s.summary.clicks,
  impressions: s.summary.impressions, zero_impression_days: s.summary.zero_impression_days, pages: s.pages.length, countries: s.countries.length, devices: s.devices.length, filters: s.filters,
});
export const sha256Of = (s: GoogleAiSnapshot) => createHash("sha256").update(canonicalSnapshot(s)).digest("hex");

export async function processGoogleSnapshotUpload(input: {
  bytes: Uint8Array | null; tooLarge?: boolean; fileName: string | null; intent: "check" | "save"; confirmed: boolean; siteHost: string; store: SnapshotStore; now: Date;
}): Promise<SnapshotFormState> {
  if (input.tooLarge || (input.bytes && input.bytes.length > MAX_UPLOAD_BYTES)) return { status: "error", errors: ["That file is far larger than a Search Console export. Nothing was read."], warnings: [] };
  if (!input.bytes || input.bytes.length === 0) return { status: "error", errors: ["Choose the export zip first."], warnings: [] };
  const parsed = parseGoogleAiZip(input.bytes, input.fileName, input.siteHost);
  if (!parsed.ok) return { status: "error", errors: parsed.errors, warnings: parsed.warnings };
  const summary = summaryOf(parsed.snapshot);
  if (input.intent === "check") return { status: "checked", summary, warnings: parsed.warnings, message: "This export is valid. Nothing has been saved." };
  if (!input.confirmed) return { status: "error", errors: ["Tick the confirmation box to save. Nothing was saved."], warnings: parsed.warnings };

  let outcome;
  try {
    outcome = await saveSnapshot(input.store, parsed.snapshot, { sha256: sha256Of(parsed.snapshot), warnings: parsed.warnings, now: input.now });
  } catch {
    return { status: "error", errors: ["The snapshot could not be saved just now. Nothing was changed. Try again; if it keeps failing the database connection needs checking."], warnings: parsed.warnings };
  }
  if (outcome.status === "refused_older") return { status: "refused", summary, warnings: parsed.warnings, errors: [`The saved snapshot already runs to ${outcome.current.period_to}; this export ends ${outcome.incoming.to}. An older export does not replace a newer one. Nothing was changed.`] };
  if (outcome.status === "conflict") return { status: "refused", summary, warnings: parsed.warnings, errors: ["Another save changed the snapshot at the same moment. Nothing was changed; check the page and try again."] };
  const message =
    outcome.status === "created" ? "Saved. This is now the Google AI snapshot."
    : outcome.status === "replaced" ? `Saved. It replaced the earlier snapshot (${outcome.previous?.period_from} to ${outcome.previous?.period_to}); the two are not added together.`
    : "Nothing changed: this export is identical to the saved snapshot.";
  return { status: "saved", outcome: outcome.status, summary, warnings: parsed.warnings, message };
}
