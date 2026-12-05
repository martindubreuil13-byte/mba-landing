"use client";

import { useEffect, useRef, useState } from "react";
import { format, type Result } from "@/app/lib/life/model";
import styles from "./life.module.css";

const COUNT_MS = 1600;

/** Counts up the first time the number is seen; afterwards it simply follows the sliders. */
function useArrival(value: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen or passed: leave the true number where it is.
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    let frame = 0;
    let start = 0;
    let deadline = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / COUNT_MS);
      setProgress(1 - (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    const waiting = requestAnimationFrame(() => setProgress(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        frame = requestAnimationFrame(step);
        // If frames are held back, the clock still lands on the true number.
        deadline = window.setTimeout(() => {
          cancelAnimationFrame(frame);
          setProgress(1);
        }, COUNT_MS + 100);
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(waiting);
      window.clearTimeout(deadline);
    };
  }, []);

  return { ref, shown: Math.round(value * progress) };
}

/** The Monday revelation: one number, in the dark. */
export default function Revelation({ result }: { result: Result }) {
  const { yellow, remaining } = result;
  const { ref, shown } = useArrival(yellow);
  const nothingLeft = remaining === 0;
  const allGood = !nothingLeft && yellow === 0;
  const mondays = remaining === 1 ? "Monday" : "Mondays";

  return (
    <section aria-labelledby="revelation-heading" className={styles.revelation} data-revelation>
      <div ref={ref} className={styles.revelationInner}>
        {nothingLeft ? (
          <>
            <p className={styles.revelationLabel}>In this scenario</p>
            <h2 id="revelation-heading" className={styles.revelationQuiet}>
              No Mondays remain before retirement.
            </h2>
            <p className={styles.revelationContext}>Move your retirement age to explore the Mondays ahead.</p>
          </>
        ) : (
          <>
            <p className={styles.revelationLabel}>If nothing changes</p>
            <p className={styles.revelationNumber} data-zero={allGood || undefined} style={{ "--digits": Math.max(3, format(yellow).length) } as React.CSSProperties}>
              <span aria-hidden="true">{format(shown)}</span>
              <span className={styles.srOnly}>{format(yellow)}</span>
            </p>
            <h2 id="revelation-heading" className={styles.revelationHeading}>
              {allGood ? "Imagine looking forward to every Monday." : `More ${yellow === 1 ? "Monday" : "Mondays"} you might spend wishing it was Friday.`}
            </h2>
            <p className={styles.revelationContext}>
              {allGood ? `By your own account, that is all ${format(remaining)} ${mondays} before retirement.` : `Out of approximately ${format(remaining)} ${mondays} before retirement.`}
            </p>
            {!allGood && <p className={styles.revelationAsk}>Is that really how you want to spend them?</p>}
          </>
        )}
      </div>
    </section>
  );
}
