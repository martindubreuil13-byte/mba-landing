"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { CONNECTIONS, TERRITORIES, contentOf, countLabel, neighboursOf, reference, type Territory } from "@/app/lib/knowledge/atlas";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { FOCUS, KICKER, PAPER } from "./surface";
import { useReady } from "./useReady";

const SHOWN = { questions: 3, perspectives: 2 };
const GLIDE = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const LIGHT_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5f1ed]";

/**
 * The opening drawing. On a wide screen the headline and the plan of territories share one sheet, with a reading plate beside them; on a
 * small screen only the headline and statement are shown here and AtlasIndex follows. Before React takes over each territory is an
 * ordinary link down to the full index of questions; afterwards it is a button that opens the territory in place.
 */
export default function AtlasPlan({ heading, statement }: { heading: ReactNode; statement: ReactNode }) {
  const ready = useReady();
  const [selected, setSelected] = useState<string | null>(null);
  const sheetHeading = useRef<HTMLHeadingElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const territory = TERRITORIES.find((entry) => entry.id === selected);
  const near = new Set(territory ? neighboursOf(territory).map((entry) => entry.id) : []);

  const close = () => {
    if (selected) nodes.current.get(selected)?.focus({ preventScroll: true });
    setSelected(null);
  };

  // The sheet takes focus when a territory opens, so keyboard and screen reader users arrive at what they asked for.
  useEffect(() => {
    if (selected) sheetHeading.current?.focus({ preventScroll: true });
  }, [selected]);

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) close();
      }}
    >
      <div className="relative lg:col-span-8">
        <Construction />
        {heading}
        <div role="group" aria-label="Territories of knowledge" className="relative hidden h-[clamp(32rem,calc(100svh_-_20rem),38rem)] lg:block">
          {/* Construction: connections, and the drafting cursor that travels to the chosen territory. */}
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="pointer-events-none absolute inset-0 h-full w-full">
            <g stroke="#1a1816" strokeOpacity={territory ? 0.06 : 0.16} className="motion-safe:animate-[atlasFade_1400ms_ease-out_500ms_both]">
              {CONNECTIONS.filter((c) => c.shared > 1).map((c) => (
                <line key={`${c.from.id}-${c.to.id}`} x1={c.from.at.x} y1={c.from.at.y} x2={c.to.at.x} y2={c.to.at.y} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            {territory && (
              <g key={territory.id} stroke="#6b1f1f" strokeOpacity="0.75" className="motion-safe:animate-[atlasFade_700ms_ease-out_200ms_both]">
                {CONNECTIONS.filter((c) => c.from.id === territory.id || c.to.id === territory.id).map((c) => (
                  <line key={`${c.from.id}-${c.to.id}`} x1={c.from.at.x} y1={c.from.at.y} x2={c.to.at.x} y2={c.to.at.y} strokeWidth={c.shared > 1 ? 1.5 : 1} strokeDasharray={c.shared > 1 ? undefined : "2 4"} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
            )}
          </svg>
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity ${territory ? "opacity-100" : "opacity-0"}`}>
            <span className={`absolute inset-x-0 h-px bg-[#6b1f1f]/25 transition-[top] ${GLIDE}`} style={{ top: `${territory?.at.y ?? 50}%` }} />
            <span className={`absolute inset-y-0 w-px bg-[#6b1f1f]/25 transition-[left] ${GLIDE}`} style={{ left: `${territory?.at.x ?? 50}%` }} />
            <span className={`absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#6b1f1f]/35 transition-[left,top] ${GLIDE}`} style={{ left: `${territory?.at.x ?? 50}%`, top: `${territory?.at.y ?? 50}%` }} />
          </div>

          {TERRITORIES.map((entry, index) => {
            const content = contentOf(entry);
            const chosen = entry.id === selected;
            const quiet = Boolean(territory) && !chosen && !near.has(entry.id);
            const large = content.questions.length + content.perspectives.length >= 10;
            const face = (
              <>
                {/* The square marks the exact point the lines meet. */}
                <span aria-hidden="true" className={`absolute -left-[5px] -top-[5px] border border-[#6b1f1f] transition-[background-color,transform] duration-300 group-hover:rotate-45 motion-reduce:transition-none ${chosen ? "h-[11px] w-[11px] rotate-45 bg-[#6b1f1f]" : "h-[11px] w-[11px] bg-[#f5f1ed]"}`} />
                {/* Same paper as the sheet, so the lines pass behind the lettering without a visible card. */}
              <span className="block bg-[#f5f1ed] py-1 pl-4 pr-3" style={PAPER}>
                  <span aria-hidden="true" className={`block text-[#6b1f1f] ${KICKER}`}>{reference(index)}</span>
                  <span className={`mt-1.5 block font-serif leading-[1.04] tracking-tight transition-[color] duration-300 ${large ? "text-[clamp(1.6rem,2.6vw,2.6rem)]" : "text-[clamp(1.35rem,2.05vw,2.05rem)]"} ${chosen ? "italic text-[#6b1f1f]" : quiet ? "text-[#1a1816]/55 group-hover:text-[#6b1f1f]" : "text-[#1a1816] group-hover:text-[#6b1f1f]"}`}>
                    {entry.name[0]}
                    <br />
                    {entry.name[1]}
                  </span>
                  <span className="mt-2 flex items-center gap-2 whitespace-nowrap text-[11px] text-[#1a1816]/65">
                    <span aria-hidden="true" className={`h-px bg-[#6b1f1f] transition-[width] duration-500 motion-reduce:transition-none ${chosen ? "w-10" : "w-4 group-hover:w-10"}`} />
                    {countLabel(content)}
                  </span>
                </span>
              </>
            );
            const shared = {
              className: `group absolute block cursor-pointer text-left motion-safe:animate-[fadeInUp_800ms_ease-out_both] ${FOCUS}`,
              style: { left: `${entry.at.x}%`, top: `${entry.at.y}%`, animationDelay: `${150 + index * 110}ms` },
            };
            const keep = (element: HTMLElement | null) => {
              if (element) nodes.current.set(entry.id, element);
            };
            return ready ? (
              <button key={entry.id} ref={keep} type="button" aria-pressed={chosen} aria-controls="atlas-sheet" onClick={() => (chosen ? setSelected(null) : setSelected(entry.id))} {...shared}>
                {face}
              </button>
            ) : (
              <a key={entry.id} href="#questions" {...shared}>
                {face}
              </a>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col border-t border-[#1a1816]/15 lg:col-span-4 lg:border-l lg:border-t-0">
        {statement}
        <div id="atlas-sheet" className="hidden flex-1 py-8 lg:block lg:pl-8 xl:pl-10">
          {territory ? <Sheet key={territory.id} territory={territory} headingRef={sheetHeading} onClose={close} onChoose={setSelected} /> : <Invitation />}
        </div>
      </div>
    </div>
  );
}

/** Construction drawing behind the headline and plan: compass arcs, their axes and a dimension line. Decorative only. */
function Construction() {
  return (
    <svg aria-hidden="true" viewBox="0 0 520 420" fill="none" className="pointer-events-none absolute right-0 top-0 hidden h-[26rem] w-auto text-[#1a1816] motion-safe:animate-[atlasFade_1800ms_ease-out_both] md:block">
      <g stroke="currentColor" strokeOpacity="0.13">
        <path d="M520 0A420 420 0 0 0 100 420M520 120A300 300 0 0 0 220 420" vectorEffect="non-scaling-stroke" />
        <path d="M520 420L308 208M100 420H520M470 0V420" vectorEffect="non-scaling-stroke" />
        <path d="M486 0V420M480 6l12-12M480 126l12-12M480 426l12-12" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/** Before anything is chosen: how to begin, and the newest of each, so there is something to read at once. */
function Invitation() {
  const latest = [
    { kind: "Newest question", entry: ANSWERS[0] },
    { kind: "Newest perspective", entry: THINKING_ARTICLES[0] },
  ];
  return (
    <div className="flex h-full flex-col justify-between gap-8 py-1 motion-safe:animate-[fadeInUp_900ms_ease-out_700ms_both]">
      <p className="max-w-xs font-serif text-2xl italic leading-snug">Choose a territory. See what has been asked there, and what has been argued.</p>
      <ul className="border-t border-[#1a1816]">
        {latest.map(({ kind, entry }) => (
          <li key={entry.href} className="border-b border-[#1a1816]/15">
            <Link href={entry.href} className={`group block py-4 ${FOCUS}`}>
              <span className={`block text-[#6b1f1f] ${KICKER}`}>{kind}</span>
              <span className="mt-2 block font-serif text-lg leading-snug transition-[color] group-hover:text-[#6b1f1f]">{entry.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Sheet({ territory, headingRef, onClose, onChoose }: { territory: Territory; headingRef: React.RefObject<HTMLHeadingElement | null>; onClose: () => void; onChoose: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const { questions, perspectives } = contentOf(territory);
  const hidden = Math.max(questions.length - SHOWN.questions, 0) + Math.max(perspectives.length - SHOWN.perspectives, 0);
  const index = TERRITORIES.indexOf(territory);

  return (
    <div className="relative bg-[#ffffff] motion-safe:animate-[fadeInUp_500ms_ease-out_both]">
      <span aria-hidden="true" className="absolute -left-px -top-px h-7 w-7 border-l-2 border-t-2 border-[#6b1f1f]" />
      <div className="px-6 pb-5 pt-6">
        <div className="flex items-start justify-between gap-4">
          <p className={`text-[#6b1f1f] ${KICKER}`}>Territory {reference(index)}</p>
          <button type="button" onClick={onClose} className={`-mr-1 -mt-1 cursor-pointer px-1 py-1 text-[#1a1816]/70 hover:text-[#6b1f1f] ${KICKER} ${FOCUS}`}>
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="mt-3 font-serif text-3xl leading-tight tracking-tight focus:outline-none">{territory.name.join(" ")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#1a1816]/70">{territory.summary}</p>
        {questions.length > 0 && (
          <>
            <h3 className={`mt-6 border-b border-[#1a1816] pb-2 ${KICKER}`}>Questions</h3>
            <ul>
              {(all ? questions : questions.slice(0, SHOWN.questions)).map((entry) => (
                <li key={entry.href} className="border-b border-[#1a1816]/12">
                  <Link href={entry.href} className={`group flex gap-3 py-3 ${FOCUS}`}>
                    <span aria-hidden="true" className="pt-1 text-[11px] tabular-nums text-[#6b1f1f]">{entry.number}</span>
                    <span className="font-serif text-[1.05rem] leading-snug transition-[color] group-hover:text-[#6b1f1f]">{entry.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {perspectives.length > 0 && (
        <div className="bg-[#1a1816] px-6 py-5 text-[#f5f1ed]">
          <h3 className={`border-b border-[#f5f1ed]/25 pb-2 ${KICKER}`}>Perspectives</h3>
          <ul>
            {(all ? perspectives : perspectives.slice(0, SHOWN.perspectives)).map((entry) => (
              <li key={entry.href} className="border-b border-[#f5f1ed]/15 last:border-b-0">
                <Link href={entry.href} className={`group block py-3 ${LIGHT_FOCUS}`}>
                  <span className="block font-serif text-[1.05rem] italic leading-snug underline-offset-4 group-hover:underline group-hover:decoration-1">{entry.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="border-x border-b border-[#1a1816]/12 px-6 py-5">
        {hidden > 0 && (
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`mb-4 cursor-pointer border-b-2 border-[#6b1f1f] pb-1 text-[#6b1f1f] ${KICKER} ${FOCUS}`}>
            {all ? "Show fewer" : `${hidden} more in this territory`}
          </button>
        )}
        <p className="text-xs text-[#1a1816]/65">Leads on to</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {neighboursOf(territory).slice(0, 3).map((next) => (
            <li key={next.id}>
              <button type="button" onClick={() => onChoose(next.id)} className={`cursor-pointer border-b border-[#1a1816]/30 py-0.5 font-serif text-[0.95rem] hover:border-[#6b1f1f] hover:text-[#6b1f1f] ${FOCUS}`}>
                {next.name.join(" ")}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
