import Link from "next/link";
import HomeRibbon from "./HomeRibbon";
import styles from "./home.module.css";

export default function HomeHero() {
  return (
    <section className={styles.track} aria-labelledby="home-title">
      <div className={styles.hero}>
        <div className={styles.words} data-cinematic-words>
          <p className={styles.kicker}>The Modern Business Architect</p>
          <h1 id="home-title">You’ve got a{" "}<br /><strong>business idea.</strong></h1>
          <Link href="/work">Let’s make it exist.</Link>
        </div>
        {/* The static M is the default. HomeRibbon enhances it when prefers-reduced-motion allows. */}
        <div className={styles.art} data-cinematic-art aria-hidden="true"><HomeRibbon /></div>
        <span className={styles.cue} data-cinematic-cue aria-hidden="true">Scroll</span>
      </div>
    </section>
  );
}
