"use client";

import { useActionState } from "react";
import { googlePullAction } from "@/app/admin/intelligence/ai-visibility/google-snapshot/pull-actions";
import type { PullResult } from "@/app/lib/intelligence/google-pull";

export default function GooglePullButton({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<PullResult | null>(() => googlePullAction(), null);
  return (
    <form action={action} className="mt-4">
      <button type="submit" disabled={disabled || pending} className="border border-[#6b1f1f] bg-[#6b1f1f] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] disabled:opacity-50">Pull now</button>
      {pending ? <span role="status" className="ml-3 text-xs text-[#5a5049]">Asking Google…</span> : null}
      <div aria-live="polite">
        {state && !pending ? (
          <p className={`mt-3 border p-3 text-sm ${state.status === "ok" ? "border-[#2f5d3a]/50 bg-[#eef5ee] text-[#244a2e]" : "border-[#8b1a1a]/50 bg-[#fbeaea] text-[#5a1010]"}`}>{state.message}</p>
        ) : null}
      </div>
    </form>
  );
}
