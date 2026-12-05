import Image from "next/image";
import Link from "next/link";
import { NAV_CTA } from "@/app/components/navigation-structure";
import styles from "./life.module.css";

/** After the experiment has had its say: a few words from the person behind it, and the site's own way to talk. No form here. */
export default function Invitation() {
  return (
    <section aria-labelledby="invitation-heading" className={styles.invitation}>
      <div className={styles.letter}>
        <div className={styles.words}>
          <p className={styles.label}>A personal invitation</p>
          <h2 id="invitation-heading">Let&rsquo;s talk about your Mondays.</h2>
          <div className={styles.body}>
            <p>Hi, I&rsquo;m Martin. I&rsquo;m a Business Architect.</p>
            <p>I architect businesses. I build them alongside entrepreneurs. And I use AI to make things possible that weren&rsquo;t possible before.</p>
            <p>But before we architect your business, there&rsquo;s something far more important to architect.</p>
            <p className={styles.you}>You. The entrepreneur.</p>
            <p>Because building a successful business means very little if you end up creating another job you want to escape from.</p>
            <p>I&rsquo;d rather help you build something that makes you look forward to your remaining Mondays.</p>
          </div>
          <p className={styles.curious}>Curious about how I work?</p>
          <Link href={NAV_CTA.href} prefetch={false} className={styles.invite}>
            Let&rsquo;s have a talk <span aria-hidden="true">→</span>
          </Link>
          <p className={styles.aside}>First conversation on me.</p>
          <p className={styles.byline}>
            <strong>Martin Dubreuil</strong>
            <span>The Modern Business Architect</span>
          </p>
        </div>
        <figure className={styles.portrait}>
          <Image src="/images/martin-dubreuil-brand-portrait-primary.png" alt="Martin Dubreuil" width={1536} height={1024} sizes="(min-width: 64rem) 52rem, 150vw" />
        </figure>
      </div>
    </section>
  );
}
