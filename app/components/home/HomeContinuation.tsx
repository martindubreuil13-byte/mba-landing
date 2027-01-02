"use client";

import { useEffect, useRef } from "react";
import styles from "./home.module.css";

export default function HomeContinuation() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const seam = ref.current;
    const section = seam?.closest("section");
    const art = section?.previousElementSibling?.querySelector(`.${styles.art}`);
    if (!seam || !section || !art) return;

    // Measure the actual responsive M frame, not an assumed screen size.
    // Its right foot is at (.918, .875) in the original normalized drawing.
    // The geometry uses layout differences so it needs no scroll event.
    const align = () => {
      const a = art.getBoundingClientRect(), b = section.getBoundingClientRect();
      if (!a.width || !b.width) return;
      const rise = Math.max(12, b.top - (a.top + .875*a.height));
      const intro = section.querySelector(`.${styles.intro}`);
      const depth = intro ? Math.max(32, parseFloat(getComputedStyle(intro).paddingTop)-28) : 48;
      if (!Number.isFinite(depth)) return;
      const seamY = 200 * rise/(rise + depth);
      const x = 1000 * (a.left + .918*a.width - b.left)/b.width;
      const gutter = matchMedia("(max-width:767px) and (orientation:portrait)").matches ? 60 : 52;
      const turn = Math.max(gutter+120, Math.min(758,x-110));
      const first = `M${x} 0 C${x+21} ${seamY*.40} ${x+4} ${seamY*.82} ${turn} ${seamY+6} C${turn-180} ${seamY+23} ${gutter+240} 184 ${gutter+51} 184 H${gutter}`;
      const second = `M${x-10} 0 C${x+11} ${seamY*.38} ${x-8} ${seamY*.80} ${turn-12} ${seamY+3} C${turn-195} ${seamY+19} ${gutter+240} 181 ${gutter+60} 181`;
      seam.querySelector("[data-continuation-main]")?.setAttribute("d",first);
      seam.querySelector("[data-continuation-secondary]")?.setAttribute("d",second);
      const stops = seam.querySelectorAll("stop");
      const fraction = seamY/200;
      [0,fraction*.55,Math.max(0,fraction-.012),Math.min(.99,fraction+.012),fraction+(1-fraction)*.72,1]
        .forEach((offset,i)=>stops[i]?.setAttribute("offset",String(offset)));
      seam.style.setProperty("--continuation-rise",`${rise}px`);
      seam.style.setProperty("--continuation-depth",`${depth}px`);
      seam.dataset.geometry="ready";
    };
    align();
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(align);
    resize?.observe(art);
    resize?.observe(section);
    window.addEventListener("resize",align,{passive:true});

    let observer: IntersectionObserver | undefined;
    if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Observe the *beginning of the light section*, not the portion of the
      // strand that overlaps the previous screen. The draw starts on scrolling.
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === section) seam.classList.add(styles.continuationRevealed);
          else entry.target.classList.add(styles.continuationRevealed);
          observer?.unobserve(entry.target);
        }
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0 });
      observer.observe(section);
      section.querySelectorAll("[data-intro-reveal]").forEach(node => observer?.observe(node));
    } else {
      seam.classList.add(styles.continuationRevealed);
      section.querySelectorAll("[data-intro-reveal]").forEach(node=>node.classList.add(styles.continuationRevealed));
    }
    return () => { observer?.disconnect(); resize?.disconnect(); window.removeEventListener("resize",align); };
  }, []);

  return (
    <svg ref={ref} className={styles.continuation} aria-hidden="true" focusable="false"
      viewBox="0 0 1000 200" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="home-continuation-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200">
          <stop offset="0" stopColor="#ceecfb" stopOpacity=".28" />
          <stop offset=".25" stopColor="#ceecfb" stopOpacity=".5" />
          <stop offset=".49" stopColor="#ceecfb" stopOpacity=".76" />
          <stop offset=".51" stopColor="#702244" stopOpacity=".35" />
          <stop offset=".82" stopColor="#702244" stopOpacity=".64" />
          <stop offset="1" stopColor="#702244" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <g stroke="url(#home-continuation-ink)" strokeLinecap="round">
        <path data-continuation-main d="M949 0 C949 49 872 94 758 111 C559 141 331 184 103 184 H52"
          strokeWidth=".8" pathLength="1" />
        <path data-continuation-secondary d="M936 0 C936 50 853 90 744 106 C544 135 329 181 112 181"
          strokeWidth=".45" opacity=".62" pathLength="1" />
      </g>
    </svg>
  );
}
