import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/app/components/admin/AdminShell";
import GoogleSnapshotForm from "@/app/components/admin/intelligence/ai-visibility/GoogleSnapshotForm";
import { requireAdmin } from "@/app/lib/supabase/admin-session";
import { SITE_URL } from "@/app/lib/seo";
import { loadGoogleAiSnapshotSection, propertyCandidates } from "@/app/lib/intelligence/google-ai-section";
import { propertyHost } from "@/app/lib/intelligence/google-ai-snapshot-model";
import { supabaseSnapshotStore } from "@/app/lib/intelligence/google-ai-snapshots";
import GooglePullPanel from "@/app/components/admin/intelligence/ai-visibility/GooglePullPanel";
import { supabasePullStore } from "@/app/lib/intelligence/google-pull-store";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Google data | AI Visibility | Website Intelligence" };
export const dynamic = "force-dynamic";

export default async function GoogleSnapshotPage() {
  await requireAdmin();
  const host = propertyHost(SITE_URL) ?? "";
  const pullStore = supabasePullStore();
  const current = await loadGoogleAiSnapshotSection({ store: supabaseSnapshotStore(), properties: propertyCandidates(host), today: new Date().toISOString().slice(0, 10) });
  return (
    <AdminShell>
      <header className="mb-7 border-t-4 border-[#6b1f1f] bg-[#faf5eb] px-5 py-6 text-[#1a1816] sm:px-8 sm:py-8">
        <p className="text-xs uppercase tracking-[0.25em] text-[#6b1f1f]">Website Intelligence · AI Visibility</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">Google data</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5a5049]">
          Two ways to give the Google card real, dated figures: a read-only pull from the Search Console API, or, as a fallback, a saved export that you download and upload yourself. They are never added together.
        </p>
      </header>
      <Link href="/admin/intelligence/ai-visibility#google-ai" className="mb-6 inline-block text-xs uppercase tracking-widest text-[#6b1f1f]">← Back to AI Visibility</Link>

      <GooglePullPanel store={pullStore} />

      <h2 className="mb-4 font-serif text-3xl">Fallback: save an export</h2>
      <section aria-labelledby="current" className="mb-8 border border-[#1a1816]/12 bg-white/60 p-5 text-sm">
        <h2 id="current" className="font-serif text-2xl">Currently saved</h2>
        {current.status === "available" && current.snapshot ? (
          <p className="mt-2">
            {current.snapshot.period_from} to {current.snapshot.period_to}, imported {current.snapshot.imported_at.slice(0, 10)} (revision {current.snapshot.revision}, reference {current.snapshot.ref}).{" "}
            {current.snapshot.freshness.stale ? <strong className="font-semibold text-[#5e3d00]">Stale: the last day is {current.snapshot.freshness.days_old} days old.</strong> : `The last day is ${current.snapshot.freshness.days_old} days old.`}
          </p>
        ) : current.status === "unavailable" && current.kind === "read_failed" ? (
          <p className="mt-2">The saved snapshot could not be read just now. That is a read problem, not an empty report.</p>
        ) : (
          <p className="mt-2">No snapshot has been saved yet.</p>
        )}
      </section>

      <section aria-labelledby="how" className="mb-8 max-w-3xl text-sm leading-relaxed text-[#1a1816]/80">
        <h2 id="how" className="font-serif text-2xl text-[#1a1816]">How</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>In Search Console open Performance, then <strong>Generative AI features</strong>. Leave every filter off and pick the range you want.</li>
          <li>Choose Export, then Download Excel or CSV as a zip. <strong>Keep the file name Google gave it</strong>: it is the only place the report is named.</li>
          <li>Choose the file below and press <strong>Check only</strong>. Nothing is saved.</li>
          <li>Tick the confirmation and press <strong>Save snapshot</strong>. A newer export replaces the saved one; an older one is refused; an identical one changes nothing.</li>
        </ol>
        <p className="mt-3 text-xs text-[#5a5049]">
          The report has pages, countries, devices and dates only: no queries and no position, so none are shown. Google writes values it cannot show as zeros in the download. These figures are a subset of Google Web search and are never added to AI visits or anything else.
        </p>
      </section>

      <GoogleSnapshotForm />
    </AdminShell>
  );
}
