import { Fragment, type ReactNode } from "react";
import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import ResourcesIndexList, {
  type ResourceListItem,
} from "@/app/components/resources/ResourcesIndexList";
import FeaturedAssessmentCard from "@/app/components/resources/FeaturedAssessmentCard";
import FeaturedNapkinCard from "@/app/components/resources/FeaturedNapkinCard";
import FeaturedMondayCard from "@/app/components/resources/FeaturedMondayCard";
import LibraryToolCard from "@/app/components/resources/LibraryToolCard";
import LibraryCollections, { type LibraryCollection } from "@/app/components/resources/LibraryCollections";
import { LIBRARY_TOOLS } from "@/app/lib/library/tools";
import { classifyResources } from "@/app/lib/resources/collections";
import { listPublishedResources } from "@/app/lib/resources/queries";
import { getResourceCoverUrl } from "@/app/lib/resources/storage";

export const dynamic = "force-dynamic";

/** The tools that have a card of their own, by registry id. A registered tool without one gets the plain card. */
const TOOL_CARDS: Record<string, ReactNode> = {
  "reality-check": <FeaturedAssessmentCard />,
  "napkin-principle": <FeaturedNapkinCard />,
  "monday-experiment": <FeaturedMondayCard />,
};

export default async function ResourcesPage() {
  const resources = await listPublishedResources();

  const items: ResourceListItem[] = resources.map((r) => ({
    slug: r.slug,
    title: r.title,
    short_description: r.short_description,
    resource_type: r.resource_type,
    audience: r.audience,
    coverUrl: getResourceCoverUrl(r),
  }));

  const { guides, worksheets, other } = classifyResources(items);

  // Every count comes from what the collection holds, so an empty one drops out of the page and the selector.
  // The Library's order and count come from the tool registry (app/lib/library/tools.ts).
  const tools = LIBRARY_TOOLS.map((tool) => <Fragment key={tool.id}>{TOOL_CARDS[tool.id] ?? <LibraryToolCard tool={tool} />}</Fragment>);
  const downloads = (id: string, title: string, resources: ResourceListItem[], layout?: "sheets"): LibraryCollection => ({
    id,
    title,
    count: resources.length,
    content: <ResourcesIndexList resources={resources} layout={layout} />,
  });
  const collections = [
    { id: "interactive-tools", title: "Interactive Tools", count: tools.length, content: <div className="grid gap-5 md:gap-7">{tools}</div> },
    downloads("guides", "Guides", guides),
    downloads("worksheets-and-templates", "Worksheets & Templates", worksheets, "sheets"),
    downloads("more-resources", "More Resources", other),
  ].filter((collection) => collection.count > 0);

  return (
    <>
      <PageStructuredData
        name="Free Resources | The Modern Business Architect"
        description="Practical guides, tools and field notes for people building businesses — free to take away and use."
        path="/resources"
        pageType="CollectionPage"
      />
      <Navigation />
      <div className="h-16" />
      <main data-progressive-reveal className="w-full bg-[#f5f1ed] text-[#1a1816]">

        {/* OPENING */}
        <section className="w-full px-5 pb-8 pt-10 md:px-12 md:pb-12 md:pt-20 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-[#6b1f1f] md:mb-6">
              <span aria-hidden="true" className="h-px w-10 bg-[#6b1f1f]" />
              Resources
            </p>
            <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
              <h1 className="font-serif text-[2.75rem] leading-none tracking-tight md:text-7xl">
                Free Resources
              </h1>
              <p className="max-w-md text-base leading-relaxed text-[#1a1816]/70 md:text-xl lg:justify-self-end lg:border-l lg:border-[#1a1816]/20 lg:pl-6">
                Practical guides, tools and field notes for people building businesses.
              </p>
            </div>
          </div>
        </section>

        {/* RESOURCES */}
        <LibraryCollections
          collections={collections}
          // With nothing to download, the list shows its "on its way" note.
          note={items.length === 0 ? <ResourcesIndexList resources={items} /> : null}
        />

      </main>
    </>
  );
}
