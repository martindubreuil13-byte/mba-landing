/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ACTION_CLASS, AskMartinForm, AskMartinSent, useAskMartin } from "@/app/components/pick-my-brain/AskMartin";

type Result = { href: string; type: string; title: string; description: string };

type State =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "results"; results: Result[] }
  | { status: "nomatch" }
  | { status: "error"; message: string };

const INITIAL_RESULTS = 3;
const FIELD_LABEL = "Ask a question or type a topic";

/** Lets another search field on the same page hand its question to the hub presentation, so there is one search and one set of results. */
export const PMB_SEARCH_EVENT = "pick-my-brain:search";

// Private or utility pages where a site-wide discovery prompt doesn't belong.
const EXCLUDED_PREFIXES = ["/admin", "/contact", "/transition", "/book/", "/scheduling-preview", "/resources/business-idea-reality-check/result"];

function ctaFor(type: string) {
  return type === "Free Resource" ? "View →" : "Read →";
}

/** "site" is the block above the footer on every page; "hub" is its presentation inside the Knowledge Hub. Same behaviour. */
export default function PickMyBrain({ variant = "site" }: { variant?: "site" | "hub" }) {
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [lastQuery, setLastQuery] = React.useState("");
  const [searchId, setSearchId] = React.useState<string | null>(null);
  const [state, setState] = React.useState<State>({ status: "idle" });
  const [showAll, setShowAll] = React.useState(false);

  const ask = useAskMartin();

  const inputRef = React.useRef<HTMLInputElement>(null);
  const sectionRef = React.useRef<HTMLElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  // A new page is a new context: start clean rather than carrying over the
  // previous page's search.
  React.useEffect(() => {
    setQuery("");
    setLastQuery("");
    setSearchId(null);
    setState({ status: "idle" });
    ask.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of page resets the search
  }, [pathname]);

  const search = async (text: string) => {
    const trimmed = text.replace(/\s+/g, " ").trim();
    if (trimmed.length < 2) {
      inputRef.current?.focus();
      return;
    }
    // Same question again, answer already on screen: nothing new to fetch.
    if (trimmed.toLowerCase() === lastQuery.toLowerCase() && (state.status === "results" || state.status === "nomatch")) {
      return;
    }

    // On phones, drop the keyboard so the results are actually visible.
    inputRef.current?.blur();
    setState({ status: "searching" });
    setShowAll(false);
    ask.reset();

    try {
      const res = await fetch("/api/pick-my-brain/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, pagePath: pathname }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({ status: "error", message: data.error || "Something went wrong. Try again." });
        return;
      }
      setLastQuery(trimmed);
      setSearchId(data.searchId ?? null);
      ask.setQuestion(trimmed);
      setState(data.matched ? { status: "results", results: data.results } : { status: "nomatch" });
    } catch {
      setState({ status: "error", message: "Something went wrong. Try again." });
    }
  };

  const trackClick = (href: string) => {
    if (!searchId) return;
    const payload = JSON.stringify({ searchId, href });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/pick-my-brain/click", payload);
    else fetch("/api/pick-my-brain/click", { method: "POST", body: payload, keepalive: true }).catch(() => {});
  };

  const openAsk = () => ask.open(lastQuery || query);

  const runSearch = (e: React.FormEvent) => {
    e.preventDefault();
    search(query);
  };

  const latestSearch = React.useRef(search);
  React.useEffect(() => {
    latestSearch.current = search;
  });

  React.useEffect(() => {
    if (variant !== "hub") return;
    const onRequest = (event: Event) => {
      const text = (event as CustomEvent<string>).detail;
      setQuery(text);
      headingRef.current?.focus({ preventScroll: true });
      sectionRef.current?.scrollIntoView();
      latestSearch.current(text);
    };
    window.addEventListener(PMB_SEARCH_EVENT, onRequest);
    return () => window.removeEventListener(PMB_SEARCH_EVENT, onRequest);
  }, [variant]);

  if (EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const results = state.status === "results" ? state.results : [];
  const visible = showAll ? results : results.slice(0, INITIAL_RESULTS);
  const hidden = results.length - visible.length;

  const intro =
    "I've written about a lot of what goes into starting and building a business. The answer may already be here. If it isn't, challenge accepted.";

  const experience = (
    <>
      <form role="search" onSubmit={runSearch} className={variant === "hub" ? "" : "mt-12 md:mt-14"}>
        <label htmlFor="pick-my-brain-query" className={variant === "hub" ? "mb-3 block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6b1f1f]" : "sr-only"}>
          {FIELD_LABEL}
        </label>
        <div className={`flex items-end gap-4 border-b-2 focus-within:border-[#6b1f1f] transition ${variant === "hub" ? "border-[#1a1816]" : "border-[#1a1816]/20"}`}>
          <input
            ref={inputRef}
            id="pick-my-brain-query"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={200}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={variant === "hub" ? "" : `${FIELD_LABEL}…`}
            className="flex-1 min-w-0 bg-transparent text-xl md:text-2xl font-light leading-relaxed text-[#1a1816] placeholder-[#1a1816]/30 focus:outline-none py-3 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="submit"
            aria-label="Search"
            disabled={state.status === "searching"}
            className="shrink-0 pb-3 text-2xl md:text-3xl font-light text-[#6b1f1f] transition-transform hover:translate-x-0.5 disabled:opacity-40"
          >
            →
          </button>
        </div>
      </form>

      {variant === "hub" && state.status === "idle" && (
        <p className="mt-5 max-w-md leading-relaxed text-[#1a1816]/70">It searches what is already published on this site: answers, essays, cases, services and free resources.</p>
      )}

      <div aria-live="polite" className="mt-12">
        <AnimatePresence mode="wait">
          {state.status === "searching" && (
            <motion.p
              key="searching"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm tracking-widest uppercase text-[#1a1816]/40"
            >
              Looking…
            </motion.p>
          )}

          {state.status === "error" && (
            <motion.p key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-[#6b1f1f]">
              {state.message}
            </motion.p>
          )}

          {state.status === "results" && (
            <motion.div
              key={`results-${lastQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ul className="border-t border-[#1a1816]/10">
                {visible.map((result) => (
                  <li key={result.href} className="border-b border-[#1a1816]/10">
                    <Link href={result.href} onClick={() => trackClick(result.href)} className="group block py-7 md:py-8">
                      <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold">{result.type}</p>
                      <h3 className="mt-3 text-xl md:text-2xl font-light leading-snug text-[#1a1816] group-hover:text-[#6b1f1f] transition-colors">
                        {result.title}
                      </h3>
                      <p className="mt-2 text-sm md:text-base text-[#1a1816]/65 leading-relaxed">{result.description}</p>
                      <span className="inline-block mt-4 text-xs font-semibold tracking-widest uppercase text-[#6b1f1f] border-b border-[#6b1f1f] pb-0.5">
                        {ctaFor(result.type)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-4">
                {hidden > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAll(true)}
                    className="text-xs font-semibold tracking-widest uppercase text-[#1a1816]/60 border-b border-[#1a1816]/30 pb-0.5 hover:text-[#1a1816] hover:border-[#1a1816]/60 transition"
                  >
                    {hidden} more
                  </button>
                )}
                {ask.status === "closed" && (
                  <p className="text-sm text-[#1a1816]/55">
                    Not quite it?{" "}
                    <button
                      type="button"
                      onClick={openAsk}
                      className="text-[#6b1f1f] border-b border-[#6b1f1f] hover:text-[#6b1f1f]/80 transition-colors"
                    >
                      Ask Martin
                    </button>
                    .
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {state.status === "nomatch" && (
            <motion.div
              key={`nomatch-${lastQuery}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="border-t border-[#1a1816]/10 pt-10"
            >
              <p className="text-3xl md:text-4xl font-light leading-tight tracking-tight">YOU GOT ME.</p>
              <p className="mt-5 text-lg leading-relaxed text-[#1a1816]/70">
                I haven't written about that yet. Challenge accepted.
              </p>
              {ask.status === "closed" && (
                <button type="button" onClick={openAsk} className={`mt-8 ${ACTION_CLASS}`}>
                  Ask Martin →
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(ask.status === "open" || ask.status === "sending") && (
            <AskMartinForm
              key="ask"
              ask={ask}
              searchId={searchId}
              pagePath={pathname}
              intro="Send it my way. It may become one of the next questions I answer."
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-12 space-y-8"
            />
          )}

          {ask.status === "sent" && (
            <AskMartinSent key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-12" />
          )}
        </AnimatePresence>
      </div>
    </>
  );

  if (variant === "hub") {
    return (
      <section ref={sectionRef} id="pick-my-brain" aria-labelledby="pick-my-brain-heading" className="scroll-mt-16 grid w-full grid-cols-1 bg-[#f5f1ed] text-[#1a1816] lg:grid-cols-12">
        <div className="relative overflow-hidden bg-[#6b1f1f] px-6 py-16 text-[#f5f1ed] md:px-12 md:py-24 lg:col-span-5 lg:px-16 lg:py-28">
          {/* Drafting construction: two arcs struck from one corner, with their axes. */}
          <svg aria-hidden="true" viewBox="0 0 400 400" fill="none" stroke="currentColor" className="pointer-events-none absolute -bottom-px -right-px h-64 w-64 opacity-25 md:h-96 md:w-96">
            <path d="M400 20A380 380 0 0 0 20 400M400 140A260 260 0 0 0 140 400M400 0V400M0 400H400M400 400L131 131" vectorEffect="non-scaling-stroke" />
            <path d="M120 131h22M131 120v22" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f5f1ed]/75">03 — Search the writing</p>
            <h2 ref={headingRef} tabIndex={-1} id="pick-my-brain-heading" className="mt-8 text-5xl font-medium leading-[0.95] tracking-tight focus:outline-none md:text-7xl">
              PICK MY
              <br />
              BRAIN.
            </h2>
            <p className="mt-8 max-w-md font-serif text-xl leading-relaxed text-[#f5f1ed]/90 md:text-2xl">{intro}</p>
          </div>
        </div>
        <div className="flex flex-col justify-center bg-[#ffffff] px-6 py-16 md:px-12 md:py-24 lg:col-span-7 lg:px-16 lg:py-28">
          <div className="w-full max-w-2xl">{experience}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="pick-my-brain"
      aria-labelledby="pick-my-brain-heading"
      className="scroll-mt-16 w-full bg-[#f5f1ed] text-[#1a1816] border-t border-[#1a1816]/8 px-6 md:px-12 lg:px-16 pt-20 pb-20 md:pt-24 md:pb-28"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl">
          <h2 ref={headingRef} id="pick-my-brain-heading" className="text-4xl md:text-5xl font-light leading-tight tracking-tight">
            PICK MY BRAIN.
          </h2>
          <p className="mt-6 text-lg md:text-xl leading-relaxed text-[#1a1816]/70">{intro}</p>

          {experience}
        </div>
      </div>
    </section>
  );
}
