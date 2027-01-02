"use client";

import { useEffect, useRef } from "react";
import HomeHero from "./HomeHero";
import { HomeIdentityScene, HomeIdentityDetails } from "./HomeIdentity";
import styles from "./home.module.css";
import cinematic from "./cinematic.module.css";

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(a:number,b:number,p:number)=>{const x=clamp((p-a)/(b-a));return x*x*(3-2*x);};
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
type Geometry={base:string;dx:number;dy:number;sx:number;sy:number;height:number;run:number};

/** The scroll track maps continuously onto one scene. No input interception,
 * timers or snapping: the visitor controls progress with ordinary scrolling. */
export default function HomeCinematic(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const root=ref.current;
    const track=root?.querySelector<HTMLElement>("[data-cinematic-track]");
    const stage=root?.querySelector<HTMLElement>("[data-cinematic-stage]");
    const hero=root?.querySelector<HTMLElement>(`.${styles.hero}`);
    const art=root?.querySelector<HTMLElement>(`.${styles.art}`);
    const name=root?.querySelector<HTMLElement>("#home-identity");
    const letter=root?.querySelector<HTMLElement>("[data-cinematic-letter]");
    const baseline=root?.querySelector<HTMLElement>("[data-cinematic-baseline]");
    const words=root?.querySelector<HTMLElement>(`.${styles.words}`);
    if(!root||!track||!stage||!hero||!art||!name||!letter||!baseline||!words)return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const compact=matchMedia("(max-height: 430px) and (orientation: landscape)");
    const mobile=matchMedia("(max-width:767px) and (orientation:portrait)");
    const cta=words.querySelector("a");
    let frame=0,geometry:Geometry|null=null,disposed=false,enabled=false,lastProgress=-1;
    const set=(key:string,value:number)=>stage.style.setProperty(key,String(value));
    const measure=()=>{
      if(!enabled||disposed)return;
      // Temporarily restore neutral transforms for a layout-only measurement.
      // All writes happen before the browser's next paint.
      const base=mobile.matches?"":"translateY(-50%)";
      art.style.transform=base;
      name.style.transform="translateY(-50%)";
      const a=art.getBoundingClientRect(),l=letter.getBoundingClientRect(),b=baseline.getBoundingClientRect();
      const font=getComputedStyle(letter);
      const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
      if(ctx)ctx.font=`${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      const m=ctx?.measureText("M"),fs=parseFloat(font.fontSize);
      const x=l.left-(m?.actualBoundingBoxLeft??-fs*.05),y=b.top-(m?.actualBoundingBoxAscent??fs*.72);
      const glyphW=(m?(m.actualBoundingBoxLeft+m.actualBoundingBoxRight):fs*.68)||fs*.68;
      const glyphH=(m?(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent):fs*.72)||fs*.72;
      // The final ribbon occupies [.082,.918] by [.117,.878] in its own frame.
      const sx=glyphW/(a.width*.836),sy=glyphH/(a.height*.761);
      geometry={base,sx,sy,dx:x-a.left-a.width*.082*sx,dy:y-a.top-a.height*.117*sy,height:stage.clientHeight,run:Math.max(1,track.offsetHeight-stage.offsetHeight)};
      lastProgress=-1;paint();
    };
    const paint=()=>{
      frame=0;
      if(!enabled||!geometry||!track||!stage||!art||!name||!words)return;
      const p=clamp(-track.getBoundingClientRect().top/geometry.run);
      if(Math.abs(lastProgress-p)<.00001)return;
      lastProgress=p;
      root.dataset.sceneProgress=String(p);
      const departure=ease(0,.19,p);
      const move=ease(.055,.36,p);
      const arrival=ease(.345,.44,p);
      const handoff=ease(.36,.43,p);
      const roleBeat=ease(.45,.65,p);
      const promiseBeat=ease(.69,.95,p);
      set("--hero-alpha",1-departure);
      set("--hero-lift",-departure*35);
      set("--letter-alpha",handoff);
      set("--role-alpha",ease(.51,.67,p));
      set("--promise-alpha",ease(.72,.96,p));
      set("--role-y",mix(0,-geometry.height*.09,promiseBeat));
      set("--name-rest-clip",(1-arrival)*100);
      set("--name-y",mix(0,-geometry.height*.29,roleBeat));
      set("--name-scale",mix(1,mobile.matches?.67:.51,roleBeat));
      set("--promise-lift",mix(20,0,promiseBeat));
      stage.dataset.phase=p<.19?"idea":p<.45?"name":p<.69?"role":"promise";
      name.style.transform=`translateY(-50%) translateY(calc(var(--name-y,0)*1px)) scale(var(--name-scale,1))`;
      const sx=mix(1,geometry.sx,move),sy=mix(1,geometry.sy,move);
      art.style.transform=`translate(${geometry.dx*move}px,${geometry.dy*move}px) ${geometry.base} scale(${sx},${sy})`;
      // Preserve the fine strands' visual weight as the artwork docks at font size.
      if(move>.05){art.dataset.docking="true";art.style.setProperty("--dock-stroke",String(1.4/Math.max(.11,Math.sqrt(sx*sy))));}
      else {delete art.dataset.docking;art.style.removeProperty("--dock-stroke");}
      art.style.opacity=String(1-handoff);
      // Keep the hero CTA keyboard-reachable only while it is on screen.
      const live=departure<.78;
      stage.dataset.heroLive=String(live);
      if(cta && cta.tabIndex!==(live?0:-1))cta.tabIndex=live?0:-1;
    };
    const update=()=>{if(!frame)frame=requestAnimationFrame(paint);};
    const stop=()=>{
      enabled=false;
      cancelAnimationFrame(frame);frame=0;
      track.classList.remove(cinematic.active);
      delete root.dataset.sceneProgress;
      delete stage.dataset.phase;delete stage.dataset.heroLive;lastProgress=-1;
      art.style.removeProperty("transform");art.style.removeProperty("opacity");art.style.removeProperty("--dock-stroke");delete art.dataset.docking;
      name.style.removeProperty("transform");
      cta?.removeAttribute("tabindex");
    };
    const start=()=>{
      if(reduced.matches||compact.matches){stop();return;}
      // Never shift an already-visible static introduction after delayed hydration
      // or an explicit fragment navigation. Ordinary early scroll still enhances.
      const visibleName=name.getBoundingClientRect();
      if(!enabled&&(window.location.hash || (visibleName.top<innerHeight&&visibleName.bottom>0) || track.getBoundingClientRect().top<=-hero.getBoundingClientRect().height))return;
      track.classList.add(cinematic.active);enabled=true;measure();
    };
    const resize=typeof ResizeObserver==="undefined"?null:new ResizeObserver(()=>{if(enabled)measure();});
    resize?.observe(stage);
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",measure,{passive:true});
    reduced.addEventListener("change",start);compact.addEventListener("change",start);
    mobile.addEventListener("change",measure);
    start();
    document.fonts?.ready.then(()=>{if(!disposed&&enabled)measure();});
    return()=>{disposed=true;stop();resize?.disconnect();window.removeEventListener("scroll",update);window.removeEventListener("resize",measure);reduced.removeEventListener("change",start);compact.removeEventListener("change",start);mobile.removeEventListener("change",measure);};
  },[]);
  return <div ref={ref} data-home-cinematic>
    <div data-cinematic-track className={cinematic.track}>
      <div data-cinematic-stage className={cinematic.stage}>
        <HomeHero/>
        <HomeIdentityScene/>
      </div>
    </div>
    <HomeIdentityDetails/>
  </div>;
}
