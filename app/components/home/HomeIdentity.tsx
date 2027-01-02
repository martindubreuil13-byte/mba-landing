import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { IDENTITY_STATEMENT } from "@/app/lib/identity";
import HomePassageReveal from "./HomeContinuation";
import styles from "./home.module.css";
import cinematic from "./cinematic.module.css";

export function HomeIdentityScene() {
  return <section aria-labelledby="home-identity" className={cinematic.person}>
    <h2 id="home-identity" className={cinematic.name}>
      <span data-cinematic-letter className={cinematic.initial}>M<span data-cinematic-baseline className={cinematic.baseline} aria-hidden="true"/></span><span className={cinematic.rest}>artin Dubreuil</span>
    </h2>
    <p className={cinematic.role}>The Modern Business Architect.</p>
    <p className={cinematic.promise}>I take business ideas and architect them into existence.</p>
  </section>;
}
export function HomeIdentityDetails() {
  return <section aria-label="Working together" className={cinematic.details}>
    <HomePassageReveal>
      <p data-passage>I work with first-time founders, startup teams, professionals building their own practice, and small and mid-sized businesses looking to modernize.</p>
      <p data-passage>Whether your idea is still in your head or your business has been running for years, we start where you are.</p>
      <p data-passage>Together, we test your assumptions with customers, design a business model that makes money, and build a plan to reach your market. Then we put it to work.</p>
      <Link className={styles.talk} href="/lets-talk">Let’s talk <ArrowUpRight aria-hidden size={20} strokeWidth={1.5}/></Link>
    </HomePassageReveal>
    <div className={styles.more}>
      <p>{IDENTITY_STATEMENT}</p>
      <div className={styles.links}>
        <Link href="/martin">About Martin →</Link>
        <Link href="/work">Ways to work together →</Link>
        <Link href="/knowledge">Explore the Knowledge Hub →</Link>
      </div>
    </div>
  </section>;
}
