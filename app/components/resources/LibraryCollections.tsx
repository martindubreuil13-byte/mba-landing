"use client";

import { useState, useSyncExternalStore } from "react";
import ResourceCollection from "./ResourceCollection";

export const ALL = "all";
const LIBRARY_ID = "library";

export type LibraryCollection = {
  id: string;
  title: string;
  count: number;
  content: React.ReactNode;
};

type Props = {
  collections: LibraryCollection[];
  /** Shown under the collections, in the unfiltered view only. */
  note?: React.ReactNode;
};

const noSubscription = () => () => {};

/** The /resources collection selector and the collections it filters. Filtering happens on what the page already holds. */
export default function LibraryCollections(props: Props) {
  const [selected, setSelected] = useState(ALL);
  // False in the server HTML: until scripts run, the selector is a set of plain links to each collection.
  const enhanced = useSyncExternalStore(noSubscription, () => true, () => false);

  return <CollectionsView {...props} selected={selected} enhanced={enhanced} onSelect={setSelected} />;
}

export function CollectionsView({
  collections,
  note,
  selected,
  enhanced,
  onSelect,
}: Props & { selected: string; enhanced: boolean; onSelect: (id: string) => void }) {
  const total = collections.reduce((sum, c) => sum + c.count, 0);
  const options = [{ id: ALL, title: "All", count: total }, ...collections];
  const current = options.find((o) => o.id === selected) ?? options[0];

  return (
    <>
      <div className="w-full px-5 md:px-12 lg:px-16">
        <nav aria-label="Resource collections" className="mx-auto max-w-6xl border-b border-t border-b-[#1a1816]/15 border-t-[#1a1816]/70">
          <ul className="flex flex-wrap gap-x-6 py-1 md:gap-x-12 md:py-2">
            {options.map((option) => {
              const isSelected = option.id === current.id;
              return (
                <li key={option.id}>
                  <a
                    href={`#${option.id === ALL ? LIBRARY_ID : option.id}`}
                    role={enhanced ? "button" : undefined}
                    aria-pressed={enhanced ? isSelected : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onSelect(option.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== " ") return;
                      event.preventDefault();
                      onSelect(option.id);
                    }}
                    className={`inline-flex items-baseline gap-2 border-b-2 py-2.5 font-serif text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f] md:text-lg ${
                      isSelected
                        ? "border-[#6b1f1f] text-[#6b1f1f]"
                        : "border-transparent text-[#1a1816]/70 hover:border-[#1a1816]/25 hover:text-[#1a1816]"
                    }`}
                  >
                    {option.title} <span className="font-sans text-xs">({option.count})</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <p aria-live="polite" className="sr-only">
        {enhanced ? `Showing ${current.title}: ${current.count} ${current.count === 1 ? "resource" : "resources"}` : ""}
      </p>

      <section id={LIBRARY_ID} className="w-full scroll-mt-24 px-5 pb-20 pt-9 md:px-12 md:pb-32 md:pt-14 lg:px-16">
        <div className="mx-auto max-w-6xl">
          {collections.map((c) => (
            <ResourceCollection key={c.id} id={c.id} title={c.title} hidden={current.id !== ALL && current.id !== c.id}>
              {c.content}
            </ResourceCollection>
          ))}
          {current.id === ALL && note}
        </div>
      </section>
    </>
  );
}
