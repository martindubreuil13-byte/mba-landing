"use client";

import { useEffect, useRef } from "react";
import styles from "./cinematic.module.css";

/** Static readable passages by default; enhance only content below the fold. */
export default function HomePassageReveal({children}:{children:React.ReactNode}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const root=ref.current;
    if(!root||!window.IntersectionObserver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const pending=new Set<Element>();
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting||entry.boundingClientRect.bottom<0){
        entry.target.classList.add(styles.passageReady);
        pending.delete(entry.target);observer.unobserve(entry.target);
      }
    },{threshold:0,rootMargin:"0px 0px -6% 0px"});
    root.querySelectorAll("[data-passage]").forEach(node=>{
      if(node.getBoundingClientRect().top<innerHeight+24)return;
      observer.observe(node);node.classList.add(styles.passageArmed);pending.add(node);
    });
    return()=>{observer.disconnect();pending.forEach(node=>node.classList.remove(styles.passageArmed));};
  },[]);
  return <div ref={ref} className={styles.passages}>{children}</div>;
}
