"use client";

import { useState, useSyncExternalStore } from "react";
import ResourceCollection from "./ResourceCollection";
import styles from "./resources2027.module.css";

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
      <div className={styles.filterFrame}>
        <nav aria-label="Resource collections" className={styles.filters}>
          <ul className={styles.filterList}>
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
                    className={styles.filter}
                    data-current={isSelected || undefined}
                  >
                    {option.id === "interactive-tools" ? <><span className={styles.qualifier}>Interactive </span>Tools</> : option.id === "worksheets-and-templates" ? <>Worksheets<span className={styles.qualifier}> &amp; Templates</span></> : option.title} <span className={styles.count}>({option.count})</span>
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

      <section id={LIBRARY_ID} className={styles.list}>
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
