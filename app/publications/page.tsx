import type { Metadata } from "next";
import Navigation from "@/app/components/Navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "@/app/components/publications/publications2027.module.css";
const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});
import { PageStructuredData } from "@/app/components/PageStructuredData";
import PublicationCatalogue from "@/app/components/publications/PublicationCatalogue";
import { listPublishedPublications } from "@/app/lib/publications/queries";
import type { PublicPublication } from "@/app/lib/publications/types";
import { createPageMetadata } from "@/app/lib/seo";

export const dynamic = "force-dynamic";

const title = "Publications";
const description = "Books and long-form work from The Modern Business Architect.";

async function load(): Promise<PublicPublication[]> {
  try {
    return await listPublishedPublications();
  } catch (error) {
    console.error("Publications: could not load the catalogue.", error);
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  // A catalogue with nothing in it is a thin page: keep it out of the index until there is something to list.
  const publications = await load();
  return createPageMetadata({ title, description, path: "/publications", index: publications.length > 0 });
}

export default async function PublicationsPage() {
  const publications = await load();

  return (
    <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`}>
      <PageStructuredData name={title} description={description} path="/publications" emit={publications.length > 0} />
      <Navigation />
      <div className="h-16" />
      <main className={styles.main}>
        <section className={styles.masthead}>
          <p className={styles.kicker}>Library</p>
          <Link href="/resources" className={styles.resources}>Free Resources &amp; Tools <ArrowRight size={18} aria-hidden="true"/></Link>
          <h1>Books &amp; Publications</h1>
          <p className={styles.description}>{description}</p>
        </section>
        <section aria-label="Catalogue">
          {publications.length > 0 ? (
            <PublicationCatalogue publications={publications} />
          ) : (
            <p className={styles.empty}>There are no publications to show yet.</p>
          )}
        </section>
      </main>
    </div>
  );
}
