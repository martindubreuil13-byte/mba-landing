import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Brain } from "lucide-react";
import { createPageMetadata } from "@/app/lib/seo";
import { LINKEDIN_URL } from "@/app/lib/identity";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import StoryFrame from "../StoryFrame";
import { ReaderThreads } from "../StoryGesture";
import styles from "../story.module.css";

const title="See how I think";
const description="Explore Martin Dubreuil’s Thinking & Answers, Substack articles and personal LinkedIn profile.";
export const metadata = createPageMetadata({title,description,path:"/martin/read"});

export default function ReaderPage() {
  return <StoryFrame>
    <PageStructuredData name={title} description={description} path="/martin/read" />
    <section className={`${styles.dark} ${styles.reader}`} aria-labelledby="reader-title">
      <Link href="/martin" className={styles.back}><ArrowLeft size={21} aria-hidden="true"/> My Story</Link>
      <div className={styles.readerGrid}>
        <h1 id="reader-title">See how<br/><strong>I think.</strong></h1>
        <ReaderThreads />
        <div className={styles.destinations}>
          <Link href="/knowledge" className={styles.destination}>
            <Brain aria-hidden="true" size={38}/><span><b>Thinking &amp; Answers</b><small>Real business questions. My take.</small></span><ArrowRight size={24} aria-hidden="true"/>
          </Link>
          <a href="https://dubreuil.substack.com/archive" className={styles.destination}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><path d="M1.5 0H22.5V2.7H1.5Z M1.5 5H22.5V7.7H1.5Z M1.5 10.1H22.5V24L12 18.1L1.5 24Z"/></svg>
            <span><b>Substack</b><small>The stories behind the work.</small></span><ArrowUpRight size={24} aria-hidden="true"/>
          </a>
          <a href={LINKEDIN_URL} className={styles.destination}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><path d="M2 0H22A2 2 0 0 1 24 2V22A2 2 0 0 1 22 24H2A2 2 0 0 1 0 22V2A2 2 0 0 1 2 0ZM4 9V20H7V9ZM5.5 3.5A1.75 1.75 0 1 0 5.5 7A1.75 1.75 0 1 0 5.5 3.5ZM10 9V20H13V14C13 10.5 17 10.5 17 14V20H20V13C20 8 15 7.5 13 10V9Z" fillRule="evenodd"/></svg>
            <span><b>LinkedIn</b><small>Personal profile · Short posts. Occasional rants.</small></span><ArrowUpRight size={24} aria-hidden="true"/>
          </a>
        </div>
      </div>
    </section>
  </StoryFrame>;
}
