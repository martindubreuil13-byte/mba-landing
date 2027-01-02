import styles from "./resources2027.module.css";

/** Decorative illustrations: their explanatory captions carry the meaning in real text. */
export function PaperFan(){
  return <svg aria-hidden="true" viewBox="0 0 300 260" className={styles.fan} fill="none">
    {Array.from({length:21},(_,i)=><rect key={i} x="118" y="20" width="64" height="200" rx="2" stroke="currentColor" strokeWidth=".6" opacity={.33+i*.023} transform={`rotate(${(i-10)*7.3} 150 217)`} style={{"--fan-order":i} as React.CSSProperties}/>)}
  </svg>;
}

export function RealityDial(){
  return <svg aria-hidden="true" viewBox="0 0 180 140" fill="none">
    {Array.from({length:13},(_,i)=><g key={i} transform={`rotate(${i*360/13} 90 70)`}>
      <path d="M80 17 H100" stroke="currentColor" strokeWidth="6" strokeLinecap="butt" opacity={.65}/>
      <path d="M90 27 V33" stroke="currentColor" opacity={.7}/>
      <circle cx="90" cy="39" r="1.2" fill="currentColor" opacity={.45}/>
    </g>)}
    <circle cx="90" cy="70" r="42" stroke="currentColor" strokeDasharray="2 9" opacity=".26"/>
    <text x="90" y="75" fill="currentColor" fontSize="27" fontWeight="600" textAnchor="middle">13</text>
    <text x="90" y="88" fill="currentColor" fontSize="7" letterSpacing="2" textAnchor="middle">QUESTIONS</text>
  </svg>;
}

export function FoldedNapkin(){
  return <svg aria-hidden="true" viewBox="0 0 180 140" fill="none">
    <rect x="35" y="21" width="114" height="95" fill="#98bccb" transform="rotate(10 92 68)"/>
    <g transform="rotate(-6 90 70)">
      <rect x="30" y="22" width="120" height="96" fill="#faf8f3"/>
      {Array.from({length:11},(_,i)=><path key={i} d={`M${35+i*11} 26 V114`} stroke="#ceecfb" strokeWidth=".75"/>)}
      {Array.from({length:8},(_,i)=><path key={i} d={`M34 ${30+i*12} H146`} stroke="#ceecfb" strokeWidth=".75"/>)}
      <path d="M139 22 V38 H150" stroke="#b4a4ae" fill="#e4dbe0"/>
      <text x="90" y="41" fill="#702244" fontSize="8" letterSpacing="1.4" textAnchor="middle">EXAMPLE</text>
      <text x="90" y="58" fill="#33101e" fontSize="13" textAnchor="middle">$3,000 ÷ $6</text>
      <path d="M52 62 H128" stroke="#702244" strokeWidth=".7"/>
      <text x="90" y="88" fill="#702244" fontSize="28" fontWeight="600" textAnchor="middle">500</text>
      <ellipse cx="90" cy="83" rx="45" ry="19" stroke="#702244" strokeWidth=".9" transform="rotate(-7 90 83)"/>
      <text x="90" y="108" fill="#33101e" fontSize="8" letterSpacing="1" textAnchor="middle">SALES / MONTH</text>
    </g>
  </svg>;
}

export function MondayCalendar(){
  return <svg aria-hidden="true" viewBox="0 0 180 140" fill="none">
    <g transform="rotate(-6 90 70)"><rect x="35" y="20" width="116" height="101" fill="#b892a5"/></g>
    <g transform="rotate(3 90 70)">
      <rect x="30" y="20" width="120" height="96" fill="#faf8f3"/>
      <path d="M30 20H150V45H30Z" fill="#2d0b19"/>
      <text x="90" y="35" fill="#faf8f3" fontSize="9" letterSpacing="2" textAnchor="middle">MONDAYS</text>
      <path d="M45 16V28M135 16V28" stroke="#702244" strokeWidth="5" strokeLinecap="round"/>
      {Array.from({length:52},(_,i)=><rect key={i} x={36+(i%13)*8.35} y={53+Math.floor(i/13)*10.4} width="6.4" height="7" fill={i<26?"#702244":"#ceecfb"}/>)}
      <text x="90" y="108" fill="#702244" fontSize="8" letterSpacing="1.1" textAnchor="middle">ONE YEAR · 52 MONDAYS</text>
    </g>
  </svg>;
}
