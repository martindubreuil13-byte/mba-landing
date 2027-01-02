import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { IDENTITY_STATEMENT } from "@/app/lib/identity";
import styles from "./home.module.css";

export default function HomeIdentity() {
  return (
    <section aria-labelledby="home-identity" className={styles.identity}>
      <div className={styles.intro}>
        <h2 id="home-identity">
          I’m Martin Dubreuil,{" "}<br />
          <strong>a business architect.</strong>
        </h2>
        <div className={styles.story}>
          <p>I work with first-time founders, startup teams, professionals moving into consulting, and owners of small and mid-sized businesses.</p>
          <p>Together, we shape what you sell, test it with customers and build the tools and processes to deliver it. We decide where people need to make the call and where AI can do the work. That’s what I mean by architected intelligence.</p>
        </div>
        <p className={styles.promise}>Then we make it better.</p>
        <Link className={styles.talk} href="/lets-talk">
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
