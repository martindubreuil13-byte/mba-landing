import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
const display=Space_Grotesk({subsets:["latin"],variable:"--life-display"});
const body=DM_Sans({subsets:["latin"],variable:"--life-body"});
import ConsentPreferencesLink from "@/app/components/ConsentPreferencesLink";
import Drafting from "@/app/components/life/Drafting";
import Experiment from "@/app/components/life/Experiment";
import Invitation from "@/app/components/life/Invitation";
import styles from "@/app/components/life/life.module.css";
import { LibraryToolStructuredData } from "@/app/components/resources/library-structured-data";
import { LIBRARY_TOOLS } from "@/app/lib/library/tools";
import { createPageMetadata } from "@/app/lib/seo";

const TITLE = "The Monday Experiment — The Modern Business Architect";
const DESCRIPTION =
  "How many more Mondays will you spend wishing it was Friday? An interactive experiment about work, time and the life you still have the opportunity to create.";

/** A free interactive tool: listed in the Library, the sitemap, llms.txt and Pick My Brain, and kept out of the main navigation. */
export const metadata: Metadata = {
  ...createPageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/life",
    image: { url: "/og/monday-experiment.png", width: 1200, height: 630, alt: "The Monday Experiment: one square, one Monday, one life.", type: "image/png" },
  }),
  title: { absolute: TITLE },
};

export default function LifePage() {
  // The site's footer and its question form follow every page; this module's styles leave them out here, so a quiet legal line stands in.
  return (
    <main className={`${styles.page} ${display.variable} ${body.variable}`}>
      <LibraryToolStructuredData tool={LIBRARY_TOOLS.find((t) => t.path === "/life")!} title={TITLE} description={DESCRIPTION} />
      <section className={styles.opening} aria-labelledby="experiment-heading">
        <Drafting />
        <p className={styles.presents}>The Modern Business Architect presents</p>
        <h1 id="experiment-heading" className={styles.title}>
          <span>The Monday</span> <em>Experiment.</em>
        </h1>
        <p className={styles.headline}>How many more Mondays will you spend wishing it was Friday?</p>
        <p className={styles.subtitle}>A little experiment about work, time and the life you still have the opportunity to create.</p>
        <p className={styles.motto}>
          <span>One square.</span> <span>One Monday.</span> <span>One life.</span>
        </p>
        <span aria-hidden="true" className={styles.thread} />
      </section>

      <Experiment invitation={<Invitation />} />

      <div className={styles.legal}>
        <a href="/privacy">Privacy</a>
        <ConsentPreferencesLink />
      </div>
    </main>
  );
}
