import Navigation from "@/app/components/Navigation";
import ResourcesIndexList, {
  type ResourceListItem,
} from "@/app/components/resources/ResourcesIndexList";
import FeaturedAssessmentCard from "@/app/components/resources/FeaturedAssessmentCard";
import FeaturedNapkinCard from "@/app/components/resources/FeaturedNapkinCard";
import FeaturedMondayCard from "@/app/components/resources/FeaturedMondayCard";
import LibraryCollections, { type LibraryCollection } from "@/app/components/resources/LibraryCollections";
import { classifyResources } from "@/app/lib/resources/collections";
import { listPublishedResources } from "@/app/lib/resources/queries";
import { getResourceCoverUrl } from "@/app/lib/resources/storage";

export const dynamic = "force-dynamic";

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
  const tools = [
    <FeaturedAssessmentCard key="reality-check" />,
    <FeaturedNapkinCard key="napkin-principle" />,
    <FeaturedMondayCard key="monday-experiment" />,
  ];
  const downloads = (id: string, title: string, resources: ResourceListItem[]): LibraryCollection => ({
    id,
    title,
    count: resources.length,
    content: <ResourcesIndexList resources={resources} />,
  });
  const collections = [
    { id: "interactive-tools", title: "Interactive Tools", count: tools.length, className: "pb-8 md:pb-12", content: tools },
    downloads("guides", "Guides", guides),
    downloads("worksheets-and-templates", "Worksheets & Templates", worksheets),
    downloads("more-resources", "More Resources", other),
  ].filter((collection) => collection.count > 0);

  return (
    <>
      <Navigation />
      <div className="h-16" />
      <main data-progressive-reveal className="w-full bg-white text-[#1a1816]">

        {/* OPENING */}
        <section className="w-full px-6 md:px-12 lg:px-16 pt-40 pb-16 md:pt-56 md:pb-20">
          <div className="max-w-6xl">
            <div className="max-w-3xl">
              <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-8">
                Resources
              </p>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-light leading-tight tracking-tight mb-12">
                Free Resources
              </h1>
              <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/70">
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

        <div className="h-24 md:h-32" />
      </main>
    </>
  );
}
