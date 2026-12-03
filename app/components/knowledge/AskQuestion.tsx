/* eslint-disable react/no-unescaped-entities */
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { AskMartinForm, AskMartinSent, useAskMartin } from "@/app/components/pick-my-brain/AskMartin";
import { useReady } from "./useReady";
import { FOCUS, GUTTER, KICKER, MEASURE, PAPER } from "./surface";

/** A private question, asked directly: the same "Ask Martin" submission Pick My Brain already offers, without needing a search first. */
export default function AskQuestion() {
  const ready = useReady();
  const pathname = usePathname();
  const ask = useAskMartin("open");

  return (
    <section id="ask" aria-labelledby="ask-heading" className={`scroll-mt-16 border-b border-[#1a1816]/15 bg-[#f5f1ed] py-16 md:py-24 lg:py-28 ${GUTTER}`} style={PAPER}>
      <div className={`grid grid-cols-1 gap-y-12 border-t border-[#1a1816] pt-12 lg:grid-cols-12 lg:gap-x-12 ${MEASURE}`}>
        <div className="lg:col-span-5">
          <p className={`text-[#6b1f1f] ${KICKER}`}>04 — Ask a Question</p>
          <h2 id="ask-heading" className="mt-7 max-w-md font-serif text-4xl leading-[1.06] tracking-tight md:text-6xl">Some questions are better asked directly.</h2>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-[#1a1816]/75">
            Send yours privately. It comes to me, not onto this page. It may become one of the next questions I answer; sending it doesn't guarantee a personal reply.
          </p>
        </div>

        <div className="relative bg-[#ffffff] px-6 py-9 md:p-12 lg:col-span-7">
          {/* Registration marks at two corners of the sheet. */}
          <span aria-hidden="true" className="absolute -left-px -top-px h-8 w-8 border-l-2 border-t-2 border-[#6b1f1f]" />
          <span aria-hidden="true" className="absolute -bottom-px -right-px h-8 w-8 border-b-2 border-r-2 border-[#6b1f1f]" />
          <div aria-live="polite">
            {ask.status === "sent" ? (
              <AskMartinSent />
            ) : (
              <AskMartinForm ask={ask} searchId={null} pagePath={pathname} idPrefix="ask" ready={ready} className="space-y-8" />
            )}
          </div>
          <noscript>
            <p className="mt-6 text-sm text-[#6b1f1f]">
              Sending from this form needs JavaScript. <Link href="/lets-talk" className={`underline ${FOCUS}`}>Let's Talk</Link> is another way to get in touch.
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
