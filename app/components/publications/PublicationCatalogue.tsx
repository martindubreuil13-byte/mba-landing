"use client";

import { useState } from "react";
import { useReady } from "@/app/components/knowledge/useReady";
import Link from "next/link";
import type { PublicPublication } from "@/app/lib/publications/types";
import PublicationCover from "./PublicationCover";
import RetailerLinks from "./RetailerLinks";
import { availabilityLabel, paragraphs } from "./format";
import styles from "./publications2027.module.css";

/**
 * All published entries and their direct destinations are rendered on the server.
 * Enhancement adds a shelf selector, never limits the data or changes the order.
 * With JavaScript off the full reading list (including cover links) stays visible.
 */
export default function PublicationCatalogue({ publications }: { publications: PublicPublication[] }) {
  const [selected, setSelected] = useState(publications[0]?.slug ?? "");
  const ready = useReady();
  const active = publications.find(p => p.slug === selected)?.slug ?? publications[0]?.slug;
  return (
    <div className={styles.catalogue} data-enhanced={ready || undefined}>
      <div className={styles.shelf} aria-label="Choose a book">
        <div className={styles.covers} data-many={publications.length > 3 || undefined}>
          {publications.map((p,i) => (
            <button key={p.slug} type="button" aria-pressed={p.slug===active} aria-label={`Show ${p.title}`} aria-controls={`publication-${p.slug}`} className={styles.book} onClick={() => setSelected(p.slug)}>
              <span className={styles.cover}>
                {p.cover ? <PublicationCover cover={p.cover} priority={i===0} sizes="(min-width: 1000px) 18vw, 36vw"/> : <span className={styles.noCover}>{p.title}</span>}
              </span>
              <span className={styles.number}>{String(i+1).padStart(2,"0")}</span>
              <span className={styles.coverName}>{p.title}</span>
            </button>
          ))}
        </div>
        <p className={styles.instruction}>Choose a cover to explore the book.</p>
      </div>
      <ol className={styles.descriptions} aria-label="Publications">
        {publications.map((p,i) => (
          <li key={p.slug} id={`publication-${p.slug}`} className={styles.detail} data-selected={p.slug===active || undefined} hidden={ready && p.slug!==active}>
            <Link href={`/publications/${p.slug}`} className={styles.fallbackCover} aria-label={`${p.title}: view the publication`}>
              {p.cover ? <PublicationCover cover={p.cover} sizes="(min-width: 801px) 22vw, 40vw"/> : p.title}
            </Link>
            <div className={styles.copy}>
              <p className={styles.label}>Book <span aria-hidden="true"> / </span> {String(i+1).padStart(2,"0")} <span className={styles.availability}>{availabilityLabel(p.availability)}</span></p>
              <h2><Link href={`/publications/${p.slug}`}>{p.title}</Link></h2>
              {p.subtitle && <p className={styles.subtitle}>{p.subtitle}</p>}
              <p className={styles.author}>By {p.author}</p>
              <div className={styles.introduction}>{paragraphs(p.introduction).map((text,j)=><p key={j}>{text}</p>)}</div>
              <Link href={`/publications/${p.slug}`} className={styles.detailLink}>About the publication <span aria-hidden="true">→</span></Link>
              {publications.length===1 && p.retailers.length>0 && <div className={styles.retailers}><RetailerLinks retailers={p.retailers} label={p.availability === "available" ? "Where to find it" : "Links"}/></div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
