import { pullErrorText } from "@/app/lib/intelligence/google-pull-errors";
import { PullStoreError, type PullStore } from "@/app/lib/intelligence/google-pull";
import { GOOGLE_PULL_PROPERTY, PULL_WINDOW_DAYS, type PullState } from "@/app/lib/intelligence/google-pull-model";
import { resolveGscConfig } from "@/app/lib/intelligence/google-search-console";
import GooglePullButton from "./GooglePullButton";

const at = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;

/** Server component: says whether a pull can run and what the last one did. Shows no setting value. */
export default async function GooglePullPanel({ store }: { store: PullStore }) {
  const config = resolveGscConfig();
  let state: PullState | null = null;
  let storage: string | null = null;
  try {
    state = (await store.read(GOOGLE_PULL_PROPERTY))?.state ?? null;
  } catch (e) {
    storage = pullErrorText(e instanceof PullStoreError && e.kind === "not_installed" ? "storage_missing" : "storage_failed");
  }
  const blocked = [config.ok ? null : pullErrorText(config.code), storage].filter((x): x is string => x !== null);
  const code = state?.last_attempt_code;

  return (
    <section aria-labelledby="pull" className="mb-10 border border-[#1a1816]/12 bg-white/70 p-5 text-sm sm:p-6">
      <h2 id="pull" className="font-serif text-2xl">Pull from Google</h2>
      <p className="mt-2 max-w-2xl text-[#1a1816]/80">
        Reads finalized daily clicks and impressions for the last {PULL_WINDOW_DAYS} days, separately for Generative AI features and ordinary Web search. Read only. No queries, pages or positions. Nothing is scheduled.
      </p>
      <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-3">
        <div className="min-w-0"><dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Property</dt><dd className="mt-1 [overflow-wrap:anywhere]">{GOOGLE_PULL_PROPERTY}</dd></div>
        <div><dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Last successful pull</dt><dd className="mt-1">{state?.last_success_at ? at(state.last_success_at) : storage ? "Unknown" : "None yet"}</dd></div>
        <div><dt className="text-[11px] uppercase tracking-widest text-[#5a5049]">Last attempt</dt><dd className="mt-1">{state?.last_attempt_at ? `${at(state.last_attempt_at)}: ${code === "ok" ? "succeeded" : code === "running" ? "not finished" : "failed"}` : storage ? "Unknown" : "None yet"}</dd></div>
      </dl>
      {code && code !== "ok" && code !== "running" ? <p className="mt-3 text-[#5a1010]">{pullErrorText(code)}</p> : null}
      {blocked.length ? <ul className="mt-4 list-disc space-y-1 pl-5 text-[#5e3d00]">{blocked.map((b) => <li key={b}>{b}</li>)}</ul> : null}
      <GooglePullButton disabled={blocked.length > 0} />
    </section>
  );
}
