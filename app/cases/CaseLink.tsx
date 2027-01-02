"use client";

import { useEffect } from "react";
import Link from "next/link";

let readingPosition:number|null=null;

/** Deliberate navigation stores only the current in-memory scroll position,
 * not analytics or persistent visitor data. Native browser Back still works. */
export function CaseIndexLink({href,className,children}:{href:string;className?:string;children:React.ReactNode}){
  return <Link href={href} className={className} onNavigate={()=>{readingPosition=window.scrollY;}}>{children}</Link>;
}
export function CaseIndexRestore(){
  useEffect(()=>{
    if(readingPosition===null)return;
    const top=readingPosition;
    readingPosition=null;
    const frame=requestAnimationFrame(()=>window.scrollTo({top,behavior:"instant"}));
    return()=>cancelAnimationFrame(frame);
  },[]);
  return null;
}
