import type { Metadata } from "next";
import Navigation from "@/app/components/Navigation";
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
    <>
      <PageStructuredData name={title} description={description} path="/publications" emit={publications.length > 0} />
      <Navigation />
      <div className="h-16" />
      <main data-progressive-reveal className="w-full bg-[#f5f1ed] text-[#1a1816]">
        {/* OPENING: built like the Resources masthead, the Library's other department. */}
        <section className="w-full px-5 pb-8 pt-10 md:px-12 md:pb-12 md:pt-20 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] md:mb-6">
              <span aria-hidden="true" className="h-px w-10 bg-[#6b1f1f]" />
              The Modern Business Architect
            </p>
            <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
              <h1 className="font-serif text-[2.75rem] font-normal leading-none tracking-tight md:text-7xl">Publications</h1>
              <p className="max-w-md text-base leading-relaxed text-[#1a1816]/70 md:text-xl lg:justify-self-end lg:border-l lg:border-[#1a1816]/20 lg:pl-6">
                {description}
              </p>
            </div>
          </div>
        </section>

        <section className="w-full px-5 pb-20 md:px-12 md:pb-28 lg:px-16" aria-label="Catalogue">
          <div className="mx-auto max-w-6xl border-t border-[#1a1816]/70">
            {publications.length > 0 ? (
              <PublicationCatalogue publications={publications} />
            ) : (
              <p className="max-w-xl pt-10 font-serif text-xl leading-relaxed text-[#1a1816]/75">
                There are no publications to show yet.
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
