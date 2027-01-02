import styles from "./work.module.css";

export default function WorkCompass({ angle=-48, small=false }:{angle?:number;small?:boolean}){
  const ticks=Array.from({length:96},(_,i)=>{
    const a=i*2*Math.PI/96,outer=96.1,inner=outer-(i%12===0?15:i%4===0?8.6:4.1);
    return <line key={i} x1={outer*Math.cos(a)} y1={outer*Math.sin(a)} x2={inner*Math.cos(a)} y2={inner*Math.sin(a)}
      opacity={i%4===0?.86:.48} strokeWidth={i%12===0?.65:.4}/>;
  });
  return <svg className={`${styles.compass} ${small?styles.smallCompass:""}`} viewBox="-119 -119 238 238" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeLinecap="round">
    <g className={styles.compassDial}>
      {[99.8,111.5,78.5].map((r,i)=><circle key={r} r={r} opacity={i===0?.7:.29} strokeWidth=".5" />)}
      {ticks}
      {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <circle key={i} cx={111.5*Math.cos(a)} cy={111.5*Math.sin(a)} r={i%2===0?.9:.55} fill="currentColor" stroke="none" opacity=".8"/>;})}
      <path d="M-72 0H72M0-72V72" strokeWidth=".4" opacity=".43"/>
    </g>
    <g transform={`rotate(${angle})`}>
      <g className={styles.compassNeedle}>
        {Array.from({length:19},(_,i)=>{const p=i/18,k=2*p-1;return <path key={i} d={`M-79 0 C-60 ${12*k} -19 ${15.5*k} 0 ${15.5*k} C25 ${15.5*k} 48 ${5.2*k} 87 0`}
          opacity={.55+.36*p} strokeWidth={i%6===0?.65:.4}/>;})}
        <circle r="6.8" className={styles.compassHub} strokeWidth=".7"/>
        <circle r="2.3" fill="currentColor" stroke="none"/>
        <path d="M87 0H112.5" strokeWidth=".55" opacity=".62"/>
        <circle cx="112" r="1.4" fill="currentColor" stroke="none"/>
      </g>
    </g>
  </svg>;
}
