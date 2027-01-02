import Link from "next/link";
import AskDialog from "@/app/components/knowledge/AskDialog";
import ConsentPreferencesLink from "@/app/components/ConsentPreferencesLink";
import { GA_AVAILABLE } from "@/app/components/ConsentManager";
import styles from "./publicLegalFooter.module.css";

const SITE_YEAR = 2027;

/** The public footer is a single legal strip. Legacy fragments and the existing
 * private question affordance are retained without repeating the site menu. */
export default function PublicLegalFooter({ pathname, ownsAsk, focused }: { pathname: string; ownsAsk: boolean; focused: boolean }) {
  const home = pathname === "/";
  return <>
    {!home && !ownsAsk && <AskDialog />}
    <div className={styles.region}>
      {!home && !ownsAsk && !focused && <div className={styles.question}><a href="#ask">Ask me directly</a></div>}
      {pathname !== "/knowledge" && <a id="pick-my-brain" href="/knowledge#pick-my-brain" className={styles.legacy}>Knowledge Hub</a>}
      <footer className={styles.legal} aria-label="Legal information">
        <span>© {SITE_YEAR} Martin Dubreuil</span>
        <div className={styles.controls}>
          <Link href="/privacy">Privacy</Link>
          {GA_AVAILABLE && <span aria-hidden="true" className={styles.separator}>·</span>}
          <ConsentPreferencesLink/>
        </div>
      </footer>
    </div>
  </>;
}
