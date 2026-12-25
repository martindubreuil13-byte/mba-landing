import { LINKEDIN_URL, PRINCIPAL_KNOWS_ABOUT, PRINCIPAL_ROLE, IDENTITY_STATEMENT, SUBSTACK_URL } from "@/app/lib/identity";
import { PRINCIPAL_NAME, SITE_NAME, SITE_URL } from "@/app/lib/seo";

/** The site-wide JSON-LD graph, emitted once by the root layout. Page-level data refers to these nodes by @id. */
export const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: "Business architecture for turning ideas into structured, executable and viable businesses.",
      publisher: { "@id": `${SITE_URL}/#business` },
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#martin`,
      name: PRINCIPAL_NAME,
      url: `${SITE_URL}/martin`,
      image: `${SITE_URL}/images/martin-dubreuil-brand-portrait-primary.png`,
      jobTitle: PRINCIPAL_ROLE,
      description: IDENTITY_STATEMENT,
      knowsAbout: [...PRINCIPAL_KNOWS_ABOUT],
      worksFor: { "@id": `${SITE_URL}/#business` },
      sameAs: [LINKEDIN_URL, SUBSTACK_URL],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: "Business architecture and business coaching for entrepreneurs, by Martin Dubreuil.",
      founder: { "@id": `${SITE_URL}/#martin` },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#business-architecture-service`,
      name: "Business Architecture",
      serviceType: "Business Architecture",
      description:
        "Validation, structure, and execution support for new business ventures—testing what's worth building, architecting how the business will work, and making it exist.",
      provider: { "@id": `${SITE_URL}/#business` },
      url: `${SITE_URL}/work`,
    },
  ],
};
