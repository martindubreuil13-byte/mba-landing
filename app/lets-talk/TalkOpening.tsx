import { ArrowRight, CalendarCheck, Mail } from "lucide-react";
import { INTRO_BOOKING_MINUTES, introBookingPath } from "@/app/lib/booking";
import { TalkMarks } from "./TalkMarks";
import styles from "./talk.module.css";

export default function TalkOpening({ onWrite }: { onWrite: () => void }) {
  return (
    <section className={styles.opening} aria-labelledby="talk-title">
      <div className={styles.headline}>
        <p className={styles.kicker}>Martin Dubreuil</p>
        <div className={styles.titleLine}>
          <h1 id="talk-title">Let&rsquo;s <strong>talk.</strong></h1>
          <TalkMarks />
        </div>
      </div>
      <div className={styles.portrait}>
        {/* The approved smiling portrait, without alterations to proportions or features.
            The offset is a separate CSS layer. This small optimized image keeps the first
            screen immediate and does not include private file metadata. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/contact/martin-smiling.webp" width={1086} height={1448}
          alt="Martin Dubreuil smiling" fetchPriority="high" />
      </div>
      <p className={styles.lead}>You don&rsquo;t need to have it figured out.<br />That&rsquo;s rather the point.</p>
      <div className={styles.actions}>
        <section aria-labelledby="talk-book" className={styles.choice}>
          <CalendarCheck className={styles.choiceIcon} aria-hidden="true" strokeWidth={1.3}/>
          <div>
            <h2 id="talk-book">Book a conversation</h2>
            <p>A free {INTRO_BOOKING_MINUTES}-minute introduction on Zoom.</p>
            <a className={styles.primary} href={introBookingPath()}>See available times <ArrowRight aria-hidden="true" strokeWidth={1.5}/></a>
          </div>
        </section>
        <section aria-labelledby="talk-write" className={styles.choice}>
          <Mail className={styles.choiceIcon} aria-hidden="true" strokeWidth={1.3}/>
          <div>
            <h2 id="talk-write">Prefer to write?</h2>
            <p>I&rsquo;ll reply personally within 48 hours.</p>
            <a className={styles.secondary} href="#write" onClick={onWrite}>Write a message <ArrowRight aria-hidden="true" strokeWidth={1.5}/></a>
          </div>
        </section>
      </div>
    </section>
  );
}
