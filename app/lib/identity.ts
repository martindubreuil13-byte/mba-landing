import { PRINCIPAL_NAME } from "./seo";

/**
 * The professional identity, stated once. Everything visible (homepage, About page, author attribution) and everything
 * machine-readable (Person and ProfessionalService data) reads from here, so the two cannot drift apart.
 *
 * Only facts the site already substantiates belong here. Deliberately NOT included until the owner confirms them:
 * degrees or certifications, years of experience, named ventures, location, any AI-coaching service, and any
 * relationship with MINDRA.
 */
export const PRINCIPAL_ROLE = "Business Architect & Business Coach";
export const PRINCIPAL_SPECIALTY = "specializing in entrepreneurship and AI-enabled businesses";
export const IDENTITY_STATEMENT = `${PRINCIPAL_NAME} is a ${PRINCIPAL_ROLE}, ${PRINCIPAL_SPECIALTY}.`;

/** What the work is. Taken from the site's own description and its Work page. */
export const DISCIPLINE_SUMMARY =
  "Business Architecture is the discipline of testing what is worth building, architecting how the business will work, and making it exist.";
export const WHO_HE_WORKS_WITH =
  "He works with people considering entrepreneurship, founders building businesses, and established companies that need significant change.";

export const LINKEDIN_URL = "https://www.linkedin.com/in/martin-dubreuil-ba643724/";
export const SUBSTACK_URL = "https://dubreuil.substack.com/";

/** Topics the published Answers, essays, programs and books actually cover. */
export const PRINCIPAL_KNOWS_ABOUT = [
  "Business architecture",
  "Entrepreneurship",
  "Business idea validation",
  "Starting a business after a corporate career",
  "Artificial intelligence in business",
  "Business development",
] as const;
