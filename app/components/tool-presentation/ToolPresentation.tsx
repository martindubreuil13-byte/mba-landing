import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import Navigation from "@/app/components/Navigation";
import { COFFEE_SHOP_EXAMPLE } from "@/app/lib/napkin/config";
import { formatCurrency, formatNumber } from "@/app/lib/napkin/format";
import { QUESTIONS } from "@/app/lib/assessment/config";
import home from "@/app/components/home/home.module.css";
import styles from "./tools2027.module.css";

const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});

function NapkinArt(){
  const ex=COFFEE_SHOP_EXAMPLE;
  return <svg aria-hidden="true" viewBox="0 0 260 190" className={styles.art}>
    <rect x="55" y="29" width="156" height="134" fill="#a8c8d8" transform="rotate(9 133 96)"/>
    <g transform="rotate(-5 130 95)">
      <rect x="43" y="28" width="172" height="134" rx="1" fill="#faf8f3"/>
      {Array.from({length:13},(_,i)=><path key={i} d={`M${48+i*13} 32 V157`} stroke="#ceecfb" strokeWidth=".85"/>)}
      {Array.from({length:10},(_,i)=><path key={i} d={`M47 ${36+i*13} H210`} stroke="#ceecfb" strokeWidth=".85"/>)}
      <text x="129" y="49" fill="#702244" fontSize="11" letterSpacing="1.3" textAnchor="middle">WORKED EXAMPLE</text>
      <text x="129" y="77" fill="#33101e" fontSize="15" textAnchor="middle">{formatCurrency(ex.month.total,"USD")} ÷ {formatCurrency(ex.transaction.moneyRemaining,"USD")}</text>
      <path d="M77 83H181" stroke="#702244" strokeWidth=".8"/>
      <ellipse cx="129" cy="109" rx="61" ry="23" stroke="#702244" strokeWidth="1" fill="none"/>
      <text x="129" y="119" fill="#702244" fontSize="35" fontWeight="600" textAnchor="middle">{formatNumber(ex.requiredPerMonth)}</text>
      <text x="129" y="145" fill="#33101e" fontSize="10" letterSpacing="1.4" textAnchor="middle">CUPS / MONTH</text>
    </g>
  </svg>;
}
function RealityArt(){
  const total=QUESTIONS.length;
  return <svg aria-hidden="true" viewBox="0 0 260 190" className={styles.art} fill="none">
    {Array.from({length:total},(_,i)=><g key={i} transform={`rotate(${i*360/total} 130 95)`}>
      <path d="M114 25H146" stroke="currentColor" strokeWidth="6" opacity=".68"/>
      <path d="M118 32H142" stroke="currentColor" strokeWidth=".9" opacity=".5"/>
      <path d="M130 40V48" stroke="currentColor" opacity=".7"/>
      <circle cx="130" cy="56" r="1.6" fill="currentColor" opacity=".63"/>
    </g>)}
    <circle cx="130" cy="95" r="58" stroke="currentColor" strokeDasharray="1 10" opacity=".38"/>
    <text x="130" y="105" textAnchor="middle" fill="currentColor" fontSize="43" fontWeight="600">{total}</text>
    <text x="130" y="122" textAnchor="middle" fill="currentColor" fontSize="9" letterSpacing="2.4">QUESTIONS</text>
  </svg>;
}

/** A server-rendered presentation frame only; the original client tool is passed through unmodified. */
export default function ToolPresentation({kind,children}:{kind:"napkin"|"reality";children:React.ReactNode}){
  const napkin=kind==="napkin";
  return <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`} data-tool-presentation={kind}>
    <Navigation/>
    <div className="h-16"/>
    <main className={styles.main}>
      <aside aria-hidden="true" className={styles.aside}>
        <p className={styles.kicker}>{napkin?"5–10 minute exercise":"13 questions · 4–6 minutes"}</p>
        <p className={styles.title}>{napkin?<>The Napkin <strong>Principle.</strong></>:<>The Business Idea <strong>Reality Check.</strong></>}</p>
        <div className={styles.artPanel} data-art={kind}>{napkin?<NapkinArt/>:<RealityArt/>}</div>
      </aside>
      <div className={styles.flow}>{children}</div>
    </main>
  </div>;
}
