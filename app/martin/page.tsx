import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { DISCIPLINE_SUMMARY, IDENTITY_STATEMENT, WHO_HE_WORKS_WITH, LINKEDIN_URL, SUBSTACK_URL, PRINCIPAL_ROLE } from "@/app/lib/identity";
import { PRINCIPAL_NAME, SITE_URL } from "@/app/lib/seo";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import StoryFrame from "./StoryFrame";
import { ReadLink, StoryGesture, StoryReturn } from "./StoryGesture";
import styles from "./story.module.css";

export default function MartinPage() {
  return <StoryFrame>
    <StoryReturn />
    <PageStructuredData name={`${PRINCIPAL_NAME}, ${PRINCIPAL_ROLE}`} description={IDENTITY_STATEMENT} path="/martin" pageType="ProfilePage" mainEntityId={`${SITE_URL}/#martin`} />
    <section className={`${styles.dark} ${styles.opening}`} aria-labelledby="story-title">
      <p className={styles.eyebrow}>My Story</p>
      <h1 id="story-title">A Business Architect should probably have <strong>built a few things.</strong></h1>
      <div className={styles.rule} aria-hidden="true"/>
      <p className={styles.openingText}>I’m Martin Dubreuil. I hold an MBA, I’m a certified business coach, and I’ve spent more than 20 years leading teams and developing businesses across different industries. I’ve lived and worked in ten countries.</p>
      <div className={styles.scrollCue} aria-hidden="true"><ArrowDown size={16}/> Scroll</div>
    </section>
    <section className={styles.history} aria-labelledby="businesses">
      <div className={styles.historyCopy}>
        <p>About a decade ago, I started building businesses of my own.</p>
        <p>Some succeeded. Some failed. I learned from both. I preferred the ones that succeeded.</p>
        <h2 id="businesses">Today, I run five <strong>small businesses.</strong></h2>
      </div>
      <div className={styles.photo}>
        <div className={styles.portrait}>
          {/* Exact approved square portrait, intentionally unaltered and unoptimized. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/story/martin-reflective.jpg" alt="Martin Dubreuil looking away thoughtfully" width="1254" height="1254" loading="lazy" />
        </div>
        <div className={styles.social}>
          <a href={SUBSTACK_URL}>Substack <ArrowUpRight size={17} aria-hidden="true"/></a>
          <a href={LINKEDIN_URL}>LinkedIn <ArrowUpRight size={17} aria-hidden="true"/></a>
        </div>
      </div>
      <p className={styles.coffee}>So when you ask me whether an idea is worth your time, your money and the next six months of your life, there’s a good chance I asked myself the same question over coffee this morning.</p>
    </section>
    <section className={styles.blue} aria-labelledby="ideas">
      <p>That’s where our work together starts.</p>
      <p>You might be building your first startup. You might be leaving corporate and wondering how to turn twenty years of expertise into a consulting practice. Or you might own a small or mid-sized company and see a better way to run it.</p>
      <h2 id="ideas">An idea can start a business. <strong>It can also change the one you already have.</strong></h2>
      <div className={styles.rule} aria-hidden="true"/>
    </section>
    <section className={styles.practice} aria-labelledby="architecture">
      <p>Sometimes the idea is sound. We need to figure out how to sell it. Sometimes a small change makes all the difference. And sometimes the smartest decision we can make is to stop.</p>
      <p>When it’s worth building, I work alongside you. We shape the offer, test it with customers and build what it takes to deliver it.</p>
      <h2 id="architecture">That’s what I mean by business architecture.</h2>
    </section>
    <section className={`${styles.dark} ${styles.signoff}`} aria-labelledby="signature">
      <div>
        <h2 id="signature"><b>Make it exist.</b><br/><strong>Then make it evolve.</strong></h2>
        <Link className={styles.talk} href="/lets-talk">Let’s talk. <ArrowUpRight size={22} aria-hidden="true"/></Link>
        <ReadLink />
      </div>
      <StoryGesture />
    </section>
    <section className={styles.glance} aria-labelledby="martin-at-a-glance">
      <p className={styles.eyebrow}>At a glance</p>
      <h2 id="martin-at-a-glance">{IDENTITY_STATEMENT}</h2>
      <p>{DISCIPLINE_SUMMARY}</p><p>{WHO_HE_WORKS_WITH}</p>
      <p>He writes about business architecture, entrepreneurship and artificial intelligence in business, and has published books on business architecture, AI and business development.</p>
      <div className={styles.glanceLinks}>
        <Link href="/knowledge">Questions &amp; essays →</Link><Link href="/publications">Books →</Link>
        <Link href="/work">Ways to work together →</Link><Link href="/cases">Explore the cases →</Link>
      </div>
    </section>
  </StoryFrame>;
}
