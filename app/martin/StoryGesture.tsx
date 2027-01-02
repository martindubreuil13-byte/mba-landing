"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./story.module.css";

const tones = ["#d3eafa","#bce3ff","#8bc1e4","#e9f5ff","#9bd1f7"];
const lines = Array.from({length:21}, (_,j)=>j);
const {PI,sin,cos,sqrt,tanh}=Math;
let enterFromStory = false;
let returnScroll: number | null = null;
type Point = [number,number];

function printPoint(j:number,p:number):Point {
  const u=j/20,r=5+9.1*j,endY=210*sqrt(1-(.985*u)**2),dist=Math.max(10,endY+36-52*(1-u)),curveL=r*PI,total=curveL+dist*2;
  const baseY=-32+43*(1-u),offset=(1-u)*12;
  const map=(a:number,b:number):Point=>{
    const x=a+offset-22*tanh((b-97)/60)+14*sin(b*.015+.86)-11-3*sin(3*a/190+2*b/200);
    const y=b-9*cos(a*.016+b*.004)+.047*a;
    return [x*cos(.31)-y*sin(.31),x*sin(.31)+y*cos(.31)];
  };
  const l=p*total,s=(l-dist)/curveL;
  if(l<dist)return map(-r,baseY+dist-l);
  if(s<1){const a=PI*(s+1);return map(r*cos(a),baseY+1.014*r*sin(a));}
  return map(r,baseY+(l-dist-curveL));
}
const plot=(fn:(p:number)=>Point)=>Array.from({length:81},(_,i)=>{const [x,y]=fn(i/80);return `${i?"L":"M"}${x.toFixed(1)} ${y.toFixed(1)}`;}).join(" ");
const curve=(a:number,b:number,c:number,d:number,p:number)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
function routePoint(j:number,p:number):Point {
  const group=Math.floor(j/7),k=j%7/6-.5,target=50+100*group;
  return [curve(2,35+k*18,65-k*16,100,p),curve(150,150+k*51,target+k*31,target,p)+sin(p*2*PI)*sin(p*PI)*(18+k*24)];
}
const routePaths=lines.map(j=>plot(p=>routePoint(j,p)));

/** A fragment of the same fingerprint as the final signature. Immediate, finite,
 * static already in the HTML for reduced-motion/no-script visitors. */
export function PortraitTrace(){
  return <>
    <svg className={styles.portraitTrace} aria-hidden="true" focusable="false" viewBox="-255 -255 510 510" fill="none" strokeLinecap="round">
      {lines.filter(j=>j%2===0).map(j=><path key={j} pathLength={1} d={plot(p=>printPoint(j,p))}
        stroke={tones[j%5]} strokeWidth={1.8+1.1*(1-j/20)} opacity={.86-.08*cos(j/20*8)} style={{"--trace-delay":`${j*9}ms`} as React.CSSProperties} />)}
    </svg>
    <svg className={styles.mobilePortraitTrace} aria-hidden="true" focusable="false" viewBox="-255 -255 510 510" fill="none" strokeLinecap="round">
      {lines.filter(j=>j%2===0).map(j=><path key={j} pathLength={1} d={plot(p=>printPoint(j,p))}
        stroke={tones[j%5]} strokeWidth={2.15+1.05*(1-j/20)} opacity={.88-.08*cos(j/20*8)} style={{"--trace-delay":`${j*9}ms`} as React.CSSProperties}/>)}
    </svg>
  </>;
}

export function StoryGesture() {
  const ref=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg=ref.current;
    if(!svg||!window.IntersectionObserver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      svg.classList.add(styles.draw);
      observer.disconnect();
    },{threshold:.2});
    observer.observe(svg);
    return ()=>observer.disconnect();
  },[]);
  return <svg ref={ref} className={styles.fingerprint} aria-hidden="true" focusable="false" viewBox="-255 -255 510 510" fill="none" strokeLinecap="round">
    {lines.map(j=><path key={j} pathLength={1} d={plot(p=>printPoint(j,p))}
      stroke={tones[j%5]} strokeWidth={1.38+1.32*(1-j/20)} opacity={.85-.1*cos(j/20*8)} style={{animationDelay:`${(20-j)*22}ms`}} />)}
  </svg>;
}
export function ReadLink(){
  return <Link className={styles.readLink} href="/martin/read" onNavigate={()=>{enterFromStory=true;returnScroll=window.scrollY;}}>See how I think <ArrowRight size={23} aria-hidden="true"/></Link>;
}
export function ReaderThreads(){
  const ref=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg=ref.current,animate=enterFromStory;
    enterFromStory=false;
    const clearUnlessReturning=()=>{if(window.location.pathname!=="/martin")returnScroll=null;};
    if(!svg||!animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return clearUnlessReturning;
    const paths=svg.querySelectorAll("path"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0;
    const finish=()=>{cancelAnimationFrame(frame);paths.forEach((path,j)=>path.setAttribute("d",routePaths[j]));};
    const start=performance.now();
    const draw=(now:number)=>{
      if(reduced.matches){finish();return;}
      const x=Math.max(0,Math.min(1,(now-start)/1000)),q=x*x*(3-2*x);
      paths.forEach((node,j)=>node.setAttribute("d",plot(p=>{
        const [a,b]=printPoint(j,p),[c,d]=routePoint(j,p);
        return [(50+a*.20)*(1-q)+c*q,(150+b*.35)*(1-q)+d*q-18*sin(q*PI)*sin(p*PI)];
      })));
      if(x<1)frame=requestAnimationFrame(draw);else finish();
    };
    frame=requestAnimationFrame(draw);
    return ()=>{finish();clearUnlessReturning();};
  },[]);
  return <div className={styles.threadBox}>
    <svg className={styles.threads} ref={ref} aria-hidden="true" focusable="false" viewBox="0 0 100 300" preserveAspectRatio="none" fill="none">
      {routePaths.map((d,j)=><path key={j} d={d} stroke={tones[j%5]} opacity=".72" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />)}
    </svg>
    <svg className={styles.mobileThreads} aria-hidden="true" focusable="false" viewBox="0 0 100 300" preserveAspectRatio="none" fill="none">
      {routePaths.map((d,j)=>j%2===0&&<path key={j} d={d} stroke={tones[j%5]} opacity=".82" strokeWidth=".72" vectorEffect="non-scaling-stroke" pathLength={1} style={{animationDelay:`${j*13}ms`}}/>)}
    </svg>
  </div>;
}

/** Navigation back to My Story preserves the previous reading position. No motion blocks reading. */
export function StoryReturn(){
  useEffect(()=>{
    if(returnScroll===null)return;
    const y=returnScroll;returnScroll=null;
    const frame=requestAnimationFrame(()=>window.scrollTo({top:y,behavior:"instant"}));
    return ()=>cancelAnimationFrame(frame);
  },[]);
  return null;
}

/** Progressive enhancement only. Never conceal a currently visible passage.
 * Off-screen passages receive a short reveal when approaching the viewport;
 * reduced motion, no JS, skipped sections and cleanup remain readable. */
export function StoryJourneyMotion(){
  useEffect(()=>{
    const journey=document.querySelector<HTMLElement>("[data-story-journey]");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    if(!journey||!window.IntersectionObserver||reduced.matches)return;
    const passages=Array.from(journey.querySelectorAll<HTMLElement>("[data-journey-reveal]"));
    const pending=passages.filter(el=>el.getBoundingClientRect().top>window.innerHeight+24);
    const reveal=(el:HTMLElement)=>{
      el.removeAttribute("data-journey-pending");
      el.setAttribute("data-journey-arrived","");
    };
    pending.forEach(el=>el.setAttribute("data-journey-pending",""));
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        reveal(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    },{rootMargin:"0px 0px 40px 0px",threshold:0});
    pending.forEach(el=>observer.observe(el));
    const restore=()=>{
      passages.forEach(el=>{el.removeAttribute("data-journey-pending");el.removeAttribute("data-journey-arrived");});
      observer.disconnect();
    };
    const onPreference=()=>{if(reduced.matches)restore();};
    reduced.addEventListener?.("change",onPreference);
    return ()=>{restore();reduced.removeEventListener?.("change",onPreference);};
  },[]);
  return null;
}
