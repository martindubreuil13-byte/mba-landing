import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { THINKING_ARTICLES } from "@/app/lib/knowledge/thinking";
import { PRINCIPAL_NAME } from "@/app/lib/seo";
import ThinkingArchive from "./ThinkingArchive";
import { ArchiveBook, ThinkingQuotes } from "./ThinkingArt";
import styles from "./thinking2027.module.css";

/** Exact two opening sentences from the published Essay 015, plus an editorial
 * deck (not a quote). Keyed to the canonical route, never to a fixed lead number.
 * A new lead defaults to its real title/standfirst without fabricated quotation. */
const EXTRACTS:Record<string,{lines:[string,string];deck:string}>={
  "/thinking/customer-architecture-intelligent-simplicity":{
    lines:["I built the first version in a day.","Then I spent a week making it simpler."],
    deck:"What a small resort in Thailand taught me about building software people actually use.",
  },
};

export default function ThinkingSpread(){
  const feature=THINKING_ARTICLES[0],extract=EXTRACTS[feature.href];
  return <>
    <section id="thinking" aria-labelledby="thinking-heading" className={styles.lead}>
      <div className={styles.top}>
        <Link href="/knowledge" className={styles.back}><ArrowLeft aria-hidden="true" size={19}/> Knowledge Hub</Link>
        <a href="#thinking-index" className={styles.all}>All essays <ArrowDown aria-hidden="true" size={17}/></a>
      </div>
      <header className={styles.masthead}>
        <h1 id="thinking-heading">Thinking.</h1><p>{PRINCIPAL_NAME}</p>
        <div className={styles.mobileQuotes}><ThinkingQuotes/></div>
      </header>
      <article aria-label={feature.title} className={styles.feature}>
        <div className={styles.issueBar}><p>Essay <span aria-hidden="true"> / </span> {feature.number}<span className={styles.mobileCategory}> / {feature.category}</span></p><span>{feature.date}</span></div>
        <div className={styles.featureGrid}>
          <div className={styles.featureArt}><ThinkingQuotes/><span>{feature.category}</span></div>
          <div className={styles.featureCopy}>
            {extract?<blockquote className={styles.extract}><p>{extract.lines[0]} <strong>{extract.lines[1]}</strong></p></blockquote>:<h2 className={styles.extract}>{feature.title}</h2>}
            <p className={styles.deck}>{extract?.deck??feature.standfirst}</p>
            <p className={styles.mobileAuthor}>{PRINCIPAL_NAME}</p>
            <Link href={feature.href} className={styles.read} aria-label={`Read the essay: ${feature.title}`}>Read the essay <ArrowRight aria-hidden="true" size={23} strokeWidth={1.6}/></Link>
          </div>
        </div>
      </article>
    </section>
    <section className={styles.archive} aria-labelledby="essay-heading">
      <header className={styles.archiveCover}>
        <p className={styles.kicker}>Thinking</p>
        <h2 id="essay-heading">All essays.</h2>
        <p className={styles.newest}>Newest first</p>
        <ArchiveBook/>
        <div className={styles.ask}><p>See it differently?</p><a href="#ask" data-ask="perspective">Tell me why <ArrowRight aria-hidden="true" size={17}/></a></div>
      </header>
      <div className={styles.archiveContent}>
        <ThinkingArchive/>
        <p className={styles.askMobile}>Have a different perspective or a question? <a href="#ask" data-ask="perspective">Tell me why <ArrowRight aria-hidden="true" size={17}/></a></p>
      </div>
    </section>
  </>;
}
