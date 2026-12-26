"use client";

import { useEffect, useRef } from "react";

/**
 * On small screens the Website Intelligence tabs sit in one scrollable row. This scrolls that row (only that row, never
 * the page) so the current tab is in view. Renders nothing; without JavaScript the row is simply scrolled to its start.
 */
export default function ScrollActiveTab() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const nav = marker.current?.closest("nav");
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollLeft = Math.max(0, active.offsetLeft + active.offsetWidth - nav.clientWidth + 16);
  }, []);
  return <span ref={marker} hidden />;
}
