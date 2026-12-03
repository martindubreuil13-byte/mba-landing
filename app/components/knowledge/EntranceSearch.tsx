"use client";

import { useRef, useState } from "react";
import { PMB_SEARCH_EVENT } from "@/app/components/PickMyBrain";
import { useReady } from "./useReady";
import { FOCUS, KICKER } from "./surface";

/** The search field at the entrance. It has no search of its own: it hands the question to Pick My Brain further down the page. */
export default function EntranceSearch() {
  const ready = useReady();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      role="search"
      aria-label="Search the Knowledge Hub"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim().length < 2) {
          inputRef.current?.focus();
          return;
        }
        inputRef.current?.blur();
        window.dispatchEvent(new CustomEvent(PMB_SEARCH_EVENT, { detail: value }));
      }}
    >
      <label htmlFor="knowledge-search" className="block font-serif text-2xl italic leading-snug md:text-[2rem] lg:text-[1.7rem] xl:text-[2rem]">
        What are you trying to figure out?
      </label>
      <div className="mt-5 flex items-stretch border-b-2 border-[#1a1816] bg-[#ffffff] transition-[border-color] focus-within:border-[#6b1f1f]">
        <input
          ref={inputRef}
          id="knowledge-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="A question or a topic"
          maxLength={200}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-16 min-w-0 flex-1 bg-transparent px-4 text-lg placeholder-[#1a1816]/50 focus:outline-none md:h-[4.5rem] md:px-6 md:text-2xl [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          disabled={!ready}
          className={`shrink-0 cursor-pointer bg-[#6b1f1f] px-5 text-[#f5f1ed] transition-[background-color] hover:bg-[#1a1816] disabled:cursor-default disabled:opacity-60 md:px-8 ${KICKER} ${FOCUS}`}
        >
          Search <span aria-hidden="true">→</span>
        </button>
      </div>
      <noscript>
        <p className="mt-3 text-sm text-[#6b1f1f]">Search needs JavaScript. The questions and essays below do not.</p>
      </noscript>
    </form>
  );
}
