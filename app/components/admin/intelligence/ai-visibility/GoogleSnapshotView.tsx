import Link from "next/link";
import { ReportTable } from "@/app/components/admin/intelligence/parts";
import { GOOGLE_SNAPSHOT_PAGE } from "@/app/lib/intelligence/google-ai-section";
import type { SnapshotInfo } from "@/app/lib/intelligence/ai-visibility";
import { formatPercent } from "@/app/lib/intelligence/native-reports-model";

const num = (n: number) => n.toLocaleString("en-CA");

/** Shown when the figures come from a saved Search Console export. Provenance, honesty about zeros, and the way to refresh. */
export function SnapshotStale({ info }: { info: SnapshotInfo }) {
  return (
    <p role="note" className="border border-[#8a5a00]/60 bg-[#fffaf0] px-4 py-3 text-sm text-[#5e3d00]">
      <strong className="font-semibold uppercase tracking-widest">Stale snapshot.</strong>{" "}
      The last day in this export is {info.period_to}, {info.freshness.days_old} days ago. The figures below are real but old.{" "}
      <Link href={GOOGLE_SNAPSHOT_PAGE} className="font-semibold underline underline-offset-4">Save a newer export</Link>.
    </p>
  );
}

export function ZeroAsExported({ missingDays }: { missingDays: number }) {
  return (
    <p className="text-xs leading-relaxed text-[#5a5049]">
      A zero in this snapshot is a zero <em>as exported</em>. Google writes values it cannot show (shown as ~ or - in Search Console) as zeros in the download, so a zero is not proof that nothing happened. In the daily charts above, a day with no bar is a zero as exported.{" "}
      {missingDays === 0 ? "This export lists every day of its period, so no day is missing." : `${missingDays} ${missingDays === 1 ? "day is" : "days are"} absent from the export and shown as missing, never as zero.`}
    </p>
  );
}

function Breakdown({ title, label, rows }: { title: string; label: string; rows: SnapshotInfo["countries"] }) {
  if (!rows.length) return null;
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-widest text-[#5a5049]">{title}</h4>
      <ReportTable label={`${title}, AI features`}>
        <table className="mt-2 w-full min-w-[320px] text-left text-sm tabular-nums">
          <caption className="sr-only">{title}: impressions, clicks and click-through rate in Google&apos;s AI features</caption>
          <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th scope="col" className="py-2 pr-4 font-normal">{label}</th><th scope="col" className="pr-4 text-right font-normal">Impressions</th><th scope="col" className="pr-4 text-right font-normal">Clicks</th><th scope="col" className="text-right font-normal">CTR</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-[#1a1816]/10">
                <th scope="row" className="py-2 pr-4 font-normal">{r.name}</th>
                <td className="pr-4 text-right">{num(r.impressions)}</td>
                <td className="pr-4 text-right">{num(r.clicks)}</td>
                <td className="text-right">{r.impressions > 0 ? formatPercent(r.clicks / r.impressions) : "Unavailable"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ReportTable>
    </div>
  );
}

export function SnapshotBreakdowns({ info }: { info: SnapshotInfo }) {
  if (!info.countries.length && !info.devices.length) return null;
  return (
    <div className="grid gap-8 bg-[#faf5eb] p-5 lg:grid-cols-2">
      <Breakdown title="By country" label="Country" rows={info.countries} />
      <Breakdown title="By device" label="Device" rows={info.devices} />
    </div>
  );
}

export function SnapshotProvenance({ info }: { info: SnapshotInfo }) {
  const rows: [string, string][] = [
    ["Property", info.property],
    ["Saved snapshot", `Revision ${info.revision}, reference ${info.ref}. One current snapshot is kept; a newer save replaces it and snapshots are never added together.`],
    ["Imported", info.imported_at.slice(0, 10)],
    ["Export date", info.exported_on ?? "Not recorded"],
    ["Filters as exported", info.filters.length ? info.filters.map((f) => `${f.filter}: ${f.value}`).join("; ") : "None recorded"],
  ];
  return (
    <div className="border border-[#1a1816]/10 bg-white/60 p-4 text-sm">
      <h4 className="text-xs font-semibold uppercase tracking-widest text-[#5a5049]">Where this snapshot came from</h4>
      <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0"><dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">{k}</dt><dd className="mt-1 [overflow-wrap:anywhere]">{v}</dd></div>
        ))}
      </dl>
      {info.notes.length ? (
        <details className="mt-4">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]">Notes from the import ({info.notes.length})</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[#1a1816]/75">{info.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </details>
      ) : null}
      <p className="mt-4 text-xs"><Link href={GOOGLE_SNAPSHOT_PAGE} className="font-semibold uppercase tracking-widest text-[#6b1f1f] underline underline-offset-4">Save a newer export →</Link></p>
    </div>
  );
}
