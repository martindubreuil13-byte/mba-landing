import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CASES, type CaseSlug } from "./caseData";
import { DecisionMark } from "./CaseArt";
import styles from "./cases2027.module.css";

/** The presentation only re-sequences existing case facts and approved decisions.
 * The original case bodies remain at the same routes below this section. */
const OPENERS:Record<CaseSlug,{headline:string;accent?:string;lines:string[];note?:string}> = {
  "kill-it":{headline:"It worked in the US. Would it work in Asia?",lines:["A proven American business model.","A large Asian organization considering replication.","Significant investment ready to deploy."],note:"Over approximately six months, the opportunity was examined from multiple angles. The recommendation was not to proceed with the proposed replication."},
  "find-it":{headline:"The most interesting market",accent:"wasn’t the obvious one.",lines:["A large Asian retailer was examining international expansion opportunities across Southeast Asia.","Several markets were obvious candidates.","One market had received considerably less attention.","Initial analysis suggested it deserved another look."],note:"An initially overlooked market became a credible expansion opportunity supported by evidence."},
  "validate-it":{headline:"He wanted to import a product. The obvious question was: How?",accent:"We started with a different one: Should he?",lines:["The idea survived validation. The economics supported a business. The architecture was developed."]},
  "evolve-it":{headline:"The idea wasn’t necessarily too big.",accent:"The first move was.",lines:["The first route failed. The lesson was not that the vision was wrong, but that the first move was.","The ambition survived. The architecture changed. A narrower first business emerged that could move toward the larger vision."]},
  "create-it":{headline:"We killed the property.",accent:"Not the business.",lines:["There was no business idea.","Just an asset.","And the ambition to build something."],note:"The property was rejected. But the business concept was not. The investigation had separated the opportunity from the original asset."},
};

export default function CaseOpening({slug}:{slug:CaseSlug}){
  const item=CASES.find(c=>c.slug===slug)!;
  const copy=OPENERS[slug];
  return <section className={styles.caseOpening} data-case={slug} aria-labelledby="case-title">
    <Link href="/cases" className={styles.allCases}><ArrowLeft aria-hidden="true" size={21}/> All cases</Link>
    <div className={styles.caseGrid}>
      <div className={styles.caseHeading}><p className={styles.kicker}>Case <span aria-hidden="true"> / </span> {item.number}</p><h1 id="case-title">{item.outcome[0]+item.outcome.slice(1).toLowerCase()}.</h1><DecisionMark slug={slug}/><p className={styles.disclosure}>Details have been anonymized and, where necessary, simplified to protect confidentiality.</p></div>
      <div className={styles.caseDecision}>
        <h2>{copy.headline}{copy.accent&&<> <strong>{copy.accent}</strong></>}</h2>
        {slug==="kill-it"&&<div className={styles.metric}><strong>US$10–20 million</strong><p>The estimated cost of the proof-of-concept and pilot phase.</p></div>}
        <div className={styles.caseNarrative}>{copy.lines.map(line=><p key={line}>{line}</p>)}{copy.note&&<p>{copy.note}</p>}</div>
        <a className={styles.readCase} href="#case-body">Read the full case <ArrowRight aria-hidden="true" size={23} strokeWidth={1.5}/></a>
      </div>
    </div>
  </section>;
}
