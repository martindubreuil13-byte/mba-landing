"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NAV_CATEGORIES, activeCategory, type NavCategory } from "./navigation-structure";

export const ICON = { size: 20, strokeWidth: 1.25, "aria-hidden": true } as const;
export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]";

/** Next does not scroll again when the address already carries the anchor, so choosing it a second time would appear to do nothing. */
export function repeatAnchor(href: string) {
  const [path, anchor] = href.split("#");
  if (!anchor || window.location.pathname !== path || window.location.hash !== `#${anchor}`) return;
  requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
}

// Hover waits briefly before opening (a pointer passing by opens nothing) and before closing (a slip off the menu is forgiven).
const HOVER_OPEN_MS = 100;
const HOVER_CLOSE_MS = 200;

// Until the page is interactive (JavaScript off, blocked or still loading), plain CSS opens a submenu on hover and keyboard focus.
const CSS_FALLBACK = "group-hover/item:visible group-hover/item:translate-y-0 group-hover/item:opacity-100 group-focus-within/item:visible group-focus-within/item:translate-y-0 group-focus-within/item:opacity-100";

const itemClass = "group relative flex h-full min-w-[6rem] flex-col items-center justify-center px-5 transition-[color,background-color] duration-200 focus-visible:outline-none";

function Face({ category, submenu, open }: { category: NavCategory; submenu: boolean; open: boolean }) {
  const { Icon, label } = category;
  return (
    <span className="flex flex-col items-center gap-1.5 px-1.5 py-1 outline-offset-0 group-focus-visible:outline-2 group-focus-visible:outline-[#6b1f1f]">
      <Icon {...ICON} />
      <span className="relative">
        {/* The left padding balances the trailing letter-spacing so each label sits optically centred under its icon. */}
        <span className="block whitespace-nowrap pl-[0.14em] text-[11px] font-medium leading-none tracking-[0.14em]">{label}</span>
        {/* The chevron hangs beside the label so the label itself stays centred. */}
        {submenu && (
          <ChevronDown
            size={11}
            strokeWidth={1.5}
            aria-hidden={true}
            className={`absolute left-full top-1/2 ml-0.5 -translate-y-1/2 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        )}
      </span>
    </span>
  );
}

function Underline({ active, open }: { active: boolean; open: boolean }) {
  const tone = active ? "h-0.5 bg-[#6b1f1f]" : open ? "h-px bg-[#1a1816]/40" : "h-px bg-transparent group-hover:bg-[#1a1816]/40";
  return <span aria-hidden="true" className={`absolute bottom-0 left-1/2 w-7 -translate-x-1/2 transition-[color,background-color] duration-200 ${tone}`} />;
}

/** The horizontal categories. One submenu is open at a time: by hover (mouse only), or kept open by click, tap or keyboard. */
export default function DesktopNavigation({ pathname, enhanced }: { pathname: string; enhanced: boolean }) {
  const [open, setOpen] = useState<{ id: string; pinned: boolean } | null>(null);
  const [openPath, setOpenPath] = useState(pathname);
  const listRef = useRef<HTMLUListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const focusFirstLink = useRef(false);
  const current = activeCategory(pathname);

  // A new page never starts with a submenu open.
  if (openPath !== pathname) {
    setOpenPath(pathname);
    setOpen(null);
  }

  const cancelTimer = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), [pathname]);

  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-nav-category="${open.id}"]`);
    if (focusFirstLink.current) {
      focusFirstLink.current = false;
      item?.querySelector<HTMLElement>("[data-nav-panel] a")?.focus();
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      clearTimeout(timer.current);
      if (item?.contains(document.activeElement)) item.querySelector("button")?.focus();
      setOpen(null);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (item?.contains(event.target as Node)) return;
      clearTimeout(timer.current);
      setOpen(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const hoverIn = (id: string, pointerType: string) => {
    if (pointerType !== "mouse") return;
    cancelTimer();
    if (open?.id === id) return;
    // Already browsing the menus: move to the next one at once.
    if (open) setOpen({ id, pinned: false });
    else timer.current = setTimeout(() => setOpen({ id, pinned: false }), HOVER_OPEN_MS);
  };

  const hoverOut = (pointerType: string) => {
    if (pointerType !== "mouse") return;
    cancelTimer();
    if (open && !open.pinned) timer.current = setTimeout(() => setOpen(null), HOVER_CLOSE_MS);
  };

  // A click on a submenu that hover opened keeps it open; a second click closes it.
  const toggle = (id: string) => {
    cancelTimer();
    setOpen(open?.id === id && open.pinned ? null : { id, pinned: true });
  };

  return (
    <ul ref={listRef} className="flex h-full items-stretch xl:gap-4">
      {NAV_CATEGORIES.map((category) => {
        const { id, links } = category;
        const active = current?.id === id;
        const tone = active ? "text-[#6b1f1f]" : "text-[#1a1816]/70 hover:text-[#1a1816]";

        if (links.length === 1) {
          const [{ href }] = links;
          return (
            <li key={id} className="flex">
              <Link href={href} aria-current={href === pathname ? "page" : active ? "true" : undefined} className={`${itemClass} ${tone}`}>
                <Face category={category} submenu={false} open={false} />
                <Underline active={active} open={false} />
              </Link>
            </li>
          );
        }

        const isOpen = open?.id === id;
        const panelId = `navigation-panel-${id}`;
        return (
          <li
            key={id}
            data-nav-category={id}
            className="group/item relative flex"
            onPointerEnter={(event) => hoverIn(id, event.pointerType)}
            onPointerLeave={(event) => hoverOut(event.pointerType)}
            // Keyboard focus inside the submenu keeps it open; focus moving elsewhere closes it.
            onFocus={(event) => {
              if (isOpen && !open.pinned && event.target.closest("[data-nav-panel]")) setOpen({ id, pinned: true });
            }}
            onBlur={(event) => {
              const next = event.relatedTarget as Node | null;
              if (isOpen && next && !event.currentTarget.contains(next)) setOpen(null);
            }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-current={active ? "true" : undefined}
              onClick={() => toggle(id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown") return;
                event.preventDefault();
                cancelTimer();
                focusFirstLink.current = true;
                setOpen({ id, pinned: true });
              }}
              className={`cursor-pointer ${itemClass} ${isOpen && !active ? "text-[#1a1816]" : tone}`}
            >
              <Face category={category} submenu open={isOpen} />
              <Underline active={active} open={isOpen} />
            </button>
            {/* Always in the page as ordinary links, for search engines and for visitors without JavaScript. Flush under the bar: no gap to cross. */}
            <div
              id={panelId}
              data-nav-panel
              className={`absolute left-1/2 top-full w-[17rem] -translate-x-1/2 border border-[#1a1816]/10 bg-[#f5f1ed] py-2 duration-150 motion-reduce:transition-none ${
                // Visibility is only transitioned on the way out, so an opening submenu is focusable at once.
                isOpen ? "visible translate-y-0 opacity-100 transition-[opacity,translate]" : `invisible -translate-y-1 opacity-0 transition-[opacity,translate,visibility] ${enhanced ? "" : CSS_FALLBACK}`
              }`}
            >
              <ul>
                {links.map(({ href, label }) => {
                  const here = href === pathname;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={here ? "page" : undefined}
                        onClick={(event) => {
                          cancelTimer();
                          repeatAnchor(href);
                          // A link within the current page does not remount: hand focus back to the category.
                          if (href.split("#")[0] === pathname) event.currentTarget.closest("[data-nav-category]")?.querySelector("button")?.focus({ preventScroll: true });
                          setOpen(null);
                        }}
                        className={`block border-l-2 px-5 py-2.5 text-[13px] tracking-[0.02em] transition-[color,background-color] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f] ${
                          here ? "border-[#6b1f1f] text-[#6b1f1f]" : "border-transparent text-[#1a1816]/80 hover:border-[#1a1816]/30 hover:text-[#1a1816]"
                        }`}
                      >
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
