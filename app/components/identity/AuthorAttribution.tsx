import Link from "next/link";
import { IDENTITY_STATEMENT } from "@/app/lib/identity";
import { PRINCIPAL_NAME } from "@/app/lib/seo";

/**
 * Closing attribution for every Answer and essay: who wrote it and why they are qualified to, in the same words the
 * site uses everywhere else. The article's own structured data already names the author (by @id); this is the
 * visible counterpart.
 */
export default function AuthorAttribution() {
  return (
    <aside aria-labelledby="about-the-author" className="w-full bg-white px-6 pb-24 pt-4 text-[#1a1816] md:px-12 lg:px-16">
      <div className="mx-auto max-w-3xl border-t border-[#1a1816]/10 pt-10">
        <p id="about-the-author" className="text-xs font-semibold uppercase tracking-widest text-[#6b1f1f]">About the author</p>
        <p className="mt-4 text-lg leading-relaxed text-[#1a1816]/85">
          <Link href="/martin" className="font-medium underline decoration-[#6b1f1f]/40 underline-offset-4 hover:decoration-[#6b1f1f]">{PRINCIPAL_NAME}</Link>
          {IDENTITY_STATEMENT.slice(PRINCIPAL_NAME.length)}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-semibold uppercase tracking-widest text-[#6b1f1f]">
          <Link href="/martin" className="border-b-2 border-[#6b1f1f] pb-1 hover:border-[#6b1f1f]/60">About Martin →</Link>
          <Link href="/lets-talk" className="border-b-2 border-[#6b1f1f] pb-1 hover:border-[#6b1f1f]/60">Let’s talk →</Link>
        </div>
      </div>
    </aside>
  );
}
