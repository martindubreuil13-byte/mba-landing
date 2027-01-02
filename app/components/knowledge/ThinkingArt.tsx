import styles from "./thinking2027.module.css";

export function ThinkingQuotes(){
  return <svg viewBox="-123 -87 246 166" className={styles.quotes} aria-hidden="true" focusable="false" fill="none" strokeLinecap="round">
    {Array.from({length:2},(_,j)=>Array.from({length:31},(_,i)=>{
      const k=i/30,v=2*k-1,off=j?51:-51;
      const p=[[41+3*v,-74+5*v],[-5+23*v,-52],[-20+22*v,-17-8*v],[-22+21*v,8-18*v],[8+56*v,26-35*v],[16+46*v,69],[1,69]].map(([x,y])=>[x+off,y]);
      return <path key={`${j}-${i}`} d={`M${p[0].join(" ")} C${p.slice(1,4).map(a=>a.join(" ")).join(" ")} C${p.slice(4).map(a=>a.join(" ")).join(" ")}`} pathLength={1} stroke={`rgb(${Math.round(55+78*k)} ${Math.round(17+17*k)} ${Math.round(33+41*k)})`} opacity={.66+.26*k} strokeWidth=".9" style={{animationDelay:`${j*95+i*12}ms`}}/>;
    }))}
  </svg>;
}
export function ArchiveBook(){
  return <svg viewBox="-246 -151 492 265" className={styles.book} aria-hidden="true" focusable="false" fill="none" strokeLinecap="round">
    {Array.from({length:25},(_,i)=>{
      const k=i/24;
      const p=[[-233+127*k,52-191*k],[-162+101*k,42-178*k],[-68+41*k,67-175*k],[-24+12*k,87-118*k],[-14+8*k,92-97*k],[-7+5*k,99-85*k],[0,101-79*k],[7-5*k,99-85*k],[14-8*k,92-97*k],[24-12*k,87-118*k],[68-41*k,67-175*k],[162-101*k,42-178*k],[233-127*k,52-191*k]];
      return <path key={i} d={"M"+p[0].join(" ")+" "+[1,4,7,10].map(j=>"C"+p.slice(j,j+3).map(a=>a.join(" ")).join(" ")).join(" ")} stroke="currentColor" opacity={.54+.22*k} strokeWidth="1.25"/>;
    })}
  </svg>;
}
