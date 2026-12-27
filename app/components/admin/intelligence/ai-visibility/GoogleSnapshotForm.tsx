"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { googleSnapshotAction } from "@/app/admin/intelligence/ai-visibility/google-snapshot/actions";
import type { SnapshotFormState, SnapshotSummary } from "@/app/lib/intelligence/google-ai-snapshot-action";

const btn = "border px-4 py-2 text-xs font-semibold uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] disabled:opacity-50";
const num = (n: number) => n.toLocaleString("en-CA");

function Summary({ s }: { s: SnapshotSummary }) {
  const rows: [string, string][] = [
    ["Property", s.property],
    ["Period", `${s.period_from} to ${s.period_to} (${s.days} days reported)`],
    ["Impressions as exported", num(s.impressions)],
    ["Clicks as exported", num(s.clicks)],
    ["Days with zero impressions", String(s.zero_impression_days)],
    ["Rows", `${s.pages} pages, ${s.countries} countries, ${s.devices} devices`],
    ["Filters as exported", s.filters.map((f) => `${f.filter}: ${f.value}`).join("; ") || "None"],
    ["Export date", s.exported_on ?? "Not recorded"],
  ];
  return (
    <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">{k}</dt><dd className="mt-1 tabular-nums [overflow-wrap:anywhere]">{v}</dd></div>)}
    </dl>
  );
}

/** Admin-only. "Check" validates and never writes; "Save" validates again on the server and needs the box ticked. */
export default function GoogleSnapshotForm() {
  const [state, action, actionPending] = useActionState<SnapshotFormState, FormData>(googleSnapshotAction, { status: "idle" });
  const [transitionPending, startTransition] = useTransition();
  const pending = actionPending || transitionPending;
  // Submitting through a transition (not the form's `action` prop) keeps the chosen file and the tick after "Check only":
  // React resets an uncontrolled form once an action completes, which would force the file to be picked again before saving.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = new FormData(event.currentTarget);
    if (submitter?.name) data.set(submitter.name, submitter.value);
    startTransition(() => action(data));
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5 border border-[#1a1816]/12 bg-white/70 p-5 sm:p-6">
      <div>
        <label htmlFor="export" className="block text-xs uppercase tracking-widest text-[#5a5049]">Search Console export (the zip, with its original name)</label>
        <input id="export" name="export" type="file" accept=".zip,application/zip" required className="mt-2 block w-full max-w-xl border border-[#1a1816]/15 bg-white px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-[#faf5eb] file:px-3 file:py-1 file:text-xs file:uppercase file:tracking-widest" />
      </div>
      <label className="flex max-w-2xl items-start gap-3 text-sm text-[#1a1816]/80">
        <input type="checkbox" name="confirm" value="yes" className="mt-1 h-4 w-4" />
        <span>I downloaded this from Search Console, Performance, <strong>Generative AI features</strong>, with no filters. Saving replaces the current snapshot; the two are never added together.</span>
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="submit" name="intent" value="check" disabled={pending} className={`${btn} border-[#1a1816]/25 bg-white text-[#1a1816]/80 hover:border-[#1a1816]/50`}>Check only</button>
        <button type="submit" name="intent" value="save" disabled={pending} className={`${btn} border-[#6b1f1f] bg-[#6b1f1f] text-white`}>Save snapshot</button>
        {pending ? <span role="status" className="self-center text-xs text-[#5a5049]">Working…</span> : null}
      </div>

      <div aria-live="polite" className="text-sm">
        {state.status === "error" || state.status === "refused" ? (
          <div role="alert" className="border border-[#8b1a1a]/50 bg-[#fbeaea] p-4 text-[#5a1010]">
            <p className="font-semibold">Not saved</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">{state.errors.map((e) => <li key={e}>{e}</li>)}</ul>
            {state.status === "refused" ? <Summary s={state.summary} /> : null}
          </div>
        ) : null}
        {state.status === "checked" || state.status === "saved" ? (
          <div className={`border p-4 ${state.status === "saved" ? "border-[#2f5d3a]/50 bg-[#eef5ee] text-[#244a2e]" : "border-[#1a1816]/20 bg-[#faf5eb]"}`}>
            <p className="font-semibold">{state.message}</p>
            <Summary s={state.summary} />
            {state.warnings.length ? (
              <details className="mt-4">
                <summary className="cursor-pointer text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]">Notes ({state.warnings.length})</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[#1a1816]/80">{state.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
              </details>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}
