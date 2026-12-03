"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ASK_EVENT, AskMartinForm, AskMartinSent, PRIVATE_NOTE, useAskMartin, type AskRequest } from "@/app/components/pick-my-brain/AskMartin";
import { FOCUS, KICKER } from "./surface";
import { useReady } from "./useReady";

/** How the invitation that was followed is answered. A link chooses with data-ask. */
const VOICES = {
  question: { title: "Ask me directly.", field: "Question" },
  perspective: { title: "Let's hear it.", field: "Your question or perspective" },
};

/**
 * Ask a Question, wherever it is wanted: any link to #ask on the page, an address ending in #ask, or a search that fell short, opens this
 * dialog over the place the visitor is reading. It is the existing private "Ask Martin" submission. What has been typed stays if the dialog is closed.
 * Without JavaScript the same link reveals it as an ordinary panel at the end of the page.
 */
export default function AskDialog() {
  const ready = useReady();
  const pathname = usePathname();
  const ask = useAskMartin("open");
  const [voice, setVoice] = useState<keyof typeof VOICES>("question");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [searchId, setSearchId] = useState<string | null>(null);
  const carry = useRef<(request: AskRequest) => void>(() => {});

  useEffect(() => {
    carry.current = (request) => {
      ask.open(request.question);
      setSearchId(request.searchId);
    };
  });

  useEffect(() => {
    const open = (from?: Element) => {
      const element = dialog.current;
      if (!element || element.open) return;
      setVoice(from?.getAttribute("data-ask") === "perspective" ? "perspective" : "question");
      element.showModal();
      heading.current?.focus();
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href="#ask"]') : null;
      if (!link) return;
      event.preventDefault();
      open(link);
    };
    const onAddress = () => {
      if (window.location.hash === "#ask") open();
    };
    const onRequest = (event: Event) => {
      carry.current((event as CustomEvent<AskRequest>).detail);
      open();
    };
    onAddress();
    window.addEventListener(ASK_EVENT, onRequest);
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onAddress);
    return () => {
      window.removeEventListener(ASK_EVENT, onRequest);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onAddress);
    };
  }, []);

  const closed = () => {
    if (window.location.hash === "#ask") window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (ask.status === "sent") {
      ask.open("");
      setSearchId(null);
    }
  };

  return (
    <dialog
      ref={dialog}
      id="ask"
      aria-labelledby="ask-heading"
      onClose={closed}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain bg-[#ffffff] p-0 text-[#1a1816] backdrop:bg-[#1a1816]/75 open:motion-safe:animate-[fadeInUp_350ms_ease-out_both] max-sm:mb-0 max-sm:w-full max-sm:max-w-full ${
        ready ? "" : "target:static target:block target:max-h-none target:w-full target:max-w-full target:scroll-mt-16"
      }`}
    >
      <div className="relative border-t-4 border-[#6b1f1f] px-6 pb-9 pt-6 md:px-11 md:pb-11 md:pt-8">
        <div className="flex items-start justify-between gap-6">
          <p className={`pt-2 text-[#6b1f1f] ${KICKER}`}>Ask a Question</p>
          {ready && (
            <button type="button" onClick={() => dialog.current?.close()} className={`-mr-2 cursor-pointer px-2 py-2 text-[#1a1816]/70 hover:text-[#6b1f1f] ${KICKER} ${FOCUS}`}>
              Close <span aria-hidden="true">×</span>
            </button>
          )}
        </div>
        <h2 ref={heading} tabIndex={-1} id="ask-heading" className="mt-4 font-serif text-4xl leading-tight tracking-tight focus:outline-none md:text-5xl">{VOICES[voice].title}</h2>
        <p className="mt-4 max-w-lg leading-relaxed text-[#1a1816]/75">{PRIVATE_NOTE}</p>
        <div aria-live="polite" className="mt-9">
          {ask.status === "sent" ? (
            <AskMartinSent />
          ) : (
            <AskMartinForm ask={ask} searchId={searchId} pagePath={pathname} idPrefix="ask" questionLabel={VOICES[voice].field} ready={ready} className="space-y-8" />
          )}
        </div>
        <noscript>
          <p className="mt-6 text-sm text-[#6b1f1f]">
            Sending from this form needs JavaScript. <Link href="/lets-talk" className={`underline ${FOCUS}`}>Let&apos;s Talk</Link> is another way to get in touch.
          </p>
        </noscript>
      </div>
    </dialog>
  );
}
