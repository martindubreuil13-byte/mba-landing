import styles from "./hub.module.css";

/** The approved ribbon and mobile question are different, quiet signatures.
 * Real controls and text always paint independently of their finite animation. */
export function HubArt() {
  return <>
    <svg className={styles.ribbon} viewBox="0 -105 600 124" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {Array.from({length:19},(_,i)=>{
        const a=i/9-1, W=600, F=54;
        return <path key={i} d={`M0 0 C${.18*W} 0 ${.32*W} ${(-.72+1.18*a)*F} ${.53*W} ${-.93*F} C${.69*W} ${(-1.14-a)*F} ${.805*W} ${(1.3*a-1.03)*F} ${W} ${-1.59*F}`} fill="none" stroke="currentColor" strokeWidth=".87" strokeOpacity={.62+.16*i/18} pathLength={1} style={{"--strand-delay":`${i*12}ms`} as React.CSSProperties}/>;
      })}
    </svg>
    <svg className={styles.questionMark} viewBox="-32 -45 65 89" aria-hidden="true" focusable="false">
      {Array.from({length:11},(_,i)=>{
        const v=i/5-1, b=[[-22+5.6*v,-16+1.2*v],[-20+5*v,-30+7*v],[-10-v,-36+6.5*v],[2-v,-36+6.5*v],[17-3*v,-36+6*v],[24-6.5*v,-28+4*v],[24-6.5*v,-17+v],[24-6*v,-5-3*v],[15-6*v,-2-7*v],[8-3*v,3-6*v],[1-3*v,8-6*v],[-1-4.7*v,11-4.5*v],[-1-4.7*v,19]];
        const d="M"+b[0].join(" ")+" "+[1,4,7,10].map(j=>"C"+b.slice(j,j+3).map(p=>p.join(" ")).join(" ")).join(" ");
        return <path key={i} d={d} fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={i===0||i===10?1.13:.67} strokeOpacity={.6+.34*i/10} pathLength={1} style={{"--strand-delay":`${i*17}ms`} as React.CSSProperties}/>;
      })}
      <circle cx="-1" cy="34" r="5.65" fill="currentColor" className={styles.questionDot}/>
    </svg>
  </>;
}

/** Small ink glyphs are woven strokes, not large pictures or emoji. */
export function PortalMark({thinking}:{thinking:boolean}){
  const n=thinking?22:18;
  return <svg viewBox={thinking?"-125 -100 250 195":"-79 -102 158 202"} aria-hidden="true" focusable="false" className={styles.portalMark}>
    {Array.from({length:thinking?2:1},(_,j)=>Array.from({length:n},(_,i)=>{
      const k=i/(n-1),v=k*2-1,offset=thinking?(j?50:-50):0;
      const p=thinking?[[41+3*v,-74+5*v],[-5+23*v,-52],[-20+22*v,-17-8*v],[-22+21*v,8-18*v],[8+56*v,26-35*v],[16+46*v,69],[1,69]]:[[-62+13*v,-25+2*v],[-60+13*v,-94+20*v],[59-21*v,-98+9*v],[58-13*v,-30-4*v],[58-11*v,8-13*v],[1-7*v,10+14*v],[-1+10*v,50+v]];
      const q=p.map(([x,y])=>[x+offset,y]);
      return <path key={`${j}-${i}`} d={`M${q[0].join(" ")} C${q.slice(1,4).map(a=>a.join(" ")).join(" ")} C${q.slice(4).map(a=>a.join(" ")).join(" ")}`} fill="none" stroke={thinking?"#702244":"#33101e"} strokeOpacity={.68+.22*Math.cos(i*.6)} strokeWidth="1.8" strokeLinecap="round"/>;
    }))}
    {!thinking&&<circle cx="-1" cy="81" r="12.3" fill="#702244"/>}
  </svg>;
}
