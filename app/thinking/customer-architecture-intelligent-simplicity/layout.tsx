import { PageStructuredData } from "@/app/components/PageStructuredData";
import { SITE_URL, PRINCIPAL_NAME, SITE_NAME, serializeJsonLd } from "@/app/lib/seo";
import type { Metadata } from "next";

const title = "Customer Architecture: Simplicity as Competitive Advantage | Martin Dubreuil";
const headline = "Customer Architecture: When Complexity Is Cheap, Simplicity Becomes the Competitive Advantage";
const alternativeHeadline = "Building something has never been easier. Getting a customer to actually use it has never been more important.";
const description = "When creation costs fall, the competitive edge shifts to simplicity. How Customer Architecture designs around customer reality, friction, value delivery, adoption and willingness to pay.";
const path = "/thinking/customer-architecture-intelligent-simplicity";
const canonicalUrl = `${SITE_URL}${path}`;
const ogImageUrl = "/og/modern-business-architect.png";
const published = "2026-12-30";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    type: "article",
    siteName: SITE_NAME,
    locale: "en_US",
    authors: [PRINCIPAL_NAME],
    publishedTime: published,
    modifiedTime: published,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImageUrl],
    creator: "@martindubreuil",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const articleStructuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    headline,
    alternativeHeadline,
    description,
    url: canonicalUrl,
    image: `${SITE_URL}${ogImageUrl}`,
    datePublished: published,
    dateModified: published,
    articleSection: "Business Architecture",
    keywords: [
      "customer architecture",
      "simplicity",
      "product adoption",
      "customer reality",
      "friction",
      "willingness to pay",
      "value delivery",
      "business architecture",
      "intelligent simplicity",
    ],
    about: [
      { "@type": "Thing", name: "Customer Architecture" },
      { "@type": "Thing", name: "Product adoption and simplicity" },
      { "@type": "Thing", name: "Business architecture" },
    ],
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#martin`,
      name: PRINCIPAL_NAME,
    },
    publisher: {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
    },
    inLanguage: "en",
    isAccessibleForFree: true,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleStructuredData) }}
      />
      <PageStructuredData name={title} description={description} path={path} mainEntityId={`${canonicalUrl}#article`} />
      {children}
    </>
  );
}
