"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PROGRAMS, formatPrice, hashFor, programPath, type ServiceProgram } from "@/app/lib/service-programs/catalog";
import { chooseProgram } from "@/app/components/service-programs/ProgramSlider";
import WorkCompass from "./WorkCompass";
import styles from "./work.module.css";

const PATHWAYS = [
  {id:"start", title:"I want to start my own thing.", lead:"What would", emphasis:"fit you?", angle:-48, slugs:["architecting-the-entrepreneur","discovering-business-opportunities"]},
  {id:"idea", title:"I have a business idea.", lead:"What’s your", emphasis:"next move?", angle:0, slugs:["pre-architecture","lean-business-architecture","business-architecture","business-activation"]},
  {id:"business", title:"I already run a business.", lead:"What needs", emphasis:"to change?", angle:48, slugs:["business-evolution","business-re-architecture"]},
] as const;
type PathwayId=typeof PATHWAYS[number]["id"];
// Approved suggestion wording only; catalog remains sole source for actual names, prices, scope and destinations.
const QUESTIONS:Record<string,string>={
  "architecting-the-entrepreneur":"Would working for myself actually suit me?",
  "discovering-business-opportunities":"I’m ready. What business could I start?",
  "pre-architecture":"Is this worth risking my money on?",
  "lean-business-architecture":"Can I test a simple offer quickly?",
  "business-architecture":"How will all the pieces work together?",
  "business-activation":"I have a plan. Can we build it together?",
  "business-evolution":"Something isn’t working. I need to find out why.",
  "business-re-architecture":"I need to change how my business works.",
};
function pathwayPrograms(slugs:readonly string[]){
  return PROGRAMS.filter(p=>slugs.includes(p.slug));
}
function plainClick(e:React.MouseEvent<HTMLAnchorElement>){return e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented;}

export default function WorkPathways({children}:{children:React.ReactNode}){
  const [pathway,setPathway]=useState<PathwayId|null>(null);
  const current=PATHWAYS.find(g=>g.id===pathway);
  const returnFocus=useRef(new Map<string,{pathway:PathwayId|null;element:HTMLElement}>());
  const selectionHistory=useRef(new Map<string,PathwayId|null>());
  useEffect(()=>{
    const back=()=>{
      const previous=returnFocus.current.get(window.location.hash);
      if(previous){setPathway(previous.pathway);requestAnimationFrame(()=>{if(previous.element.isConnected)previous.element.focus({preventScroll:true});});}
      else if(selectionHistory.current.has(window.location.hash))setPathway(selectionHistory.current.get(window.location.hash)??null);
      else if(!window.location.hash||window.location.hash==="#starting-points")setPathway(null);
    };
    window.addEventListener("popstate",back);return()=>window.removeEventListener("popstate",back);
  },[]);
  const select=(e:React.MouseEvent<HTMLAnchorElement>,program:ServiceProgram,group?:PathwayId,fromAll=false)=>{
    if(!plainClick(e))return;
    e.preventDefault();
    returnFocus.current.set(window.location.hash,{pathway,element:e.currentTarget});
    if(group||fromAll)setPathway(group??null);
    selectionHistory.current.set(hashFor(program),fromAll?null:group??pathway);
    chooseProgram(program);
    requestAnimationFrame(()=>{
      const target=document.getElementById(group?"pathway-suggestions":"programs");
      target?.scrollIntoView({behavior:"auto",block:"start"});
      target?.querySelector<HTMLElement>("h2")?.focus({preventScroll:true});
    });
  };
  const all=(e:React.MouseEvent<HTMLAnchorElement>)=>{
    if(!plainClick(e))return;
    returnFocus.current.set(window.location.hash,{pathway,element:e.currentTarget});
  };
  return <>
    <section id="starting-points" className={styles.opening} aria-labelledby="work-heading">
      <div className={styles.openingCopy}>
        <p className={styles.eyebrow}>Work with me</p>
        <h1 id="work-heading">Where do<br/><strong>we start?</strong></h1>
        <p className={styles.prompt}>Choose the line that sounds like you.</p>
        <div className={styles.choices}>
          {PATHWAYS.map(group=>{
            const first=pathwayPrograms(group.slugs)[0];
            return <a key={group.id} href={first?programPath(first):"#all-programs"}
              onClick={first?e=>select(e,first,group.id):all}>
              <span>{group.title}</span><ArrowRight aria-hidden="true" strokeWidth={1.5}/>
            </a>;
          })}
          <a href="/business-rearchitecture" className={styles.enterpriseChoice}>
            <span><small>Enterprise advisory</small><strong>Business Re-Architecture</strong></span><ArrowRight aria-hidden="true" size={18} strokeWidth={1.5}/>
          </a>
        </div>
        <a href="#all-programs" className={styles.lightLink} onClick={all}>Explore all programs <ArrowRight aria-hidden="true" size={18}/></a>
      </div>
      <WorkCompass />
    </section>
    {current&&<section id="pathway-suggestions" className={styles.suggestions} aria-labelledby="pathway-heading">
      <a href="#starting-points" className={styles.back} onClick={e=>{if(plainClick(e)){returnFocus.current.set(window.location.hash,{pathway,element:e.currentTarget});setPathway(null);}}}><ArrowLeft aria-hidden="true" size={19}/> All starting points</a>
      <div className={styles.pathwayGrid}>
        <div className={styles.pathwayHeading}>
          <p className={styles.eyebrow}>{current.title}</p>
          <h2 tabIndex={-1} id="pathway-heading">{current.lead}<br/><strong>{current.emphasis}</strong></h2>
          <WorkCompass angle={current.angle} small/>
        </div>
        <div className={styles.options}>
          {pathwayPrograms(current.slugs).map(p=><a key={p.slug} href={programPath(p)} onClick={e=>select(e,p)}>
            <div><p className={styles.programLabel}>{p.number} / {p.name}</p><p className={styles.question}>{QUESTIONS[p.slug]??p.hook}</p>
              <p className={styles.fee}>{formatPrice(p)}{p.pricing.kind==="fixed"?" · Fixed fee":""}</p></div>
            <ArrowRight aria-hidden="true" strokeWidth={1.5}/>
          </a>)}
          <a href="#all-programs" className={styles.darkLink} onClick={all}>Explore all programs <ArrowRight aria-hidden="true" size={18}/></a>
        </div>
      </div>
    </section>}
    {children}
    <section id="all-programs" className={styles.index} aria-labelledby="all-programs-heading">
      <div className={styles.pathwayGrid}>
        <div className={styles.pathwayHeading}>
          <p className={styles.eyebrow}>Work with me</p>
          <h2 id="all-programs-heading">Explore<br/><strong>all programs.</strong></h2>
          <WorkCompass angle={-90} small/>
        </div>
        <div className={styles.indexList}>
          {PROGRAMS.map(p=><a key={p.slug} href={programPath(p)} onClick={e=>select(e,p,undefined,true)}>
            <span className={styles.programNumber}>{p.number}</span>
            <span className={styles.indexName}>{p.name}</span>
            <span className={styles.fee}>{formatPrice(p)}{p.pricing.kind==="fixed"?" · Fixed fee":""}</span>
            <ArrowRight aria-hidden="true" strokeWidth={1.5}/>
          </a>)}
        </div>
      </div>
      <p className={styles.guidance}>These programs are a guide. I tailor each proposal to where you are and what you want to achieve.</p>
    </section>
  </>;
}
