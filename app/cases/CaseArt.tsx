import styles from "./cases2027.module.css";
import type { CaseSlug } from "./caseData";

/** Five branches share a starting strand; desktop and mobile geometries are
 * deliberately distinct so the drawn paths lead toward, not over, real links. */
export function CaseFork(){
  return <div className={styles.fork} aria-hidden="true">
    <svg className={styles.forkDesktop} viewBox="0 0 700 600" preserveAspectRatio="none" focusable="false" aria-hidden="true">
      {Array.from({length:5},(_,i)=>Array.from({length:8},(_,j)=>{
        const k=j/7-.5,y=60+120*i,spread=120*k,route=i-2;
        const d=`M8 370 C160 ${244+spread*.57+18*route} 294 ${510-spread*.42+19*route} 403 ${384+16*route} C525 ${274+spread*.44+14*route} 543 ${y+spread*.29} 615 ${y+18*k} C651 ${y-5*k} 676 ${y+6*k} 691 ${y}`;
        return <path key={`${i}-${j}`} d={d} stroke="currentColor" fill="none" strokeWidth=".9" strokeOpacity={.55+.22*(k+.5)} pathLength={1} style={{"--branch-delay":`${i*78+j*15}ms`} as React.CSSProperties}/>;
      }))}
      <circle cx="8" cy="370" r="4" fill="currentColor"/>
      {Array.from({length:5},(_,i)=><circle key={i} cx="691" cy={60+120*i} r="3.5" fill="currentColor"/>)}
    </svg>
    <svg className={styles.forkMobile} viewBox="0 0 75 500" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>{
        const k=j/4-.5,Y=50+i*100,side=11+5*i+7*k;
        return <path key={`${i}-${j}`} d={`M70 2 C63 8 ${side} 9 ${side} 25 C${side} ${40+22*k} ${side-6*k} ${Y-12} ${side+6} ${Y-6} C${side+11} ${Y} 48 ${Y+2.5*k} 57 ${Y}`} fill="none" stroke="currentColor" strokeWidth=".7" strokeOpacity=".73" pathLength={1} style={{"--branch-delay":`${i*78+j*15}ms`} as React.CSSProperties}/>;
      }))}
      <circle cx="70" cy="2" r="3.3" fill="currentColor"/>
      {Array.from({length:5},(_,i)=><circle key={i} cx="57" cy={50+i*100} r="2.5" fill="currentColor"/>)}
    </svg>
  </div>;
}

/** Each mark evokes the decision, not a symbol of a claimed business result. */
export function DecisionMark({slug}:{slug:CaseSlug}){
  return <svg className={styles.mark} viewBox="-143 -143 286 286" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeLinecap="round">
    {Array.from({length:25},(_,i)=>{
      const v=2*i/24-1,R=79+v*22,cy=-35;
      const paths=slug==="kill-it"?[-1,1].map(side=>`M${side*(-99-21*v)} ${-101+11*v} C${side*(-41+v*32)} ${-36+v*23} ${side*(-22-v*31)} ${5*v} 0 0 C${side*(28+v*29)} ${1-v*15} ${side*(68-46*v)} ${69-9*v} ${side*(102-18*v)} ${98+18*v}`)
      :slug==="create-it"?[`M0 122 C-24 94 ${-R} ${cy+R*.64} ${-R} ${cy} C${-R} ${cy-.55*R} ${-R*.54} ${cy-R} 0 ${cy-R} C${R*.54} ${cy-R} ${R} ${cy-.55*R} ${R} ${cy} C${R} ${cy+R*.64} 24 94 0 122`]
      :slug==="find-it"?[`M0 55 C${-R*.55} 55 ${-R} ${55-R*.48} ${-R} ${55-R} C${-R} ${55-R*1.55} ${-R*.55} ${55-2*R} 0 ${55-2*R} C${R*.55} ${55-2*R} ${R} ${55-R*1.55} ${R} ${55-R} C${R} ${55-R*.48} ${R*.55} 55 0 55 M${R*.65} 44 L${110+7*v} 116`]
      :slug==="validate-it"?[`M${-112+10*v} ${-7+21*v} C${-77+7*v} ${17+15*v} ${-46+6*v} ${67+14*v} ${-34+12*v} ${76+15*v} C${-6+v*11} ${65+7*v} ${58+v*9} ${-37+7*v} ${109+10*v} ${-97+21*v}`]
      :[`M${-124} ${39+v*35} C-64 ${39+v*28} -22 ${60+v*21} 0 22 C24 ${-3+v*18} 37 ${-60+v*18} 94 ${-71+v*26} M${55+v*5} ${-99+v*11} L${101+v*8} ${-74+v*16} L${75+v*9} ${-33+v*9}`];
      return paths.map((d,j)=><path key={`${i}-${j}`} d={d} pathLength={1} strokeWidth="1.25" opacity={.57+.3*i/24} style={{"--branch-delay":`${i*13}ms`} as React.CSSProperties}/>);
    })}
    {slug==="create-it"&&<><circle cx="0" cy="-35" r="24" strokeWidth="1.4"/><circle cx="0" cy="-35" r="9" fill="currentColor" stroke="none"/></>}
  </svg>;
}
