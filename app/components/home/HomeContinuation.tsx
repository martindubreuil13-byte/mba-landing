"use client";

import { useEffect, useRef } from "react";
import styles from "./home.module.css";

/** An asymmetric paper edge and real typographic reveals, with no scroll pinning.
 *  Content is static in the HTML. Arm only below-viewport elements after the
 *  observer has successfully started, so direct entry never hides visible text. */
export default function HomeContinuation() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const edge = ref.current;
    const section = edge?.closest("section");
    if (!edge || !section || !window.IntersectionObserver ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pending = new Set<Element>();
    const release = (target: Element) => {
      target.classList.add(styles.continuationRevealed);
      pending.delete(target);
      observer.unobserve(target);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          release(entry.target === section ? edge : entry.target);
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });

    // The edge is decorative; arm it only when the seam is below the viewport.
    if (section.getBoundingClientRect().top >= window.innerHeight - 2) {
      observer.observe(section);
      edge.classList.add(styles.revealArmed);
      pending.add(edge);
    } else edge.classList.add(styles.continuationRevealed);
    section.querySelectorAll("[data-intro-reveal]").forEach(node => {
      if (node.getBoundingClientRect().top < window.innerHeight + 24) return;
      observer.observe(node);
      node.classList.add(styles.revealArmed);
      pending.add(node);
    });

    // Keyboard/link focus and fragment navigation can never wait for motion.
    const revealFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest("[data-intro-reveal]");
      if (target && pending.has(target)) release(target);
    };
    section.addEventListener("focusin", revealFocus);
    return () => {
      observer.disconnect();
      section.removeEventListener("focusin", revealFocus);
      pending.forEach(target => target.classList.remove(styles.revealArmed));
    };
  }, []);

  return (
    <svg ref={ref} className={styles.continuation} aria-hidden="true" focusable="false"
      viewBox="0 0 1000 100" preserveAspectRatio="none">
      <path fill="currentColor" d="M0 76 C185 100 372 84 535 49 C690 16 860 -2 1000 28 L1000 101 L0 101 Z" />
    </svg>
  );
}
