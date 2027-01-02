/** Decorative equivalents of the approved offline waveform/speech-bubble marks.
 *  Static light SVG paths, with CSS-only once-through animation and no input delay. */
const {PI,sin}=Math;
const waves=Array.from({length:17},(_,i)=>{
  const k=i/16,v=2*k-1;
  const points=Array.from({length:121},(_,j)=>{
    const u=j/120,r=u*u*(3-2*u),envelope=sin(PI*u)**2;
    const ripple=sin(5*PI*u+1.4*PI+.39*v)*(.92*sin(1.68*PI*u-.96)+.42*v);
    return `${j?"L":"M"}${(310*u).toFixed(1)} ${(66-28*r+38*.85*envelope*(ripple+v*.47)).toFixed(1)}`;
  }).join(" ");
  return {d:points,opacity:.55+.37*k};
});
const bubbles=Array.from({length:5},(_,i)=>{
  const u=i/4;
  return {d:`M12 14 C${-8+7*u} ${10-3*u} ${-10+8*u} ${-11+3*u} 10 ${-15+6*u}
    C${39-6*u} ${-19+6*u} ${47-5*u} ${2-u} ${32-6*u} ${11-3*u}
    L33 19 L${22-2*u} ${13.5-3*u} L12 ${14-3*u}`,opacity:.84-.42*u};
});
export function TalkMarks(){
  return <>
    <svg className="talk-wave" aria-hidden="true" focusable="false" viewBox="0 0 310 112"
      fill="none" stroke="currentColor" strokeLinecap="round">
      {waves.map(({d,opacity},i)=><path key={i} d={d} strokeWidth=".84" opacity={opacity} pathLength={1}/>)}
    </svg>
    <svg className="talk-bubble" aria-hidden="true" focusable="false" viewBox="-7 -22 48 45"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {bubbles.map(({d,opacity},i)=><path key={i} d={d} strokeWidth=".84" opacity={opacity} pathLength={1}/>)}
      {[8.5,16.2,23.9].map(x=><circle key={x} cx={x} cy="-.1" r="1.66" fill="currentColor" stroke="none"/>)}
    </svg>
  </>;
}
