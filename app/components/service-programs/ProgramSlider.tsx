"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/app/lib/analytics";
import {
  DEFAULT_PROGRAM_NUMBER, PROGRAMS, bespokeFollowUp, ctaExplainer, ctaHref, formatPrice,
  hashFor, programFromHash, programPath, type ServiceProgram,
} from "@/app/lib/service-programs/catalog";
import { BulletList, H4, ProcessList } from "./ProgramSections";
import styles from "./ProgramSlider.module.css";

const LAST=Math.max(0,PROGRAMS.length-1);
const clamp=(n:number)=>Math.min(LAST,Math.max(0,n));
const listeners=new Set<()=>void>();
const subscribeHash=(notify:()=>void)=>{
  listeners.add(notify);window.addEventListener("hashchange",notify);window.addEventListener("popstate",notify);
  return()=>{listeners.delete(notify);window.removeEventListener("hashchange",notify);window.removeEventListener("popstate",notify);};
};
const getHash=()=>window.location.hash;
const getServerHash=()=>"";
let lastCommitAt=0;
function commit(program:ServiceProgram,source:"drag"|"keyboard"|"tap",forcePush=false){
  if(window.location.hash===hashFor(program))return;
  const now=Date.now(),replace=!forcePush&&lastCommitAt>0&&now-lastCommitAt<1200;
  (replace?window.history.replaceState:window.history.pushState).call(window.history,null,"",hashFor(program));
  lastCommitAt=now;listeners.forEach(l=>l());trackEvent("program_select",{program:program.number,source});
}
/** A deliberate pathway or linked index selection. It shares the existing hash,
 *  analytics and history contract with the slider, but retains a Back step. */
export function chooseProgram(program:ServiceProgram){commit(program,"tap",true);}
const MQ="(prefers-reduced-motion: reduce)";
const subscribeMotion=(notify:()=>void)=>{const mq=window.matchMedia(MQ);mq.addEventListener("change",notify);return()=>mq.removeEventListener("change",notify);};
const getReduced=()=>window.matchMedia(MQ).matches;

export default function ProgramSlider(){
  const hash=useSyncExternalStore(subscribeHash,getHash,getServerHash);
  const reduced=useSyncExternalStore(subscribeMotion,getReduced,()=>false);
  const committed= Math.max(0,PROGRAMS.findIndex(p=>p.number===(programFromHash(hash)?.number??DEFAULT_PROGRAM_NUMBER)));
  const [drag,setDrag]=useState<number|null>(null);
  const [touched,setTouched]=useState(false);
  const dragging=useRef(false);
  const sectionRef=useRef<HTMLElement>(null);
  const lastShown=useRef(committed);
  const shown=drag??committed,program=PROGRAMS[shown];
  useEffect(()=>{if(programFromHash(window.location.hash))sectionRef.current?.scrollIntoView({block:"start",behavior:"auto"});},[]);
  useEffect(()=>{if(shown===lastShown.current)return;lastShown.current=shown;if(!reduced&&drag!==null)navigator.vibrate?.(6);},[shown,drag,reduced]);
  const step=(idx:number,source:"drag"|"keyboard"|"tap")=>{const item=PROGRAMS[clamp(idx)];if(item){setTouched(true);commit(item,source);}};
  const onKeyDown=(e:React.KeyboardEvent<HTMLInputElement>)=>{
    const map:Record<string,number>={ArrowRight:committed+1,ArrowUp:committed+1,ArrowLeft:committed-1,ArrowDown:committed-1,PageUp:committed+2,PageDown:committed-2,Home:0,End:LAST};
    if(!(e.key in map))return;e.preventDefault();step(map[e.key],"keyboard");
  };
  return <section ref={sectionRef} id="programs" aria-labelledby="selector-heading" className={styles.section}>
    <a href="#starting-points" className={styles.back}>← All starting points</a>
    <h2 id="selector-heading" tabIndex={-1}>Find where you are.</h2>
    <p className={styles.intro}>I work with people considering entrepreneurship, founders building businesses, and established companies that need significant change.</p>
    {program&&<>
      {PROGRAMS.length>1&&<>
        <p className={styles.situation} aria-hidden="true"><span>{program.number} / </span>{program.hook}</p>
        <div className={styles.slider} data-dense={PROGRAMS.length>10}>
          <div className={styles.rail} aria-hidden="true" style={{"--progress":`${shown / LAST * 100}%`} as React.CSSProperties}>
            {PROGRAMS.map((p,i)=><span key={p.slug} className={styles.stop} data-selected={i===shown} data-passed={i<shown} style={{left:`${i/LAST*100}%`}}/>)}
          </div>
          <input type="range" aria-label="Business situation" min={0} max={LAST} step={1} value={shown}
            aria-valuetext={`Program ${shown+1} of ${PROGRAMS.length}: ${program.hook}`}
            onKeyDown={onKeyDown}
            onPointerDown={()=>{dragging.current=true;setTouched(true);}}
            onChange={e=>{const n=clamp(Number(e.target.value));if(dragging.current)setDrag(n);else step(n,"keyboard");}}
            onPointerUp={e=>{if(!dragging.current)return;dragging.current=false;const n=clamp(Number(e.currentTarget.value));setDrag(null);step(n,e.pointerType==="mouse"?"drag":"tap");}}
            onPointerCancel={()=>{dragging.current=false;setDrag(null);}}
            onBlur={()=>{dragging.current=false;setDrag(null);}}
          />
          <div className={styles.stopLabels} aria-hidden="true">
            {PROGRAMS.map((p,i)=><span key={p.slug} data-selected={i===shown} style={{left:`${i/LAST*100}%`}}>{p.number}</span>)}
          </div>
        </div>
        <p className={styles.instructions}>{touched?"Each program is an independent starting point.":"Drag the handle, tap the track, or use the arrow keys."}</p>
        <noscript><p>Browse the linked program index below to read each option.</p></noscript>
      </>}
      <div id="program-stage" role="region" aria-label="Selected program" className={styles.stage}>
        {PROGRAMS.map(p=><ProgramCard key={p.slug} program={p} active={p.slug===program.slug} reduced={reduced}/>)}
      </div>
    </>}
  </section>;
}

function ProgramTitle({name}:{name:string}){
  const words=name.split(" "),n=words.length>2&&words[words.length-2]==="the"?2:1;
  if(words.length===1)return <strong>{name}</strong>;
  return <>{words.slice(0,-n).join(" ")}{" "}<strong>{words.slice(-n).join(" ")}</strong></>;
}

function ProgramCard({ program: p, active, reduced }: { program: ServiceProgram; active: boolean; reduced: boolean }) {
  const followUp = bespokeFollowUp(p);
  return (
    <div
      data-panel={p.number}
      data-active={active}
      aria-hidden={!active}
      style={{ transition: reduced ? "none" : "opacity 200ms ease, visibility 200ms" }}
      className={[
        "lg:col-start-1 lg:row-start-1", styles.card,
        // Laptops and up: all cards share one cell (no height change between selections). Below lg only the active card is rendered, so there is no empty reserve on phones.
        active ? "visible opacity-100" : "max-lg:hidden lg:invisible lg:opacity-0",
      ].join(" ")}
    >
      <div className={styles.cardGrid}>
        <div className={styles.cardIdentity}>
          <p className={styles.programLabel}>Program {p.number} <span aria-hidden> / </span> {p.duration}</p>
          {p.durationQualifier && <p className={styles.qualifier}>{p.durationQualifier}</p>}
          <h3><ProgramTitle name={p.name}/></h3>
          <a href="#all-programs" tabIndex={active ? 0 : -1} className={styles.moreLink}>Explore all programs →</a>
        </div>
        <div className={styles.cardContent}>
          <p className={styles.hook}>{p.hook}</p>
          <p>{p.help}</p>
          <p className={styles.outcome}><b>What you receive</b><br />{p.receive}</p>
          <p className={styles.fit}><b>Who it’s for</b><br />{p.who}</p>
          <div className={styles.feeRow}>
            <p><strong>{formatPrice(p)}</strong>{p.pricing.kind==="fixed"?" · Fixed fee":""}</p>
            <Link href={programPath(p)} tabIndex={active?0:-1} className={styles.detailsLink}>Full details →</Link>
          </div>
          {p.priceNote && <p className={styles.qualifier}>{p.priceNote}</p>}
          <Link href={ctaHref(p)} tabIndex={active?0:-1}
            onClick={() => trackEvent("program_cta_click",{program:p.number,intent:p.cta.intent})}
            className={styles.cta}>{p.cta.label}<span aria-hidden>→</span></Link>
          <p className={styles.reassure}>{ctaExplainer()}</p>
        </div>
      </div>

      <details className="group mt-6 border-t border-[#33101e]/12 pt-1">
        <summary tabIndex={active ? 0 : -1} className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702244] [&::-webkit-details-marker]:hidden">
          Process, scope and full details
          <span aria-hidden className="text-xl text-[#702244] transition-transform duration-200 group-open:rotate-45">+</span>
        </summary>
        <div className="grid gap-8 pb-1 pt-4 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-5">
            <div>
              <h4 className={H4}>Who it’s for, in full</h4>
              <p className="mt-2 text-base leading-relaxed text-[#33101e]/85">{p.fit}</p>
            </div>
            {p.positioning && <p className="border-l-2 border-[#702244] pl-4 text-base italic text-[#33101e]/90">{p.positioning}</p>}
            <div>
              <h4 className={H4}>How it’s delivered</h4>
              <p className="mt-2 text-base leading-relaxed text-[#33101e]/85">{p.delivery}</p>
            </div>
            <div>
              <h4 className={`mb-3 ${H4}`}>How it works</h4>
              <ProcessList program={p} />
            </div>
          </div>
          <div className="space-y-5">
            <div>
              <h4 className={H4}>The deliverable</h4>
              <p className="mt-2 text-base leading-relaxed text-[#33101e]/85">{p.deliverable}</p>
            </div>
            <div>
              <h4 className={`mb-3 ${H4}`}>Good to know</h4>
              <BulletList items={p.boundaries} />
            </div>
            {p.more && (
              <div>
                <h4 className={`mb-3 ${H4}`}>{p.more.title}</h4>
                <BulletList items={p.more.items} />
              </div>
            )}
            {followUp && <p className="text-sm leading-relaxed text-[#33101e]/80">{followUp}</p>}
            {p.note && <p className="text-sm leading-relaxed text-[#33101e]/80">{p.note}</p>}
            <Link href={programPath(p)} tabIndex={active ? 0 : -1} className="inline-flex min-h-11 items-center text-sm font-semibold text-[#702244] underline underline-offset-4">
              Full details for {p.name} →
            </Link>
          </div>
        </div>
      </details>
    </div>
  );
}
