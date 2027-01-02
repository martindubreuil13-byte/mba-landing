import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { IDENTITY_STATEMENT, PRINCIPAL_ROLE } from "@/app/lib/identity";
import { PRINCIPAL_NAME, SITE_URL } from "@/app/lib/seo";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import StoryFrame from "./StoryFrame";
import { PortraitTrace, ReadLink, StoryGesture, StoryReturn, StoryJourneyMotion } from "./StoryGesture";
import styles from "./story.module.css";

export default function MartinPage() {
  return <StoryFrame>
    <StoryReturn />
    <PageStructuredData name={`${PRINCIPAL_NAME}, ${PRINCIPAL_ROLE}`} description={IDENTITY_STATEMENT} path="/martin" pageType="ProfilePage" mainEntityId={`${SITE_URL}/#martin`} />
    <section className={`${styles.dark} ${styles.opening}`} aria-labelledby="story-title">
      <div className={styles.openingCopy}>
        <p className={styles.eyebrow}>My Story</p>
        <h1 id="story-title">A Business Architect should probably have <strong>built a few things.</strong></h1>
        <div className={styles.rule} aria-hidden="true"/>
      </div>
      <div className={styles.photo}>
        <PortraitTrace />
        <div className={styles.portrait}>
          {/* Exact approved reflective portrait, intentionally unaltered. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/story/martin-reflective.jpg" alt="Martin Dubreuil looking away thoughtfully" width="1254" height="1254" fetchPriority="high" />
        </div>
      </div>
      <div className={styles.scrollCue} aria-hidden="true"><ArrowDown size={16}/> Scroll</div>
    </section>
    <div className={styles.journey} data-story-journey>
      <StoryJourneyMotion />
      <svg className={styles.journeySeam} aria-hidden="true" viewBox="0 0 1000 76" preserveAspectRatio="none" fill="none">
        <path d="M 790 0 C 730 8 650 10 530 14 S 82 11 36 76" vectorEffect="non-scaling-stroke" />
        <path d="M 800 0 C 735 16 655 15 535 18 S 86 15 40 76" vectorEffect="non-scaling-stroke" />
      </svg>
    <section className={styles.history} aria-labelledby="businesses">
      <div className={styles.historyCopy}>
        <div className={styles.chapter} data-journey-reveal>
          <div className={styles.chapterNumber} aria-hidden="true"><span>05</span><small>Businesses</small></div>
          <div>
        <h2 id="businesses">Today, I run five <strong>small businesses.</strong></h2>
        <p>About a decade ago, I started building businesses of my own. Some succeeded. Some failed. I learned from both. I preferred the ones that succeeded.</p>
          </div>
        </div>
        <div className={styles.chapter} data-journey-reveal>
          <div className={styles.chapterNumber} aria-hidden="true"><span>20+</span><small>Years</small><span>10</span><small>Countries</small></div>
          <div>
        <p>I’m Martin Dubreuil, a Business Architect and certified business coach specializing in entrepreneurship and AI-enabled businesses. I hold an MBA, and I’ve spent more than 20 years leading teams and developing businesses across different industries. I’ve lived and worked in ten countries.</p>
        <p>I’ve published books on business architecture, AI and business development.</p>
          </div>
        </div>
      </div>
      <p className={styles.coffee} data-journey-reveal>So when you ask me whether an idea is worth your time, your money and the next six months of your life, there’s a good chance I asked myself the same question over coffee this morning.</p>
    </section>
    <section className={styles.blue} aria-labelledby="ideas">
      <p data-journey-reveal>That’s where our work together starts.</p>
      <p data-journey-reveal>You might be building your first startup. You might be leaving corporate and wondering how to turn twenty years of expertise into a consulting practice. Or you might own a small or mid-sized company and see a better way to run it.</p>
      <h2 id="ideas" data-journey-reveal>An idea can start a business. <strong>It can also change the one you already have.</strong></h2>
      <div className={styles.rule} aria-hidden="true"/>
    </section>
    <section className={styles.practice} aria-labelledby="architecture">
      <p data-journey-reveal>Sometimes the idea is sound. We need to figure out how to sell it. Sometimes a small change makes all the difference. And sometimes the smartest decision we can make is to stop.</p>
      <p data-journey-reveal>When it’s worth building, I work alongside you. We shape the offer, test it with customers and build what it takes to deliver it.</p>
      <h2 id="architecture" data-journey-reveal>That’s what I mean by business architecture.</h2>
      <nav className={styles.storyLinks} aria-label="Explore my work">
        <Link href="/work">Ways to work together <ArrowUpRight size={15} aria-hidden="true"/></Link>
        <Link href="/cases">Explore the cases <ArrowUpRight size={15} aria-hidden="true"/></Link>
        <Link href="/publications">My books <ArrowUpRight size={15} aria-hidden="true"/></Link>
        <Link href="/knowledge">Questions &amp; essays <ArrowUpRight size={15} aria-hidden="true"/></Link>
      </nav>
    </section>
    </div>
    <section className={`${styles.dark} ${styles.signoff}`} aria-labelledby="signature">
      <div>
        <h2 id="signature"><b>Make it exist.</b><br/><strong>Then make it evolve.</strong></h2>
        <Link className={styles.talk} href="/lets-talk">Let’s talk. <ArrowUpRight size={22} aria-hidden="true"/></Link>
        <ReadLink />
      </div>
      <StoryGesture />
    </section>
  </StoryFrame>;
}
