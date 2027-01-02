/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ACTION_CLASS, AskMartinForm, AskMartinSent, PRIVATE_NOTE, requestAsk, useAskMartin } from "@/app/components/pick-my-brain/AskMartin";
import { Search } from "lucide-react";
import hubStyles from "./knowledge/hub.module.css";
import { useReady } from "@/app/components/knowledge/useReady";

type Result = { href: string; type: string; title: string; description: string };

type State =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "results"; results: Result[] }
  | { status: "nomatch" }
  | { status: "error"; message: string };

const INITIAL_RESULTS = 3;
const FIELD_LABEL = "Ask a question or type a topic";
const HUB_PROMPT = "What’s on your mind?";

// Private or utility pages where a site-wide discovery prompt doesn't belong.
const EXCLUDED_PREFIXES = ["/admin", "/contact", "/transition", "/book/", "/scheduling-preview", "/resources/business-idea-reality-check/result"];

function ctaFor(type: string) {
  return type === "Free Resource" ? "View →" : "Read →";
}

/** "site" is the block above the footer on every page; "hub" is the search line of the Knowledge Hub. Same search and same submission. */
export default function PickMyBrain({ variant = "site" }: { variant?: "site" | "hub" }) {
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [lastQuery, setLastQuery] = React.useState("");
  const [searchId, setSearchId] = React.useState<string | null>(null);
  const [state, setState] = React.useState<State>({ status: "idle" });
  const [showAll, setShowAll] = React.useState(false);

  const ask = useAskMartin();
  const ready = useReady();
  const hub = variant === "hub";
  const reduce = useReducedMotion();
  const resultMotion = hub && reduce ? { duration: 0 } : { duration: 0.4 };

  const inputRef = React.useRef<HTMLInputElement>(null);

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

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.replace(/\s+/g, " ").trim();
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

  // In the Knowledge Hub the question is taken in the page's private dialog; elsewhere the form opens here, below the results.
  const openAsk = () => (hub ? requestAsk({ question: lastQuery || query, searchId }) : ask.open(lastQuery || query));

  if (EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const results = state.status === "results" ? state.results : [];
  const visible = showAll ? results : results.slice(0, INITIAL_RESULTS);
  const hidden = results.length - visible.length;

  const intro =
    "I've written about a lot of what goes into starting and building a business. The answer may already be here. If it isn't, challenge accepted.";

  const input = (
    <input
      ref={inputRef}
      id="pick-my-brain-query"
      type="search"
      enterKeyHint="search"
      autoComplete="off"
      maxLength={200}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder={hub ? HUB_PROMPT : `${FIELD_LABEL}…`}
      className={`flex-1 min-w-0 w-full bg-transparent leading-relaxed text-[#1a1816] focus:outline-none [&::-webkit-search-cancel-button]:hidden ${
        hub ? hubStyles.query : "py-3 text-xl md:text-2xl font-light placeholder-[#1a1816]/30"
      }`}
    />
  );

  const form = hub ? (
    <form role="search" onSubmit={runSearch}>
      <label htmlFor="pick-my-brain-query" className="sr-only">
        {HUB_PROMPT}
      </label>
      <div className={hubStyles.searchLine}>
        {input}
        <button type="submit" aria-label="Search" disabled={!ready || state.status === "searching"} className={hubStyles.searchButton}>
          <Search size={19} aria-hidden="true" strokeWidth={1.6}/> Search
        </button>
      </div>
      <noscript>
        <p className={hubStyles.noScript}>Search needs JavaScript. Questions &amp; Answers and Thinking can be read without it.</p>
      </noscript>
    </form>
  ) : (
    <form role="search" onSubmit={runSearch} className="mt-12 md:mt-14">
      <label htmlFor="pick-my-brain-query" className="sr-only">
        {FIELD_LABEL}
      </label>
      <div className="flex items-end gap-4 border-b-2 border-[#1a1816]/20 focus-within:border-[#6b1f1f] transition">
        {input}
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
  );

  // Whatever the search brings back arrives beneath the field.
  const outcome = (
      <div aria-live="polite" className={hub ? (state.status === "idle" ? "" : hubStyles.results) : "mt-12"}>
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
              initial={{ opacity: hub && reduce ? 1 : 0, y: hub && reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={resultMotion}
            >
              <ul className={hub ? "" : "border-t border-[#1a1816]/10"}>
                {visible.map((result) => (
                  <li key={result.href} className="border-b border-[#1a1816]/10">
                    <Link href={result.href} onClick={() => trackClick(result.href)} className={`group block ${hub ? "py-6 [li:first-child>&]:pt-0" : "py-7 md:py-8"}`}>
                      <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold">{result.type}</p>
                      <h3 className={`mt-3 text-xl md:text-2xl leading-snug text-[#1a1816] group-hover:text-[#6b1f1f] transition-colors ${hub ? "font-serif" : "font-light"}`}>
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
                      {hub ? "Ask me directly" : "Ask Martin"}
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
              initial={{ opacity: hub && reduce ? 1 : 0, y: hub && reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={resultMotion}
              className={hub ? "" : "border-t border-[#1a1816]/10 pt-10"}
            >
              {hub ? (
                <p className="font-serif text-2xl leading-snug md:text-3xl">I haven't answered that properly yet. Why not ask me directly?</p>
              ) : (
                <>
                  <p className="text-3xl md:text-4xl font-light leading-tight tracking-tight">YOU GOT ME.</p>
                  <p className="mt-5 text-lg leading-relaxed text-[#1a1816]/70">
                    I haven't written about that yet. Challenge accepted.
                  </p>
                </>
              )}
              {ask.status === "closed" && (
                <button type="button" onClick={openAsk} className={`mt-8 ${ACTION_CLASS}`}>
                  {hub ? "Ask me directly →" : "Ask Martin →"}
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
              intro={PRIVATE_NOTE}
              initial={{ opacity: hub && reduce ? 1 : 0, y: hub && reduce ? 0 : 8 }}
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
  );

  if (hub) {
    return (
      <section id="pick-my-brain" aria-labelledby="pick-my-brain-heading" className={`scroll-mt-20 ${hubStyles.search}`}>
        <h2 id="pick-my-brain-heading" className="sr-only">Search the Knowledge Hub</h2>
        {form}
        {outcome}
      </section>
    );
  }

  return (
    <section
      id="pick-my-brain"
      aria-labelledby="pick-my-brain-heading"
      className="scroll-mt-16 w-full bg-[#f5f1ed] text-[#1a1816] border-t border-[#1a1816]/8 px-6 md:px-12 lg:px-16 pt-20 pb-20 md:pt-24 md:pb-28"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl">
          <h2 id="pick-my-brain-heading" className="text-4xl md:text-5xl font-light leading-tight tracking-tight">
            PICK MY BRAIN.
          </h2>
          <p className="mt-6 text-lg md:text-xl leading-relaxed text-[#1a1816]/70">{intro}</p>

          {form}
          {outcome}
        </div>
      </div>
    </section>
  );
}
