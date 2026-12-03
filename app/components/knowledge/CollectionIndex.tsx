"use client";

import Link from "next/link";
import { useState } from "react";
import { FOCUS, KICKER } from "./surface";
import { useReady } from "./useReady";

const FIRST = 5;

export type CollectionItem = { href: string; number: string; title: string; meta: string; lead?: boolean };

/**
 * Every published piece of one kind, newest first. On a wide screen it is a column that scrolls beside the leading piece; on a small
 * screen it shows the first few and opens in place, so nothing scrolls inside anything else.
 */
export default function CollectionIndex({ id, label, noun, items, tone = "light" }: { id: string; label: string; noun: string; items: CollectionItem[]; tone?: "light" | "dark" }) {
  const ready = useReady();
  const [open, setOpen] = useState(false);
  const dark = tone === "dark";
  const accent = dark ? "text-[#f5f1ed]/65" : "text-[#6b1f1f]";
  const rule = dark ? "border-[#f5f1ed]/20" : "border-[#1a1816]/12";
  const focus = dark ? "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f5f1ed]" : "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f]";

  return (
    <div className="flex min-h-0 flex-col">
      <p className={`flex justify-between gap-6 border-b pb-3 ${dark ? "border-[#f5f1ed]/60 text-[#f5f1ed]/70" : "border-[#1a1816] text-[#1a1816]/65"} ${KICKER}`}>
        <span>{label}</span>
        <span>Newest first</span>
      </p>
      <div className="relative">
        <div
          role="region"
          aria-label={`${label}, newest first`}
          tabIndex={ready ? 0 : undefined}
          className={`lg:h-[40rem] lg:overflow-y-auto lg:pr-3 lg:[scrollbar-width:thin] ${dark ? "lg:[scrollbar-color:rgba(245,241,237,0.35)_transparent]" : "lg:[scrollbar-color:rgba(26,24,22,0.3)_transparent]"} ${dark ? "focus-visible:outline-2 focus-visible:outline-[#f5f1ed]" : FOCUS}`}
        >
          <ol id={id} className="lg:pb-14">
            {items.map((item, index) => (
              <li key={item.href} data-more={index >= FIRST || undefined} className={`border-b ${rule} ${index >= FIRST && !open ? "max-lg:hidden" : ""}`}>
                <Link href={item.href} prefetch={false} className={`group grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-5 ${focus}`}>
                  <span aria-hidden="true" className={`text-xs tabular-nums ${accent}`}>{item.number}</span>
                  <span>
                    <span className={`block font-serif text-xl leading-snug underline-offset-4 ${dark ? "group-hover:underline group-hover:decoration-1" : "transition-[color] group-hover:text-[#6b1f1f]"}`}>{item.title}</span>
                    <span className={`mt-2 block text-xs ${dark ? "text-[#f5f1ed]/65" : "text-[#1a1816]/60"}`}>
                      {item.lead && <span className={dark ? "font-semibold text-[#f5f1ed]" : "font-semibold text-[#6b1f1f]"}>Leading here · </span>}
                      {item.meta}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        {/* The column carries on below the fold of the box. */}
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 hidden h-14 bg-gradient-to-t to-transparent lg:block ${dark ? "from-[#1a1816]" : "from-[#ffffff]"}`} />
      </div>
      {items.length > FIRST && (
        <button type="button" data-expander disabled={!ready} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`mt-6 cursor-pointer self-start border-b-2 pb-1 lg:hidden ${dark ? "border-[#f5f1ed] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5f1ed]" : `border-[#6b1f1f] text-[#6b1f1f] ${FOCUS}`} ${KICKER}`}>
          {open ? "Show fewer" : `Show all ${items.length} ${noun}`}
        </button>
      )}
      {/* Without JavaScript nothing can open the list, so it arrives open. */}
      <noscript>
        <style>{`[data-more]{display:list-item!important}[data-expander]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}
