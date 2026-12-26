"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Collapsible per-source panels. A native <details>, so it is keyboard operable (Enter or Space on the summary) and
 * its content is always in the page, collapsed or not. The only script opens the panel a link or URL points at:
 * without it, every anchor still scrolls to the panel and the summary opens it with one click.
 */
export function openPanel(id: string) {
  const el = document.getElementById(id);
  if (el instanceof HTMLDetailsElement) el.open = true;
}

export function ExplorePanel({ id, summary, children }: { id: string; summary: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === `#${id}` && ref.current) ref.current.open = true;
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [id]);
  return (
    <details id={id} ref={ref} className="group scroll-mt-6 border-t border-[#b19d90]">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f] [&::-webkit-details-marker]:hidden">
        {summary}
      </summary>
      <div className="pb-10">{children}</div>
    </details>
  );
}

/** An in-page link that also opens the panel it points at. */
export function ExploreLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a href={`#${id}`} onClick={() => openPanel(id)} className={className}>
      {children}
    </a>
  );
}
