"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { useReady } from "./useReady";
import styles from "./thinking2027.module.css";

const FIRST=5;

/** Keep every actual canonical essay link in the document, with the established
 * mobile show-all control and complete server-readable no-script archive. */
export default function ThinkingArchive(){
  const ready=useReady();
  const [expanded,setExpanded]=useState(false);
  return <>
    <div className={styles.archiveListHead}><p>Essays <span aria-hidden="true">/</span> {THINKING_ARTICLES.length}</p><a href="#thinking">Latest essay ↑</a></div>
    <ol id="thinking-index" className={styles.essayList}>
      {THINKING_ARTICLES.map((piece,i)=><li key={piece.href} data-more={i>=FIRST&&!expanded||undefined}>
        <Link href={piece.href} prefetch={false} className={styles.essayRow}>
          <span className={styles.issue}>{piece.number}</span>
          <span><span className={styles.date}>{i===0&&<>Leading here <span aria-hidden="true">·</span> </>}{piece.date} <span aria-hidden="true">·</span> {piece.category}</span><span className={styles.essayTitle}>{piece.title}</span></span>
          <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5}/>
        </Link>
      </li>)}
    </ol>
    {THINKING_ARTICLES.length>FIRST&&<button type="button" data-expander disabled={!ready} aria-expanded={expanded} aria-controls="thinking-index" className={styles.showAll} onClick={()=>setExpanded(!expanded)}>{expanded?"Show fewer":`Show all ${THINKING_ARTICLES.length} essays`}</button>}
    <noscript><style>{`[data-more]{display:list-item!important}[data-expander]{display:none!important}`}</style></noscript>
  </>;
}
