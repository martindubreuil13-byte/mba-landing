import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import { CASES, SHORT } from "./caseData";
import { CaseFork } from "./CaseArt";
import { CaseIndexLink, CaseIndexRestore } from "./CaseLink";
import styles from "./cases2027.module.css";

export default function CasesPage(){
  return <>
    <PageStructuredData name="Business Architecture Cases" description="Anonymized cases showing how evidence and business architecture can kill, find, validate, evolve or create an opportunity." path="/cases"/>
    <Navigation/>
    <div className="h-16"/>
    <main className={styles.caseBody}>
      <CaseIndexRestore/>
      <section className={styles.indexOpening} aria-labelledby="cases-heading">
        <header className={styles.indexHeading}>
          <p className={styles.kicker}>Case studies</p>
          <h1 id="cases-heading">Not every good outcome ends <strong>with a business.</strong></h1>
        </header>
        <CaseFork/>
        <div className={styles.caseChoices}>
          {CASES.map(item=><CaseIndexLink key={item.slug} href={`/cases/${item.slug}`} className={styles.choice}>
            <span className={styles.number}>{item.number}</span>
            <span><h2>{item.outcome[0]+item.outcome.slice(1).toLowerCase()}.</h2><p>{SHORT[item.slug]}</p></span>
            <ArrowRight aria-hidden="true" size={22} strokeWidth={1.5}/>
          </CaseIndexLink>)}
          <Link href="/lets-talk" className={styles.indexTalk}>Let’s talk about your idea <ArrowRight aria-hidden="true" size={17}/></Link>
        </div>
        <p className={styles.indexDisclosure}>Real cases. Details anonymized for privacy.</p>
      </section>
      <section className={styles.context} aria-labelledby="case-context">
        <h2 id="case-context">Five situations.<br/><strong>Five different answers.</strong></h2>
        <div><p>Sometimes the right business gets built.</p><p>Sometimes it changes.</p><p>Sometimes we discover a different opportunity.</p><p>And sometimes the smartest thing we do is kill it.</p></div>
        <div><p>These are real cases. Real businesses. Real decisions. Real work.</p><p>Some required pre-architecture. Some business architecture. Some execution.</p><p>Details have been anonymized and, where necessary, simplified to protect confidentiality.</p><p>Same architect. Different situations. Different answers.</p></div>
      </section>
      <div className={styles.summaries}>
        {CASES.map(item=><section key={item.slug} className={styles.summary} aria-labelledby={`summary-${item.number}`}>
          <header><p className={styles.kicker}>Case / {item.number}</p><h2 id={`summary-${item.number}`}>{item.outcome[0]+item.outcome.slice(1).toLowerCase()}.</h2></header>
          <div><dl><dt>Situation</dt><dd>{item.situation}</dd><dt>The Tension</dt><dd>{item.tension}</dd><dt>Discovery</dt><dd>{item.discovery}</dd></dl>
          <p className={styles.keyline}>{item.keyline}</p><CaseIndexLink className={styles.summaryLink} href={`/cases/${item.slug}`}>Read the case <ArrowRight size={17} aria-hidden="true"/></CaseIndexLink></div>
        </section>)}
      </div>
      <section className={styles.closing} aria-labelledby="case-closing">
        <h2 id="case-closing">The answer isn’t always yes.<br/><strong>That’s the point.</strong></h2>
        <div><p>Ideas don’t need someone to agree with them.</p><p>They need someone willing to find out what reality thinks.</p><p>Build it. Change it. Find something better. Or walk away before the mistake gets expensive.</p></div>
        <h3>You have an idea. Let’s find out what it can become.</h3><Link href="/lets-talk" className={styles.readCase}>Let’s talk <ArrowRight aria-hidden="true" size={22}/></Link>
      </section>
    </main>
  </>;
}
