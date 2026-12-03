"use client";

import Link from "next/link";
import { TERRITORIES, contentOf, countLabel, neighboursOf, reference } from "@/app/lib/knowledge/atlas";
import { FOCUS, KICKER } from "./surface";

const FIRST = 4;
const anchor = (id: string) => `territory-${id}`;

/** A link that also opens the territory it points to. Without JavaScript it is still a plain link to that row. */
function openTerritory(id: string) {
  const row = document.getElementById(anchor(id));
  if (row instanceof HTMLDetailsElement) row.open = true;
}

function Titles({ items, dark }: { items: { href: string; title: string }[]; dark?: boolean }) {
  return (
    <ul>
      {items.map((entry) => (
        <li key={entry.href} className={`border-b last:border-b-0 ${dark ? "border-[#f5f1ed]/15" : "border-[#1a1816]/12"}`}>
          <Link href={entry.href} prefetch={false} className={`group block py-3.5 font-serif text-lg leading-snug ${dark ? "italic focus-visible:outline-2 focus-visible:outline-[#f5f1ed]" : FOCUS}`}>
            {entry.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Group({ label, items, dark }: { label: string; items: { href: string; title: string }[]; dark?: boolean }) {
  if (!items.length) return null;
  return (
    <div className={dark ? "bg-[#1a1816] px-5 py-5 text-[#f5f1ed]" : "px-5 pb-4 pt-5"}>
      <h4 className={`border-b pb-2 ${dark ? "border-[#f5f1ed]/25" : "border-[#1a1816]"} ${KICKER}`}>{label}</h4>
      <Titles items={items.slice(0, FIRST)} dark={dark} />
      {items.length > FIRST && (
        <details className="group/more">
          <summary className={`cursor-pointer list-none py-3 [&::-webkit-details-marker]:hidden group-open/more:hidden ${dark ? "" : "text-[#6b1f1f]"} ${KICKER}`}>
            All {items.length} {label.toLowerCase()} <span aria-hidden="true">+</span>
          </summary>
          <div className={`border-t ${dark ? "border-[#f5f1ed]/15" : "border-[#1a1816]/12"}`}>
            <Titles items={items.slice(FIRST)} dark={dark} />
          </div>
        </details>
      )}
    </div>
  );
}

/** The Atlas as an editorial index: for small screens, and for any screen without JavaScript. Native disclosures, no scrolling within scrolling. */
export default function AtlasIndex() {
  return (
    <div>
      <h2 className={`flex items-center gap-3 pb-4 text-[#6b1f1f] ${KICKER}`}>
        <span aria-hidden="true" className="h-px w-8 bg-[#6b1f1f]" />
        Choose a territory
      </h2>
      <ol className="border-t border-[#1a1816]">
        {TERRITORIES.map((territory, index) => {
          const content = contentOf(territory);
          return (
            <li key={territory.id} className="border-b border-[#1a1816]/15">
              <details id={anchor(territory.id)} name="atlas-territory" className="group scroll-mt-20">
                <summary className={`grid cursor-pointer list-none grid-cols-[2.75rem_minmax(0,1fr)_2rem] items-center py-5 [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                  <span aria-hidden="true" className={`text-[#6b1f1f] ${KICKER}`}>{reference(index)}</span>
                  {/* Alternate rows step inwards: the plan's asymmetry, carried into a column. */}
                  <span className={index % 2 ? "pl-5 sm:pl-16" : ""}>
                    <h3 className="font-serif text-[1.75rem] leading-[1.08] tracking-tight group-open:italic group-open:text-[#6b1f1f] sm:text-4xl">{territory.name.join(" ")}</h3>
                    <span className="mt-1.5 block text-xs text-[#1a1816]/65">{countLabel(content)}</span>
                  </span>
                  <span aria-hidden="true" className="justify-self-end text-2xl font-light text-[#6b1f1f] transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <div className="relative mb-6 bg-[#ffffff] motion-safe:animate-[fadeInUp_400ms_ease-out_both]">
                  <span aria-hidden="true" className="absolute -left-px -top-px h-7 w-7 border-l-2 border-t-2 border-[#6b1f1f]" />
                  <p className="px-5 pt-6 leading-relaxed text-[#1a1816]/75">{territory.summary}</p>
                  <Group label="Questions" items={content.questions} />
                  <Group label="Perspectives" items={content.perspectives} dark />
                  <div className="px-5 py-5">
                    <p className="text-xs text-[#1a1816]/65">Leads on to</p>
                    <ul className="mt-1 flex flex-wrap gap-x-5">
                      {neighboursOf(territory).slice(0, 3).map((next) => (
                        <li key={next.id}>
                          <a href={`#${anchor(next.id)}`} onClick={() => openTerritory(next.id)} className={`inline-block border-b border-[#1a1816]/30 py-1.5 font-serif ${FOCUS}`}>
                            {next.name.join(" ")}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
