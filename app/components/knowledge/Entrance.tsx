import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PickMyBrain from "@/app/components/PickMyBrain";
import { HubArt, PortalMark } from "./HubArt";
import styles from "./hub.module.css";

const PORTALS = [
  {href:"/answers", number:"01", label:"Questions & Answers", title:"What people ask me.", thinking:false},
  {href:"/thinking", number:"02", label:"Thinking", title:"How I see things.", thinking:true},
] as const;

/** Search is first; every result is supplied by the existing search. The other
 * paths, and the private question, remain independent of searching. */
export default function Entrance() {
  return (
    <section aria-labelledby="knowledge-heading" className={styles.opening}>
      <header className={styles.headline}>
        <p className={styles.kicker}>The Knowledge Hub</p>
        <div className={styles.titleLine}>
          <h1 id="knowledge-heading">Pick my <strong>brain.</strong></h1>
          <HubArt />
        </div>
        <p className={styles.intro}>Start with a question. <span>I may have answered it already.</span></p>
      </header>
      <div className={styles.entryGrid}>
        <PickMyBrain variant="hub"/>
        <nav aria-label="In the Knowledge Hub" className={styles.portals}>
          {PORTALS.map(portal=><Link key={portal.href} href={portal.href} className={styles.portal} data-thinking={portal.thinking}>
            <PortalMark thinking={portal.thinking}/>
            <span className={styles.portalText}>
              <span className={styles.portalLabel}>{portal.number} / {portal.label}</span>
              <h2>{portal.title}</h2>
            </span>
            <ArrowRight aria-hidden="true" size={23} className={styles.arrow} strokeWidth={1.5}/>
          </Link>)}
        </nav>
        <aside className={styles.privateAsk}>
          <p>Want to skip the search?</p>
          <a href="#ask">Ask me privately <ArrowRight size={17} aria-hidden="true" strokeWidth={1.6}/></a>
        </aside>
      </div>
    </section>
  );
}
