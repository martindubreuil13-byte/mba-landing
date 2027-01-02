import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { IDENTITY_STATEMENT } from "@/app/lib/identity";
import styles from "./home.module.css";
import HomeContinuation from "./HomeContinuation";

export default function HomeIdentity() {
  return (
    <section aria-labelledby="home-identity" className={styles.identity}>
      <HomeContinuation />
      <div className={styles.intro}>
        <h2 id="home-identity">
          <span data-intro-reveal>I’m Martin Dubreuil,{" "}</span>
          <strong data-intro-reveal>The Modern Business Architect.</strong>
        </h2>
        <div className={styles.story}>
          <p data-intro-reveal>I work with first-time founders, startup teams, professionals building their own practice, and small and mid-sized businesses looking to modernize.</p>
          <p data-intro-reveal>Whether your idea is still in your head or your business has been running for years, we start where you are. Together, we test your assumptions with customers, design a business model that makes money, and build a plan to reach your market. Then we put it to work.</p>
        </div>
        <p className={styles.promise} data-intro-reveal>I take business ideas and architect them into existence.</p>
        <Link className={styles.talk} href="/lets-talk" data-intro-reveal>
          Let’s talk <ArrowUpRight aria-hidden size={20} strokeWidth={1.5} />
        </Link>
      </div>
      <div className={styles.more}>
        <p>{IDENTITY_STATEMENT}</p>
        <div className={styles.links}>
          <Link href="/martin">About Martin →</Link>
          <Link href="/work">Ways to work together →</Link>
          <Link href="/knowledge">Explore the Knowledge Hub →</Link>
        </div>
      </div>
    </section>
  );
}
