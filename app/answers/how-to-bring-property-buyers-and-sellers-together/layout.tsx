import type { Metadata } from "next";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import { PRINCIPAL_NAME, SITE_NAME, SITE_URL, createPageMetadata, serializeJsonLd } from "@/app/lib/seo";
import { DIRECT_ANSWER, HEADLINE, META_DESCRIPTION, META_TITLE, MODIFIED, PATH, PUBLISHED } from "./content";

const canonicalUrl = `${SITE_URL}${PATH}`;
const ogImageUrl = `${SITE_URL}/og/modern-business-architect.png`;
const base = createPageMetadata({ title: META_TITLE, description: META_DESCRIPTION, path: PATH });

export const metadata: Metadata = {
  ...base,
  // The approved meta title is used exactly, without the site-name suffix.
  title: { absolute: META_TITLE },
  authors: [{ name: PRINCIPAL_NAME, url: `${SITE_URL}/martin` }],
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    url: canonicalUrl,
    type: "article",
    siteName: SITE_NAME,
    locale: "en_US",
    authors: [PRINCIPAL_NAME],
    publishedTime: PUBLISHED,
    modifiedTime: MODIFIED,
    images: [{ url: ogImageUrl, width: 1200, height: 630, alt: "The Modern Business Architect — Ideas are easy. Businesses are architected.", type: "image/png" }],
  },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION, images: [ogImageUrl], creator: "@martindubreuil" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: HEADLINE,
      description: META_DESCRIPTION,
      abstract: DIRECT_ANSWER,
      url: canonicalUrl,
      image: ogImageUrl,
      datePublished: PUBLISHED,
      dateModified: MODIFIED,
      author: { "@type": "Person", "@id": `${SITE_URL}/#martin`, name: PRINCIPAL_NAME, url: `${SITE_URL}/martin` },
      publisher: { "@type": "ProfessionalService", "@id": `${SITE_URL}/#business`, name: SITE_NAME },
      articleSection: "Answers",
      about: [{ "@type": "Thing", name: "Business Architecture" }, { "@type": "Thing", name: "Business idea validation" }, { "@type": "Thing", name: "Real estate" }],
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Answers", item: `${SITE_URL}/answers` },
        { "@type": "ListItem", position: 3, name: HEADLINE, item: canonicalUrl },
      ],
    },
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <PageStructuredData name={META_TITLE} description={META_DESCRIPTION} path={PATH} />
      {children}
    </>
  );
}
