import { PageStructuredData } from "@/app/components/PageStructuredData";
import type { LibraryTool } from "@/app/lib/library/tools";
import { getResourceConfig } from "@/app/lib/resources/config";
import { getGuideContent } from "@/app/lib/resources/guides";
import type { Resource } from "@/app/lib/resources/types";
import { PRINCIPAL_NAME, SITE_URL, serializeJsonLd } from "@/app/lib/seo";

/**
 * Structured data for the Library, one entity per thing, described by what it is:
 *
 * - an interactive tool is a WebApplication (no price, rating, review or date: none is published);
 * - a downloadable resource is a CreativeWork;
 * - the page that shows either is a WebPage whose mainEntity points at it (see PageStructuredData);
 * - the Library index is a CollectionPage.
 *
 * Everything derives from the registry entry or the published resource, so a new tool or resource gets the same
 * data without further code. Only facts the site publishes are stated.
 */

const MARTIN = { "@type": "Person", "@id": `${SITE_URL}/#martin`, name: PRINCIPAL_NAME };
const BUSINESS = { "@type": "ProfessionalService", "@id": `${SITE_URL}/#business` };

export const toolId = (path: string) => `${SITE_URL}${path}#tool`;
export const resourceId = (path: string) => `${SITE_URL}${path}#resource`;

export function buildToolJsonLd(tool: LibraryTool) {
  const url = `${SITE_URL}${tool.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": toolId(tool.path),
    name: tool.title,
    description: tool.description,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    ...(tool.applicationCategory ? { applicationCategory: tool.applicationCategory } : {}),
    isAccessibleForFree: true,
    inLanguage: "en",
    creator: MARTIN,
    publisher: BUSINESS,
  };
}

/** The page and the tool it shows, for a tool listed in the Library registry. `title` and `description` are the page's own. */
export function LibraryToolStructuredData({ tool, title, description }: { tool: LibraryTool; title: string; description: string }) {
  return (
    <>
      <PageStructuredData name={title} description={description} path={tool.path} mainEntityId={toolId(tool.path)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildToolJsonLd(tool)) }} />
    </>
  );
}

/** For resources with a full online guide: reading time and the guide's sections. */
function onlineGuide(slug: string, path: string) {
  const config = getResourceConfig(slug);
  const content = config ? getGuideContent(slug) : null;
  if (!config || !content) return {};
  const heading = (parts: Array<string | { em: string }>) => parts.map((p) => (typeof p === "string" ? p : p.em)).join("");
  return {
    timeRequired: config.timeRequired,
    learningResourceType: config.kind,
    hasPart: content.sections.map((section) => ({
      "@type": "WebPageElement",
      "@id": `${SITE_URL}${path}#${section.id}`,
      url: `${SITE_URL}${path}#${section.id}`,
      name: section.kind === "invitation" ? section.heading : heading(section.heading),
    })),
  };
}

/**
 * The resource as a CreativeWork. `coverUrl` is the published cover artwork's public address, when there is one.
 * The audience is the owner's own wording, stated as an Audience, never as a claim about who the resource is for.
 */
export function buildResourceJsonLd(resource: Pick<Resource, "slug" | "title" | "short_description" | "audience">, coverUrl?: string | null) {
  const path = `/resources/${resource.slug}`;
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": resourceId(path),
    name: resource.title,
    description: resource.short_description,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    creator: MARTIN,
    publisher: BUSINESS,
    inLanguage: "en",
    isAccessibleForFree: true,
    ...(resource.audience ? { audience: { "@type": "Audience", audienceType: resource.audience } } : {}),
    ...(coverUrl ? { image: coverUrl } : {}),
    ...onlineGuide(resource.slug, path),
  };
}

export function ResourceStructuredData({
  resource,
  pageTitle,
  coverUrl,
}: {
  resource: Pick<Resource, "slug" | "title" | "short_description" | "audience">;
  pageTitle: string;
  coverUrl?: string | null;
}) {
  const path = `/resources/${resource.slug}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildResourceJsonLd(resource, coverUrl)) }} />
      <PageStructuredData
        name={pageTitle}
        description={resource.short_description}
        path={path}
        mainEntityId={resourceId(path)}
        imageUrl={coverUrl ?? undefined}
      />
    </>
  );
}
