/**
 * The architect's construction lines of the Knowledge Hub: compass arcs, axes, intersections and drafting marks, drawn inline.
 * Decoration only: hidden from assistive technology, never takes a click, always behind the words. Every shape carries pathLength so the
 * entrance can draw it (see .kh-draw in globals.css).
 */
const SHEET = "pointer-events-none absolute -z-10";

/** The ivory sheet: a large composition in the upper-right corner, a small detail in the lower left. */
export function OpeningDrafting() {
  return (
    <>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 520 420"
        fill="none"
        stroke="#6f655d"
        strokeWidth="1"
        className={`kh-draw ${SHEET} -right-8 -top-8 w-52 opacity-35 [mask-image:radial-gradient(100%_100%_at_100%_0%,black_45%,transparent_84%)] md:-right-12 md:-top-6 md:w-80 md:opacity-40 lg:top-0 lg:w-[min(32.5rem,38vw)] lg:opacity-50`}
      >
        <path pathLength={1} d="M465.5 354.9A250 250 0 0 1 145.1 34.5" />
        <path pathLength={1} d="M494.9 216.4A150 150 0 1 1 509.9 45" />
        <circle pathLength={1} cx="380" cy="120" r="42" />
        <path pathLength={1} d="M40 120H520M380 0V420" />
        <path pathLength={1} d="M500 0L120 380" />
        <path pathLength={1} d="M230 120L380 270L520 130" />
        {/* Graduations along the horizontal axis, and a dimension line above it. */}
        <path pathLength={1} d="M155 117v6M180 117v6M205 117v6M255 117v6M280 117v6M305 114v12M330 117v6M355 117v6" />
        <path pathLength={1} d="M230 46H380M230 40v12M380 40v12" />
        <circle pathLength={1} cx="230" cy="120" r="4" />
        <circle pathLength={1} cx="380" cy="270" r="4" />
        <path pathLength={1} d="M373 120h14M380 113v14" stroke="#6b1f1f" />
      </svg>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 260 220"
        fill="none"
        stroke="#6f655d"
        strokeWidth="1"
        className={`kh-draw ${SHEET} -bottom-6 -left-12 hidden w-36 opacity-45 [mask-image:radial-gradient(100%_100%_at_0%_100%,black_55%,transparent_96%)] md:block xl:-bottom-4 xl:-left-8 xl:w-44`}
      >
        <path pathLength={1} d="M0 70A150 150 0 0 1 150 220" />
        <path pathLength={1} d="M0 124A96 96 0 0 1 96 220" />
        <path pathLength={1} d="M0 220L190 30" />
        <path pathLength={1} d="M0 170H240M60 40V220" />
        <path pathLength={1} d="M90 167v6M120 167v6M150 164v12M180 167v6M210 167v6" />
        <circle pathLength={1} cx="60" cy="170" r="4" />
      </svg>
    </>
  );
}

/** One motif for each portal: a compass construction for the questions, crossing diagonals for the thinking. */
export function PortalDrafting({ motif }: { motif: "compass" | "diagonals" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 320 280"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
      stroke="#f5f1ed"
      strokeWidth="1"
      className={`kh-draw ${SHEET} right-0 top-0 h-full w-[68%] opacity-[0.13] transition-opacity duration-300 [mask-image:linear-gradient(to_right,transparent,black_45%)] group-hover:opacity-[0.24] group-focus-visible:opacity-[0.24] motion-reduce:transition-none md:opacity-[0.17] md:group-hover:opacity-[0.3] md:group-focus-visible:opacity-[0.3]`}
    >
      {motif === "compass" ? (
        <>
          <path pathLength={1} d="M241.9 230.5A104 104 0 1 1 315.5 103.1" />
          <circle pathLength={1} cx="215" cy="130" r="64" />
          <path pathLength={1} d="M100.1 226.4A150 150 0 0 1 118.6 15.1" />
          <path pathLength={1} d="M60 130H320M215 0V280" />
          <path pathLength={1} d="M95 250L320 25" />
          <path pathLength={1} d="M151 130L215 66L279 130L215 194Z" />
          <path pathLength={1} d="M212 26h6M212 46h6M212 214h6M212 234h6M212 254h6" />
          <circle pathLength={1} cx="215" cy="130" r="4" />
          <circle pathLength={1} cx="151" cy="130" r="3" />
          <circle pathLength={1} cx="215" cy="66" r="3" />
        </>
      ) : (
        <>
          <path pathLength={1} d="M60 280L300 0" />
          <path pathLength={1} d="M80 0L320 240" />
          <path pathLength={1} d="M130 280L320 58" />
          <path pathLength={1} d="M164.5 167A78 78 0 1 1 271 195.5" />
          <path pathLength={1} d="M90 200H320M198.5 20V260" />
          <path pathLength={1} d="M198.5 118.5L271 200L128.6 200Z" />
          <path pathLength={1} d="M195 115h7v7h-7zM125 196.5h7v7h-7z" />
          <circle pathLength={1} cx="271" cy="200" r="4" />
        </>
      )}
    </svg>
  );
}
