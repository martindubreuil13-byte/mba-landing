"use client";

import { useEffect, useRef } from "react";

const tones = ["#8ec5ee", "#d7f4ff", "#8bcdfb", "#d5f5ff", "#86bbe8", "#e4f6ff", "#abdafa"];
const strands = Array.from({ length: 25 }, (_, index) => index / 24);
const { sin, cos, PI } = Math;
const blend = (a: number, b: number, t: number) => a + t * (b - a);
function smooth(t: number) {
  const x = Math.max(0, Math.min(t, 1));
  return x * x * (3 - 2 * x);
}
function tint(s: number) { return .5 + .5 * cos(2 * PI * s + .6); }

type Point = [number, number];
const between = (a: Point, b: Point, n: number): Point => [blend(a[0], b[0], n), blend(a[1], b[1], n)];

// A fixed four-curve topology preserves the handoff's tangents through the morph.
// Geometry is normalized so an unenhanced browser sees the final M at either size.
function ribbon(s: number, q: number, mobile: boolean) {
  const k = (2 * s - 1) * .74;
  const p = smooth(q * 1.11 - .055 - .105 * (s - .5));
  const t = 2.8 * q;
  const shift = sin(t * .81 + 2 * s) * .045;
  const wave = sin(PI * s);
  const amp = .02 * sin(.85 * t);
  const start: Point[] = [
    [mobile ? -.16 : .073 - .056*k, mobile ? .46 + .108*k + shift : .685 - .065*k + shift],
    [mobile ? .18 + .09*k : .21 - .08*k, mobile ? .70 + .35*k : .39 - .38*k],
    [mobile ? .10 + .13*k : .061 + .125*k, mobile ? -.04 - .07*k + shift : .036 - .05*k + shift],
    [.32 + .098*k, .11 + .20*s + amp + .02*wave],
    [.6 - .063*k, .27 + .07*s + amp], [.063 + .16*s, .75 - .24*s],
    [.40 + .106*k, .89 - .12*s + shift], [.80 + .136*k, .89 - .112*k + shift],
    [.48 + .108*k, .10 + .33*k + shift], [.75 + .066*k, .13 + .21*s + shift],
    [1.03 - .08*s, .15 + .24*k + shift], [.68 + .11*k, .79 + .26*k], [1.16, .54 + .25*k + shift],
  ];
  for (const i of [3, 6, 9]) {
    const [x,y] = start[i], [l,v] = start[i-1], [r,u] = start[i+1];
    const dl = Math.hypot(l-x,v-y), dr = Math.hypot(r-x,u-y);
    const tx = (x-l)/dl+(r-x)/dr, ty = (y-v)/dl+(u-y)/dr, norm = Math.hypot(tx,ty);
    start[i-1] = [x-tx*dl/norm,y-ty*dl/norm];
    start[i+1] = [x+tx*dr/norm,y+ty*dr/norm];
  }
  const a: Point = [.082 + .12*s, .875], b: Point = [.214 + .12*s, .117 + .032*wave];
  const c: Point = [.5, .878 - .326*s], d: Point = [1-b[0], b[1]], e: Point = [1-a[0],a[1]];
  const end = [a,between(a,b,.35),between(a,b,.7),b,between(b,c,.34),between(b,c,.66),c,
    between(c,d,.34),between(c,d,.66),d,between(d,e,.33),between(d,e,.66),e];
  const path = start.map(([x,y],i) => {
    const px = blend(x,end[i][0],p) + sin(PI*p)*.046*cos(i*1.4+s*3.1);
    const py = blend(y,end[i][1],p) + sin(PI*p)*.08*sin(i*.8+s*3.2);
    return (i === 0 ? "M" : i === 1 ? "C" : " ") + (680*px).toFixed(2) + " " + (508*py).toFixed(2);
  }).join("");
  return {
    d: path,
    opacity: (.57 + .33*tint(s) + .09*wave) * (1 - (Math.round(s*24)%2)*smooth((p-.61)/.37)*.96),
    strokeWidth: (mobile ? 1.225 : 1.18) * (1 + .32*p),
  };
}

export default function HomeRibbon() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const hero = svg?.closest("section");
    const scene = hero?.firstElementChild;
    if (!svg || !scene || !hero) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 767px) and (orientation: portrait)");
    const paths = svg.querySelectorAll("path");
    let frame = 0;
    let last = -1;
    function paint() {
      frame = 0;
      if (!hero || !scene) return;
      const track = hero.getBoundingClientRect();
      const run = track.height - scene.getBoundingClientRect().height;
      const q = reduced.matches || run <= 0 ? 1 : Math.min(1, Math.max(0, -track.top / run));
      if (track.bottom < 0 || last === q) return;
      last = q;
      hero.style.setProperty("--cue-opacity", String(1 - smooth((q - .4) / .54)));
      paths.forEach((node, i) => {
        const values = ribbon(strands[i], q, mobile.matches);
        node.setAttribute("d", values.d);
        node.setAttribute("stroke-width", String(values.strokeWidth));
        node.setAttribute("opacity", String(values.opacity));
      });
    }
    const update = () => { if (!frame) frame = requestAnimationFrame(paint); };
    svg.dataset.motion = "ready";
    const resize = () => { last = -1; update(); };
    paint();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", update);
    return () => {
      delete svg.dataset.motion;
      hero.style.removeProperty("--cue-opacity");
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", update);
    };
  }, []);
  return (
    <svg ref={ref} width="100%" height="100%" viewBox="0 0 680 508" preserveAspectRatio="none"
      fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="home-ice" gradientUnits="userSpaceOnUse" x2="680" y2="142">
          {tones.map((color,i) => <stop key={color} offset={i / 6} stopColor={color} />)}
        </linearGradient>
      </defs>
      {strands.map(s => <path key={s} stroke="url(#home-ice)" {...ribbon(s, 1, false)} />)}
    </svg>
  );
}
