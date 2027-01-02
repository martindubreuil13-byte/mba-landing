"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, Minus } from "lucide-react";
import { ANSWERS } from "@/app/lib/knowledge/answers";
import { STATIC_DISCOVERY_RECORDS } from "@/app/lib/pick-my-brain/content";
import { useReady } from "./useReady";
import AnswersArt from "./AnswersArt";
import styles from "./answers2027.module.css";

const FIRST=5;
const items=ANSWERS.map(answer=>({...answer,summary:STATIC_DISCOVERY_RECORDS.find(record=>record.href===answer.href)?.description}));

/** The live list is the source of every title, date, number and destination.
 * Keep a separate article link from the optional inline overview control. */
export default function QuestionsIndex(){
  const [open,setOpen]=useState<string|null>(null);
  const [showAll,setShowAll]=useState(false);
  const ready=useReady();
  const active=items.find(item=>item.number===open);
  return <section id="questions" className={styles.indexPage} aria-labelledby="questions-heading">
    <header className={styles.leaf}>
      <Link href="/knowledge" className={styles.back}><ArrowLeft aria-hidden="true" size={18}/> Knowledge Hub</Link>
      <div className={styles.heading}>
        <h1 id="questions-heading">Questions<br/><strong>&amp; Answers.</strong></h1>
        <AnswersArt expanded={Boolean(active)}/>
      </div>
      <div className={styles.desktopAsk}>
        <p>Don’t see your question?</p>
        <a href="#ask">Ask me privately <ArrowRight aria-hidden="true" size={17}/></a>
      </div>
    </header>
    <div className={styles.archive}>
      <div className={styles.archiveBar}>
        <p><span className={styles.allLabel}>All questions <span aria-hidden="true"> / </span></span><span>{items.length}<span className={styles.mobileNoun}> questions</span></span></p>
        <span className={styles.newest}>Newest first</span>
        <a className={styles.mobileAsk} href="#ask">Ask me privately <ArrowUpRight aria-hidden="true" size={18}/></a>
      </div>
      <ol id="question-index" className={styles.list}>
        {items.map((item,index)=>{
          const expanded=open===item.number;
          return <li key={item.href} className={styles.row} data-expanded={expanded} data-more={index>=FIRST&&!showAll||undefined}>
            <article>
              <div className={styles.rowHead}>
                <span className={styles.number}>{item.number}</span>
                <div className={styles.title}>
                  <h2><Link href={item.href} prefetch={false}>{item.title}</Link></h2>
                  {!index&&<p className={styles.latest}>Latest · {item.date}</p>}
                </div>
                {item.summary?<button type="button" disabled={!ready} aria-label={`${expanded?"Close":"Open"} overview: ${item.title}`} aria-expanded={expanded} aria-controls={`overview-${item.number}`} onClick={()=>setOpen(expanded?null:item.number)} className={styles.toggle}>{expanded?<Minus aria-hidden="true"/>:<Plus aria-hidden="true"/>}</button>:<Link href={item.href} aria-label={`Read the full answer: ${item.title}`} className={styles.toggle}><ArrowRight aria-hidden="true" size={20}/></Link>}
              </div>
              {item.summary&&<div id={`overview-${item.number}`} hidden={!expanded} className={styles.overview}>
                <div className={styles.overviewMeta}><span>Overview</span><span>{item.date}</span></div>
                <p>{item.summary}</p>
                {expanded&&<Link href={item.href} aria-label={`Read the full answer: ${item.title}`}>Read the full answer <ArrowRight aria-hidden="true" size={17}/></Link>}
              </div>}
            </article>
          </li>;
        })}
      </ol>
      {items.length>FIRST&&<button type="button" data-expander disabled={!ready} aria-controls="question-index" aria-expanded={showAll} className={styles.showAll} onClick={()=>setShowAll(!showAll)}>{showAll?"Show fewer":`Show all ${items.length} questions`}</button>}
      <p className={styles.closing}>Have a different question? <a href="#ask">Ask me privately <ArrowRight aria-hidden="true" size={17}/></a></p>
      <noscript><style>{`[data-more]{display:list-item!important}[data-expander]{display:none!important}`}</style></noscript>
    </div>
  </section>;
}
