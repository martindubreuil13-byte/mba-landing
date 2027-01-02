"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./workEditorial.module.css";

/** One illustrative conversation, not a client story. The three order steps are
 * a conceptual walkthrough, not performance figures or claimed results. */
const STEPS = [
  {name:"The quote",detail:"You price the job for one round of revisions."},
  {name:"The extra work",detail:"The customer asks for three. You absorb the extra two."},
  {name:"The margin",detail:"What did you earn once you counted those hours?"},
] as const;

export default function WorkEditorial(){
  const root=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!root.current||!window.IntersectionObserver||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const nodes=[...root.current.querySelectorAll<HTMLElement>("[data-reveal]")];
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.setAttribute("data-shown","true");
        observer.unobserve(entry.target);
      }
    },{rootMargin:"0px 0px 0px 0px",threshold:0});
    for(const node of nodes){
      // Rendering remains complete by default. Only below-screen scenes are
      // armed, avoiding an initial flash, back-navigation jump or hidden copy.
      if(node.getBoundingClientRect().top>window.innerHeight+16){
        node.setAttribute("data-armed","true");
        observer.observe(node);
      }
    }
    return()=>{observer.disconnect();nodes.forEach(node=>{node.removeAttribute("data-armed");node.removeAttribute("data-shown");});};
  },[]);
  return <section ref={root} aria-labelledby="why-heading" className={styles.section}>
    <header>
      <p className={styles.kicker}>How I work</p>
      <h2 id="why-heading">Why work with a<br/><strong>Business Architect?</strong></h2>
    </header>
    <div className={styles.exchange} data-reveal>
      <div className={styles.request}>
        <p className={styles.kicker}>Say you tell me</p>
        <p className={styles.quote}>“We need more customers.”</p>
      </div>
      <div className={styles.reply}>
        <p className={styles.kicker}>My reply</p>
        <p className={styles.replyText}>“If I sent you ten more tomorrow, would you make more money or just work longer hours?”</p>
      </div>
    </div>
    <div className={styles.order} data-reveal>
      <p className={styles.orderTitle}>Let’s take one order apart.</p>
      <div className={styles.anatomy}>
        <svg className={styles.lineDesktop} viewBox="0 0 600 42" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none">
          {Array.from({length:5},(_,i)=><path key={i} d={`M0 21 C55 ${21+5*(i-2)} 105 ${21-5*(i-2)} 150 21 C205 ${21+6*(i-2)} 255 ${21-6*(i-2)} 300 21 C355 ${21+5*(i-2)} 405 ${21-5*(i-2)} 450 21 C500 ${21+3*(i-2)} 555 21 600 21`} stroke="currentColor" opacity={.65+.06*i} strokeWidth=".85" pathLength={1} style={{"--line-delay":`${i*40}ms`} as React.CSSProperties}/>)}
        </svg>
        <svg className={styles.lineMobile} viewBox="0 0 45 300" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none">
          {Array.from({length:5},(_,i)=><path key={i} d={`M22.5 0 C${22.5+4*(i-2)} 25 ${22.5-4*(i-2)} 75 22.5 100 C${22.5+5*(i-2)} 125 ${22.5-5*(i-2)} 175 22.5 200 C${22.5+4*(i-2)} 225 ${22.5-4*(i-2)} 275 22.5 300`} stroke="currentColor" opacity={.62+.06*i} strokeWidth=".85" pathLength={1} style={{"--line-delay":`${i*40}ms`} as React.CSSProperties}/>)}
        </svg>
        <ol>
          {STEPS.map((step,i)=><li key={step.name}><span className={styles.node} aria-hidden="true"><i>{String(i+1).padStart(2,"0")}</i></span><span className={styles.stepCopy}><b>{step.name}</b><small>{step.detail}</small></span></li>)}
        </ol>
      </div>
      <p className={styles.nextStep}><span>Before you buy another ad,</span> let’s quote the next job with one revision included and a price for each extra round.</p>
    </div>
    <div className={styles.closing} data-reveal>
      <p className={styles.signature}>That is business architecture.</p>
      <div><p>We’ve just changed what you sell, how you price it and how you deliver it.</p>
      <p>I coach you through the decisions. It’s your business; you make the calls. Where it helps, I work alongside you as agreed in writing. <strong>Design and implementation are separate engagements.</strong></p>
      <Link href="/answers/what-is-business-architecture" className={styles.definition}>What is business architecture? <ArrowRight aria-hidden="true" size={18}/></Link></div>
    </div>
  </section>;
}
