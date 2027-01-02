"use client";

import { useEffect, useRef } from "react";
import styles from "./answers2027.module.css";

const strands = Array.from({length:22},(_,i)=>i);
type Point=[number,number];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const path=(p:Point[])=>"M"+p[0].join(" ")+" "+Array.from({length:(p.length-1)/3},(_,i)=>"C"+p.slice(1+i*3,4+i*3).map(a=>a.map(x=>x.toFixed(2)).join(" ")).join(" ")).join(" ");
function glyph(i:number,t:number){
  const u=i/21,v=2*u-1,w=mix(65,106,u),rx=w*(.973+.045*v),ry=w*1.015,off=(1-u)*8;
  const Q:Point[]=[[0,ry+off],[-.5519*rx,ry+off],[-rx,.5519*ry+off],[-rx,off],[-rx,-.5519*ry+off],[-.5519*rx,-ry+off],[0,-ry+off],[.5519*rx,-ry+off],[rx,-.5519*ry+off],[rx,off],[rx,.5519*ry+off],[.5519*rx,ry+off],[0,ry+off]];
  const ax=91+21*v,tip=-108+22*v;
  const A:Point[]=[[-ax,100],[-ax+21,43],[-74+8*v,23],[-57+6*v,-10],[-43+5*v,-40],[-26+13*v,tip],[-5+7*v,tip],[17-5*v,tip],[39-3*v,-36],[52-3*v,-6],[67-8*v,31],[75-10*v,55],[94-17*v,100]];
  const tail:Point[]=[[10+14*v,47-13*v],[34+15*v,74-23*v],[67+9*v,113-17*v],[114,117-17*v]];
  const bar:Point[]=[[-66,44+13*v],[-15,38+11*v],[14,33-8*v],[67,33-12*v]];
  const p=Math.sin(Math.PI*t),interpolate=(source:Point[],dest:Point[],bend:boolean)=>source.map((row,j):Point=>[mix(row[0],dest[j][0],t)+(bend?13*p*v*Math.sin(j*.7+t*2):0),mix(row[1],dest[j][1],t)+(bend?17*p*v*Math.sin(j*.7+t*2):0)]);
  return [path(interpolate(Q,A,true)),path(interpolate(tail,bar,false))];
}
const tone=(i:number)=>`rgb(${Math.round(mix(51,139,i/21))} ${Math.round(mix(16,40,i/21))} ${Math.round(mix(30,87,i/21))})`;
const initial=strands.map(i=>glyph(i,0));

/** A reader controls this one finite morph with the short-answer toggle.
 * Server-rendered Q is static before enhancement; no animation delays reading. */
export default function AnswersArt({expanded}:{expanded:boolean}){
  const ref=useRef<SVGSVGElement>(null),progress=useRef(0);
  useEffect(()=>{
    const paths=ref.current?.querySelectorAll("path");
    if(!paths)return;
    const end=expanded?1:0,from=progress.current;
    if(end===from)return;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0;
    const paint=(p:number)=>{progress.current=p;strands.forEach(i=>{const [a,b]=glyph(i,p);paths[i*2].setAttribute("d",a);paths[i*2+1].setAttribute("d",b);});};
    const finish=()=>{cancelAnimationFrame(frame);paint(end);};
    if(motion.matches){finish();return;}
    const start=performance.now();
    const draw=(now:number)=>{if(motion.matches){finish();return;}const t=Math.min(1,(now-start)/650),ease=t*t*(3-2*t);paint(mix(from,end,ease));if(t<1)frame=requestAnimationFrame(draw);};
    frame=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(frame);
  },[expanded]);
  return <svg ref={ref} className={styles.glyph} aria-hidden="true" focusable="false" fill="none" viewBox="-125 -130 252 270" strokeLinecap="round" strokeLinejoin="round">
    {strands.map(i=><g key={i} stroke={tone(i)} strokeWidth={i%6===0?1.3:1.08} opacity={.7+.2*i/21}><path d={initial[i][0]}/><path d={initial[i][1]}/></g>)}
  </svg>;
}
