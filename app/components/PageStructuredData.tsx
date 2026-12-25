import { PRINCIPAL_NAME, SITE_NAME, SITE_URL, serializeJsonLd } from "@/app/lib/seo";

type PageStructuredDataProps = {
  name: string;
  description: string;
  path: string;
  includeAuthor?: boolean;
  emit?: boolean;
  /** "CollectionPage" for a page that lists things (the Library); "ProfilePage" for the page about a person. Default "WebPage". */
  pageType?: "WebPage" | "CollectionPage" | "ProfilePage";
  /**
   * The one thing this page is about, by its @id (a tool, a resource, a book). When given it replaces the default
   * "about the business" statement, so a page is never said to be about two different things.
   */
  mainEntityId?: string;
  /** Absolute address of the page's own image, when it has one. */
  imageUrl?: string;
};

export function PageStructuredData({
  name,
  description,
  path,
  includeAuthor = true,
  emit = true,
  pageType = "WebPage",
  mainEntityId,
  imageUrl,
}: PageStructuredDataProps) {
  // Do not emit WebPage entity for noindex placeholder pages
  if (!emit) {
    return null;
  }

  const url = new URL(path, SITE_URL).toString();
  const author = includeAuthor
    ? { "@id": `${SITE_URL}/#martin`, name: PRINCIPAL_NAME }
    : undefined;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": pageType,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : { about: { "@id": `${SITE_URL}/#business` } }),
    publisher: { "@id": `${SITE_URL}/#business`, name: SITE_NAME },
    inLanguage: "en",
  };

  if (author) {
    data.author = author;
  }
  if (imageUrl) {
    data.primaryImageOfPage = { "@type": "ImageObject", url: imageUrl };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
