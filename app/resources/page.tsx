import { Fragment, type ReactNode } from "react";
import Navigation from "@/app/components/Navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "@/app/components/resources/resources2027.module.css";
import { PaperFan } from "@/app/components/resources/ResourceArt";
const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});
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
    { id: "interactive-tools", title: "Interactive Tools", count: tools.length, content: <div className={styles.tools}>{tools}</div> },
    downloads("guides", "Guides", guides),
    downloads("worksheets-and-templates", "Worksheets & Templates", worksheets, "sheets"),
    downloads("more-resources", "More Resources", other),
  ].filter((collection) => collection.count > 0);

  return (
    <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`}>
      <PageStructuredData
        name="Free Resources | The Modern Business Architect"
        description="Practical guides, tools and field notes for people building businesses — free to take away and use."
        path="/resources"
        pageType="CollectionPage"
      />
      <Navigation />
      <div className="h-16" />
      <main className={styles.main}>
        <header className={styles.opening}>
          <p className={styles.kicker}>Library</p>
          <h1>Free <strong>resources.</strong></h1>
          <p className={styles.lead}>Practical guides, tools and field notes for people building businesses.</p>
          <PaperFan/>
          <Link href="/publications" className={styles.books}>Books &amp; Publications <ArrowRight aria-hidden="true" size={19}/></Link>
        </header>
        <div className={styles.content}>
          <LibraryCollections
            collections={collections}
            note={items.length === 0 ? <ResourcesIndexList resources={items} /> : null}
          />
        </div>
      </main>
    </div>
  );
}
