"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { useReady } from "@/app/components/knowledge/useReady";
import WorkBookArt, { type ArtInk } from "./WorkBookArt";
import styles from "./workEditorial.module.css";

const REASONS=[
  "See the whole business.",
  "Design a business model that fits you.",
  "Test assumptions before you invest.",
  "Understand your customer’s journey.",
  "Connect every step, from sourcing to support.",
  "Find your route to market.",
  "Build the tools to make it happen.",
] as const;
const LAST=REASONS.length;
type Snapshot={ink:readonly ArtInk[];title?:CSSProperties};
type Turn={id:number;from:number;to:number;mobile:boolean;snapshot?:Snapshot};

function Cover({onOpen,copy=false,ready=false}:{onOpen?:()=>void;copy?:boolean;ready?:boolean}){
  return <div className={styles.cover}>
    <div className={styles.coverTitle} aria-hidden="true"><span>Why work with a</span><strong>Business Architect?</strong></div>
    <WorkBookArt page={0} className={`${styles.art} ${styles.coverArt}`}/>
    {!copy&&ready&&<button type="button" className={styles.coverOpen} aria-label="Open book" onClick={onOpen}><span aria-hidden="true"><ArrowRight size={24}/></span></button>}
  </div>;
}
function LeftPage({page,incoming=false,ink}:{page:number;incoming?:boolean;ink?:readonly ArtInk[]}){
  return <div className={`${styles.left} ${styles.pageFace} ${incoming?styles.incoming:""}`}>
    <div className={styles.artMat}><WorkBookArt page={page} className={styles.art} ink={ink}/></div>
  </div>;
}
function RightPage({page,incoming=false,copy=false,ink}:{page:number;incoming?:boolean;copy?:boolean;ink?:CSSProperties}){
  return <div className={`${styles.right} ${styles.pageFace} ${incoming?styles.incoming:""}`}>
    <span className={styles.folio} aria-hidden="true">{String(page).padStart(2,"0")}</span>
    {copy?<div className={styles.reasonTitle} style={ink}>{REASONS[page-1]}</div>:<h3 id={`work-book-reason-${page}`} className={styles.reasonTitle}>{REASONS[page-1]}</h3>}
    <div className={styles.pageRule} aria-hidden="true"/>
  </div>;
}
function Spread({page,incoming=false,copy=false,ink}:{page:number;incoming?:boolean;copy?:boolean;ink?:Snapshot}){
  return <><LeftPage page={page} incoming={incoming} ink={ink?.ink}/><RightPage page={page} incoming={incoming} copy={copy} ink={ink?.title}/></>;
}
function TurningPage({turn,onFinish}:{turn:Turn;onFinish:()=>void}){
  const {from,to,mobile,snapshot}=turn,forward=to>from,opening=from===0;
  return <>
    <div className={styles.turnBase} aria-hidden="true">
      {mobile?<div className={styles.spread}><Spread page={to} incoming copy/></div>:forward?
        <><LeftPage page={opening?to:from} incoming={opening} ink={opening?undefined:snapshot?.ink}/><RightPage page={to} incoming copy/></>:
        <><LeftPage page={to} incoming/><RightPage page={from} copy ink={snapshot?.title}/></>}
    </div>
    <div className={`${styles.turn} ${forward?styles.nextTurn:styles.previousTurn} ${opening?styles.openingTurn:""}`} aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget)onFinish();}}>
      <div className={styles.front}>
        {opening?<Cover copy/>:mobile?<div className={styles.spread}><Spread page={from} copy ink={snapshot}/></div>:forward?<RightPage page={from} copy ink={snapshot?.title}/>:<LeftPage page={from} ink={snapshot?.ink}/>}
      </div>
      <div className={styles.back}>
        {mobile?<div className={styles.spread}><Spread page={to} incoming copy/></div>:forward?<LeftPage page={to} incoming/>:<RightPage page={to} incoming copy/>}
      </div>
    </div>
  </>;
}

/** One finite, reader-controlled book. Every reason is real server-rendered
 * text. Turning gestures and keys are scoped to the book itself. */
export default function WorkEditorial(){
  const ready=useReady();
  const [page,setPage]=useState(0);
  const [target,setTarget]=useState(0);
  const [arrived,setArrived]=useState(false);
  const [turn,setTurn]=useState<Turn|null>(null);
  const current=useRef(0),desired=useRef(0),sequence=useRef(0),turning=useRef<Turn|null>(null);
  const stage=useRef<HTMLDivElement>(null),nextButton=useRef<HTMLButtonElement>(null);
  const queuedFrame=useRef(0);
  const gesture=useRef<{x:number;y:number;id:number}|null>(null);

  // The static eight-page book becomes one fitted stage after hydration.
  // Resolve an explicit fragment once the hydrated layout is ready, without
  // pinning the page or reacting to ordinary document scrolling.
  useEffect(()=>{
    if(!ready)return;
    let first=0,second=0;
    const align=()=>{
      if(window.location.hash!=="#why-heading")return;
      cancelAnimationFrame(first);cancelAnimationFrame(second);
      first=requestAnimationFrame(()=>{
        second=requestAnimationFrame(()=>{
          const anchor=document.getElementById("why-heading");
          if(window.location.hash==="#why-heading"&&anchor)anchor.scrollIntoView({block:"start",behavior:"instant"});
        });
      });
    };
    align();
    window.addEventListener("hashchange",align);
    return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);window.removeEventListener("hashchange",align);};
  },[ready]);

  const capture=useCallback((from:number):Snapshot|undefined=>{
    const node=stage.current?.querySelector(`[data-work-book-page="${from}"]`);
    if(!node||from===0)return;
    const ink=Array.from(node.querySelectorAll("[data-draw]"),path=>{
      const c=getComputedStyle(path);
      return {strokeDasharray:c.strokeDasharray,strokeDashoffset:c.strokeDashoffset,opacity:c.opacity};
    });
    const heading=node.querySelector("h3");
    const c=heading?getComputedStyle(heading):null;
    return {ink,title:c?{opacity:c.opacity,transform:c.transform}:undefined};
  },[]);
  const start=useCallback((to:number)=>{
    if(turning.current)return;
    if(to===current.current)return;
    if(to===0||matchMedia("(prefers-reduced-motion: reduce)").matches){
      current.current=to;setPage(to);setArrived(false);return;
    }
    const next={id:++sequence.current,from:current.current,to,mobile:matchMedia("(max-width: 700px)").matches,snapshot:capture(current.current)};
    turning.current=next;setTurn(next);
  },[capture]);
  const settle=useCallback((id:number)=>{
    if(turning.current?.id!==id)return;
    const to=turning.current.to;
    turning.current=null;current.current=to;setPage(to);setArrived(!matchMedia("(prefers-reduced-motion: reduce)").matches);setTurn(null);
    // Wait for the now-current DOM to paint so a queued second turn captures
    // its genuine ink state, rather than the departed spread.
    if(desired.current!==to){
      cancelAnimationFrame(queuedFrame.current);
      queuedFrame.current=requestAnimationFrame(()=>{queuedFrame.current=0;start(desired.current);});
    }
  },[start]);
  const request=useCallback((to:number)=>{
    const next=Math.max(0,Math.min(LAST,to));
    desired.current=next;setTarget(next);
    if(!turning.current&&!queuedFrame.current)start(next);
  },[start]);
  useEffect(()=>{
    if(!turn)return;
    const timer=window.setTimeout(()=>settle(turn.id),1250);
    return()=>window.clearTimeout(timer);
  },[turn,settle]);
  useEffect(()=>{
    const reduced=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width: 700px)");
    const finish=()=>{if(turning.current){turning.current=null;current.current=desired.current;setPage(current.current);setArrived(false);setTurn(null);}};
    const onReduced=()=>{if(reduced.matches)finish();};
    reduced.addEventListener?.("change",onReduced);mobile.addEventListener?.("change",finish);
    return()=>{cancelAnimationFrame(queuedFrame.current);reduced.removeEventListener?.("change",onReduced);mobile.removeEventListener?.("change",finish);};
  },[]);
  const onKey=(event:KeyboardEvent<HTMLDivElement>)=>{
    if(!ready||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key=event.key;
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(key))return;
    event.preventDefault();
    request(key==="Home"?0:key==="End"?LAST:desired.current+(key==="ArrowLeft"?-1:1));
  };
  const pointerDown=(e:PointerEvent<HTMLDivElement>)=>{
    if(!ready||e.pointerType==="mouse"||(e.target as Element).closest("button"))return;
    gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId};
    // Capture only this gesture; pan-y still lets the browser cancel it for vertical scrolling.
    try{e.currentTarget.setPointerCapture(e.pointerId);}catch{/* pointer already released */}
  };
  const pointerUp=(e:PointerEvent<HTMLDivElement>)=>{
    const start=gesture.current;gesture.current=null;if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)request(desired.current+(dx<0?1:-1));
  };
  return <section aria-labelledby="why-heading" className={styles.section}>
    <h2 id="why-heading" className={styles.anchorHeading}>Why work with a Business Architect?</h2>
    <div className={styles.book} data-book-ready={ready||undefined} onKeyDown={onKey}>
      <div ref={stage} className={styles.stage} data-work-book-stage onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={()=>{gesture.current=null;}}>
        <div className={styles.coverPage} data-work-book-page="0" hidden={ready&&page!==0}>
          <Cover ready={ready} onOpen={()=>{request(1);nextButton.current?.focus({preventScroll:true});}}/>
        </div>
        {REASONS.map((reason,i)=><article key={reason} className={`${styles.spread} ${ready&&page===i+1&&arrived?styles.arrived:""}`} data-work-book-page={i+1} hidden={ready&&page!==i+1} aria-labelledby={`work-book-reason-${i+1}`}>
          <Spread page={i+1}/>
        </article>)}
        {turn&&<TurningPage key={turn.id} turn={turn} onFinish={()=>settle(turn.id)}/>}
      </div>
      {ready&&<nav aria-label="Book pages" className={styles.controls}>
        <button type="button" className={styles.arrow} aria-label="Previous page" aria-disabled={target===0} onClick={()=>request(desired.current-1)}><ArrowLeft aria-hidden="true" size={23}/></button>
        <div className={styles.index}>{Array.from({length:LAST+1},(_,i)=><button key={i} type="button" className={styles.indexButton} aria-label={i===0?"Cover":`Reason ${i}`} aria-current={page===i?"page":undefined} onClick={()=>request(i)}>{i===0?<BookOpen size={16} aria-hidden="true"/>:String(i).padStart(2,"0")}</button>)}</div>
        <button ref={nextButton} type="button" className={styles.arrow} aria-label="Next page" aria-disabled={target===LAST} onClick={()=>request(desired.current+1)}><ArrowRight aria-hidden="true" size={23}/></button>
      </nav>}
      <p className={styles.status} aria-live="polite">{page===0?"Cover":`Reason ${page} of ${LAST}: ${REASONS[page-1]}`}</p>
    </div>
    <div className={styles.closing}>
      <p>I coach you through the decisions. It’s your business; you make the calls. Where it helps, I work alongside you as agreed in writing. <strong>Design and implementation are separate engagements.</strong></p>
      <Link href="/answers/what-is-business-architecture" className={styles.definition}>What is business architecture? <ArrowRight aria-hidden="true" size={18}/></Link>
    </div>
  </section>;
}
