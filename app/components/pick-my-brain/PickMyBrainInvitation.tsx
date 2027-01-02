import Link from "next/link";

/** Where Pick My Brain lives: the Knowledge Hub's search line. */
export const PICK_MY_BRAIN_HREF = "/knowledge#pick-my-brain";

/**
 * Above the footer on every page except the homepage, the Knowledge Hub and Let’s Talk: a short invitation to the one Pick My Brain,
 * which is on the Knowledge Hub. It keeps the id "pick-my-brain", so old links such as /answers#pick-my-brain still land
 * on a way to the search rather than on nothing.
 *
 * `withAsk` adds "Ask me directly", a link to #ask that opens the private question dialog (AskDialog), for pages that do not
 * already offer one. The footer decides, and mounts the dialog with it.
 */
export default function PickMyBrainInvitation({ withAsk = false }: { withAsk?: boolean }) {
  return (
    <section
      id="pick-my-brain"
      aria-labelledby="pick-my-brain-heading"
      className="scroll-mt-16 w-full bg-[#f5f1ed] text-[#1a1816] border-t border-[#1a1816]/8 px-6 md:px-12 lg:px-16 py-12 md:py-14"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 id="pick-my-brain-heading" className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6b1f1f]">
            Pick My Brain
          </h2>
          <p className="mt-3 text-2xl md:text-3xl font-light leading-snug tracking-tight">Something specific on your mind?</p>
          <p className="mt-2 text-base leading-relaxed text-[#1a1816]/70">The answer may already be here. If it isn&apos;t, challenge accepted.</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-4 md:items-end">
          <Link
            href={PICK_MY_BRAIN_HREF}
            className="border-b border-[#1a1816] pb-1 text-xs font-semibold uppercase tracking-[0.18em] transition-colors hover:border-[#6b1f1f] hover:text-[#6b1f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
          >
            Search the Knowledge Hub →
          </Link>
          {withAsk && (
            <a
              href="#ask"
              className="border-b border-transparent pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#1a1816]/65 transition-colors hover:border-[#6b1f1f] hover:text-[#6b1f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
            >
              Ask me directly
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
