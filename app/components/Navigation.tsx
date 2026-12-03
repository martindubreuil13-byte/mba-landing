"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, DraftingCompass, Fingerprint, FolderOpen, House, LibraryBig, Menu, PenLine, X } from "lucide-react";

const CTA_PATH = "/lets-talk";
const MENU_ID = "mobile-navigation-menu";
// The horizontal navigation replaces the menu from this width. Must match the `lg:` classes below.
const DESKTOP_QUERY = "(min-width: 1024px)";
// The analytics consent banner (ConsentManager) sits above the open menu: the menu makes room for it and keyboard focus can reach it.
const CONSENT_SELECTOR = '[aria-labelledby="analytics-choice-title"]';

const ICON = { size: 20, strokeWidth: 1.25, "aria-hidden": true } as const;
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]";
const logoClass = `shrink-0 py-2 text-sm font-semibold tracking-[0.32em] text-[#1a1816] transition-[color,background-color] hover:text-[#6b1f1f] ${focusRing}`;
const ctaClass = `inline-flex h-10 shrink-0 items-center whitespace-nowrap bg-[#6b1f1f] text-[11px] font-semibold tracking-[0.16em] text-[#f5f1ed] transition-[color,background-color] duration-200 hover:bg-[#1a1816] ${focusRing}`;
const barClass = "fixed top-0 left-0 right-0 z-50 h-16 items-center border-b border-[#1a1816]/10 bg-[#f5f1ed]";

export default function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const mobileNavRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // A new page never starts with the menu open (covers browser back and forward).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileMenuOpen(false);
  }

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  const getCurrentSectionName = () => {
    if (pathname === "/") return "HOME";
    if (pathname.startsWith("/work")) return "WORK";
    if (pathname.startsWith("/martin")) return "MARTIN";
    if (pathname.startsWith("/cases")) return "CASES";
    if (pathname.startsWith("/thinking")) return "THINKING";
    if (pathname.startsWith("/publications")) return "PUBLICATIONS";
    if (pathname.startsWith("/lets-talk")) return "LET'S TALK";
    if (pathname === "/answers" || pathname.startsWith("/answers/")) return "ANSWERS";
    if (pathname === "/resources" || pathname.startsWith("/resources/")) return "RESOURCES";
    if (pathname === "/business-rearchitecture" || pathname.startsWith("/business-rearchitecture/")) return "RE-ARCHITECTURE";
    return "HOME";
  };

  const navLinks = [
    { href: "/", label: "HOME", Icon: House },
    { href: "/work", label: "WORK", Icon: DraftingCompass },
    { href: "/martin", label: "MARTIN", Icon: Fingerprint },
    { href: "/cases", label: "CASES", Icon: FolderOpen },
    { href: "/thinking", label: "THINKING", Icon: PenLine },
    { href: "/publications", label: "PUBLICATIONS", Icon: LibraryBig },
    { href: CTA_PATH, label: "LET'S TALK", Icon: null },
  ];

  // Close the menu after a link is followed. A link to the current page does not remount, so focus is handed back to the menu button.
  const followLink = (href: string) => {
    if (!mobileMenuOpen) return;
    setMobileMenuOpen(false);
    if (href === pathname) menuButtonRef.current?.focus();
  };

  const toggleMenu = () => {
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
    menuRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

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
      const items = [mobileNavRef.current, document.querySelector(CONSENT_SELECTOR)].flatMap((scope) =>
        scope ? Array.from(scope.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")) : [],
      );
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

  const cta = navLinks[navLinks.length - 1];
  const ctaCurrent = isActive(cta.href) ? "page" : undefined;

  return (
    <>
      {/* DESKTOP NAVIGATION */}
      <nav aria-label="Primary navigation" className={`hidden lg:grid grid-cols-[1fr_auto_1fr] px-16 ${barClass}`}>
        <Link href="/" aria-label="MBA home" className={`justify-self-start ${logoClass}`}>MBA</Link>
        <ul className="flex h-full items-stretch xl:gap-3">
          {navLinks.map(({ href, label, Icon }) => {
            if (!Icon) return null;
            const active = isActive(href);
            return (
              <li key={href} className="flex">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex min-w-[4.5rem] flex-col items-center justify-center px-2.5 transition-[color,background-color] duration-200 focus-visible:outline-none ${active ? "text-[#6b1f1f]" : "text-[#1a1816]/70 hover:text-[#1a1816]"}`}
                >
                  <span className="flex flex-col items-center gap-1.5 px-1.5 py-1 outline-offset-0 group-focus-visible:outline-2 group-focus-visible:outline-[#6b1f1f]">
                    <Icon {...ICON} />
                    {/* The left padding balances the trailing letter-spacing so each label sits optically centred under its icon. */}
                    <span className="whitespace-nowrap pl-[0.14em] text-[11px] font-medium leading-none tracking-[0.14em]">{label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-1/2 w-7 -translate-x-1/2 transition-[color,background-color] duration-200 ${active ? "h-0.5 bg-[#6b1f1f]" : "h-px bg-transparent group-hover:bg-[#1a1816]/40"}`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="relative flex h-full items-center justify-self-end">
          <Link href={cta.href} aria-current={ctaCurrent} className={`px-5 ${ctaClass}`}>{cta.label}</Link>
          {ctaCurrent && <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 bg-[#6b1f1f]" />}
        </div>
      </nav>

      {/* MOBILE AND TABLET NAVIGATION */}
      <nav ref={mobileNavRef} aria-label="Mobile navigation" className={`flex lg:hidden px-6 md:px-12 ${barClass}`}>
        <Link href="/" aria-label="MBA home" onClick={() => followLink("/")} className={logoClass}>MBA</Link>
        <div className="mx-2.5 min-w-0 flex-1 sm:mx-3">
          <span data-section-name className="hidden min-[375px]:block truncate border-l border-[#1a1816]/20 pl-3 text-[10px] font-medium tracking-[0.1em] text-[#1a1816]/70 sm:text-[11px]">
            {getCurrentSectionName()}
          </span>
        </div>
        <Link href={cta.href} aria-current={ctaCurrent} onClick={() => followLink(cta.href)} className={`px-2.5 sm:px-5 ${ctaClass}`}>
          {cta.label}
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuOpen ? MENU_ID : undefined}
          onClick={toggleMenu}
          className={`-mr-2 ml-2 flex h-12 w-12 shrink-0 flex-col items-center justify-center gap-1 text-[#1a1816] transition-[color,background-color] hover:text-[#6b1f1f] ${focusRing}`}
        >
          {mobileMenuOpen ? <X {...ICON} /> : <Menu {...ICON} />}
          <span className="text-[10px] font-medium leading-none tracking-[0.1em] sm:text-[11px]">{mobileMenuOpen ? "CLOSE" : "MENU"}</span>
        </button>

        {/* MOBILE MENU: opens beneath the bar, so the same button closes it */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              ref={menuRef}
              id={MENU_ID}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain bg-[#f5f1ed]"
            >
              <ul className="px-6 py-3 md:px-12">
                {navLinks.map(({ href, label, Icon }) => {
                  const active = isActive(href);
                  const tone = active || !Icon ? "text-[#6b1f1f]" : "text-[#1a1816]/80 hover:text-[#1a1816]";
                  return (
                    <li key={href} className="border-b border-[#1a1816]/10 last:border-b-0">
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => followLink(href)}
                        className={`relative flex min-h-14 items-center gap-5 text-sm font-medium tracking-[0.18em] transition-[color,background-color] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6b1f1f] ${tone}`}
                      >
                        {Icon ? <Icon {...ICON} /> : <span aria-hidden="true" className="w-5" />}
                        <span>{label}</span>
                        {!Icon && <ArrowRight {...ICON} className="ml-auto" />}
                        {active && <span aria-hidden="true" className="absolute -left-6 top-1/2 h-7 w-0.5 -translate-y-1/2 bg-[#6b1f1f] md:-left-12" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
