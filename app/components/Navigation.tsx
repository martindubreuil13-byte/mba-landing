"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import DesktopNavigation, { ICON, focusRing, repeatAnchor } from "./DesktopNavigation";
import { NAV_CATEGORIES, NAV_CTA, activeCategory, sectionLabel } from "./navigation-structure";

const MENU_ID = "mobile-navigation-menu";
// The horizontal navigation replaces the menu from this width. Must match the `lg:` classes below.
const DESKTOP_QUERY = "(min-width: 1024px)";
// The analytics consent banner (ConsentManager) sits above the open menu: the menu makes room for it and keyboard focus can reach it.
const CONSENT_SELECTOR = '[aria-labelledby="analytics-choice-title"]';

const logoClass = `shrink-0 py-2 text-sm font-semibold tracking-[0.32em] text-[#1a1816] transition-[color,background-color] hover:text-[#6b1f1f] ${focusRing}`;
const ctaClass = `inline-flex h-10 shrink-0 items-center whitespace-nowrap bg-[#6b1f1f] text-[11px] font-semibold tracking-[0.16em] text-[#f5f1ed] transition-[color,background-color] duration-200 hover:bg-[#1a1816] ${focusRing}`;
const barClass = "fixed top-0 left-0 right-0 z-50 h-16 items-center border-b border-[#1a1816]/10 bg-[#f5f1ed]";
const menuButtonClass = "flex h-12 w-12 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 text-[#1a1816]";
const menuButtonLabelClass = "text-[10px] font-medium leading-none tracking-[0.1em] sm:text-[11px]";
const menuPanelClass = "fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain bg-[#f5f1ed]";
const rowClass = "relative flex min-h-14 w-full items-center gap-5 text-sm font-medium tracking-[0.18em] transition-[color,background-color] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f]";
const childClass = "flex min-h-12 items-center text-[15px] transition-[color,background-color] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f]";
const tone = (highlighted: boolean) => (highlighted ? "text-[#6b1f1f]" : "text-[#1a1816]/80 hover:text-[#1a1816]");

const neverChanges = () => () => {};

function Marker() {
  return <span aria-hidden="true" className="absolute -left-6 top-1/2 h-7 w-0.5 -translate-y-1/2 bg-[#6b1f1f] md:-left-12" />;
}

export default function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menuPath, setMenuPath] = useState(pathname);
  const mobileNavRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const current = activeCategory(pathname);
  const section = sectionLabel(pathname);
  // False in the server-rendered page and until React has taken over: the navigation then works through plain HTML and CSS.
  const enhanced = useSyncExternalStore(neverChanges, () => true, () => false);
  const ctaCurrent = pathname === NAV_CTA.href ? "page" : undefined;

  // A new page never starts with the menu open (covers browser back and forward).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileMenuOpen(false);
  }

  // Close the menu after a link is followed. A link within the current page does not remount, so focus is handed back to the menu button.
  const followLink = (href: string) => {
    if (!mobileMenuOpen) return;
    repeatAnchor(href);
    setMobileMenuOpen(false);
    if (href.split("#")[0] === pathname) menuButtonRef.current?.focus({ preventScroll: true });
  };

  const toggleMenu = () => {
    // The menu opens with the current page's category already expanded.
    if (!mobileMenuOpen) setExpanded(current?.id ?? null);
    setMobileMenuOpen(!mobileMenuOpen);
    if (mobileMenuOpen) menuButtonRef.current?.focus();
  };

  // While the menu is open: lock page scrolling, move focus into the menu, keep Tab inside the navigation, close on Escape.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const root = document.documentElement;
    const previous = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    // Keep the width of a classic scrollbar reserved so the bar does not shift sideways.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a[href], button")?.focus({ preventScroll: true });

    const makeRoomForConsent = () => {
      const menu = menuRef.current;
      if (!menu) return;
      const height = document.querySelector(CONSENT_SELECTOR)?.getBoundingClientRect().height ?? 0;
      menu.style.paddingBottom = menu.style.scrollPaddingBottom = `${height}px`;
    };
    makeRoomForConsent();
    const observer = new MutationObserver(makeRoomForConsent);
    observer.observe(document.body, { childList: true, subtree: true });

    const onResize = () => {
      if (window.matchMedia(DESKTOP_QUERY).matches) setMobileMenuOpen(false);
      else makeRoomForConsent();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [mobileNavRef.current, document.querySelector(CONSENT_SELECTOR)]
        .flatMap((scope) => (scope ? Array.from(scope.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")) : []))
        // Links in collapsed categories are not on screen.
        .filter((item) => item.getClientRects().length > 0);
      if (items.length === 0) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? (index <= 0 ? items.length - 1 : index - 1) : (index + 1) % items.length;
      event.preventDefault();
      items[next].focus();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* DESKTOP NAVIGATION */}
      <nav aria-label="Primary navigation" className={`hidden lg:grid grid-cols-[1fr_auto_1fr] px-16 ${barClass}`}>
        <Link href="/" aria-label="MBA home" aria-current={pathname === "/" ? "page" : undefined} className={`justify-self-start ${logoClass}`}>MBA</Link>
        <DesktopNavigation pathname={pathname} enhanced={enhanced} />
        <div className="relative flex h-full items-center justify-self-end">
          <Link href={NAV_CTA.href} aria-current={ctaCurrent} className={`px-5 ${ctaClass}`}>{NAV_CTA.label}</Link>
          {ctaCurrent && <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 bg-[#6b1f1f]" />}
        </div>
      </nav>

      {/* MOBILE AND TABLET NAVIGATION */}
      <nav ref={mobileNavRef} aria-label="Mobile navigation" className={`flex lg:hidden px-6 md:px-12 ${barClass}`}>
        <Link href="/" aria-label="MBA home" aria-current={pathname === "/" ? "page" : undefined} onClick={() => followLink("/")} className={logoClass}>MBA</Link>
        <div className="mx-2.5 min-w-0 flex-1 sm:mx-3">
          {section && (
            <span data-section-name className="hidden min-[375px]:block truncate border-l border-[#1a1816]/20 pl-3 text-[10px] font-medium tracking-[0.1em] text-[#1a1816]/70 sm:text-[11px]">
              {section}
            </span>
          )}
        </div>
        <Link href={NAV_CTA.href} aria-current={ctaCurrent} onClick={() => followLink(NAV_CTA.href)} className={`px-2.5 sm:px-5 ${ctaClass}`}>
          {NAV_CTA.label}
        </Link>
        {enhanced ? (
          <button
            ref={menuButtonRef}
            data-nav-menu-button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? MENU_ID : undefined}
            onClick={toggleMenu}
            className={`-mr-2 ml-2 transition-[color,background-color] hover:text-[#6b1f1f] ${menuButtonClass} ${focusRing}`}
          >
            {mobileMenuOpen ? <X {...ICON} /> : <Menu {...ICON} />}
            <span className={menuButtonLabelClass}>{mobileMenuOpen ? "CLOSE" : "MENU"}</span>
          </button>
        ) : (
          /* Until the page is interactive (JavaScript off, blocked or still loading): every destination, in a native disclosure. */
          <details className="group -mr-2 ml-2">
            <summary className={`list-none [&::-webkit-details-marker]:hidden ${menuButtonClass} ${focusRing}`}>
              <Menu {...ICON} className="group-open:hidden" />
              <X {...ICON} className="hidden group-open:block" />
              <span className={`group-open:hidden ${menuButtonLabelClass}`}>MENU</span>
              <span className={`hidden group-open:block ${menuButtonLabelClass}`}>CLOSE</span>
            </summary>
            <div className={`px-6 py-4 md:px-12 ${menuPanelClass}`}>
              {NAV_CATEGORIES.map((category) => {
                const [{ href }] = category.links;
                const active = current?.id === category.id;
                return (
                  <div key={category.id} className="border-b border-[#1a1816]/10 py-3 last:border-b-0">
                    {category.direct ? (
                      <Link href={href} prefetch={false} aria-current={href === pathname ? "page" : active ? "true" : undefined} className={`flex min-h-12 items-center text-[11px] font-semibold tracking-[0.18em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f] ${tone(active)}`}>{category.label}</Link>
                    ) : (
                      <>
                        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#1a1816]/70">{category.label}</p>
                        <ul>
                          {category.links.map((link) => (
                            <li key={link.href}>
                              <Link href={link.href} prefetch={false} aria-current={link.href === pathname ? "page" : undefined} className={`${childClass} ${tone(link.href === pathname)}`}>{link.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        )}

        {/* MOBILE MENU: opens beneath the bar, so the same button closes it. Categories expand in place, one at a time. */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              ref={menuRef}
              id={MENU_ID}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={menuPanelClass}
            >
              <ul className="px-6 py-3 md:px-12">
                {NAV_CATEGORIES.map(({ id, label, Icon, links }) => {
                  const active = current?.id === id;
                  if (links.length === 1) {
                    const [{ href }] = links;
                    return (
                      <li key={id} className="border-b border-[#1a1816]/10">
                        <Link href={href} aria-current={href === pathname ? "page" : active ? "true" : undefined} onClick={() => followLink(href)} className={`${rowClass} ${tone(active)}`}>
                          <Icon {...ICON} />
                          <span>{label}</span>
                          {active && <Marker />}
                        </Link>
                      </li>
                    );
                  }
                  const isExpanded = expanded === id;
                  const listId = `mobile-navigation-${id}`;
                  return (
                    <li key={id} className="border-b border-[#1a1816]/10">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={listId}
                        aria-current={active ? "true" : undefined}
                        onClick={() => setExpanded(isExpanded ? null : id)}
                        className={`cursor-pointer text-left ${rowClass} ${tone(active)}`}
                      >
                        <Icon {...ICON} />
                        <span>{label}</span>
                        <ChevronDown {...ICON} className={`ml-auto transition-transform duration-200 motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`} />
                        {active && <Marker />}
                      </button>
                      {/* Indented to the category label: the icon's width plus the gap. */}
                      <ul id={listId} hidden={!isExpanded} className="pb-3 pl-10">
                        {links.map(({ href, label: linkLabel }) => (
                          <li key={href}>
                            <Link href={href} aria-current={href === pathname ? "page" : undefined} onClick={() => followLink(href)} className={`${childClass} ${tone(href === pathname)}`}>
                              {linkLabel}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
                <li>
                  <Link href={NAV_CTA.href} aria-current={ctaCurrent} onClick={() => followLink(NAV_CTA.href)} className={`text-[#6b1f1f] ${rowClass}`}>
                    <span aria-hidden="true" className="w-5" />
                    <span>{NAV_CTA.label}</span>
                    <ArrowRight {...ICON} className="ml-auto" />
                    {ctaCurrent && <Marker />}
                  </Link>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
