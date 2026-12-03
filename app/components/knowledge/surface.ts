/** Shared measures and the paper surface of the Knowledge Hub. The grain is drawn by the browser from an inline SVG: no image file. */
export const GUTTER = "px-6 md:px-12 lg:px-16";
export const MEASURE = "mx-auto w-full max-w-[84rem]";
export const KICKER = "text-[11px] font-semibold uppercase tracking-[0.22em]";
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]";

export const PAPER = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .09 0 0 0 0 .08 0 0 0 .11 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E")`,
};
