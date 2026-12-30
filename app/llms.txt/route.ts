import { isProductionDeployment } from "@/app/lib/deployment";
import { getLibraryCatalogue } from "@/app/lib/library/catalogue";
import { libraryLlmsSection } from "@/app/lib/library/discovery";
import { SITE_URL } from "@/app/lib/seo";
import { PROGRAMS, formatPrice, programPath } from "@/app/lib/service-programs/catalog";

const programLines = PROGRAMS.map(
  (p) => `- [${p.name}](${SITE_URL}${programPath(p)}): ${p.help} ${p.pricing.kind === "fixed" ? `Fixed fee ${formatPrice(p)}` : "Priced by written proposal"}; ${p.duration.toLowerCase()}.`,
).join("\n");

const opening = `# The Modern Business Architect

> Martin Dubreuil helps entrepreneurs and organizations examine, structure, validate and develop business ideas.

Canonical site: ${SITE_URL}
Principal: Martin Dubreuil

## Primary pages
- [Home](${SITE_URL}/)
- [Work with Martin: eight independent programs](${SITE_URL}/work)
- [About Martin Dubreuil](${SITE_URL}/martin)
- [Anonymized business cases](${SITE_URL}/cases)
- [Knowledge Hub: questions and answers, essays and site search](${SITE_URL}/knowledge)
- [Thinking and perspectives](${SITE_URL}/thinking)
- [Customer Architecture: When Complexity Is Cheap, Simplicity Becomes the Competitive Advantage](${SITE_URL}/thinking/customer-architecture-intelligent-simplicity): A firsthand NEST example of designing value around the customer, reducing friction, adoption and willingness to pay.
- [Answers to common business questions](${SITE_URL}/answers)
- [How do I start a consulting business after years in corporate? Choosing what to consult on, designing a first offer and building a business that fits](${SITE_URL}/answers/how-to-start-a-consulting-business-after-corporate)
- [How do I reach more potential customers? Why reaching more people takes more than posting more content: attention, interest and permission-based relationships](${SITE_URL}/answers/how-to-reach-more-potential-customers)
- [How can I bring property buyers and sellers together? Why to start with the problem that keeps them apart, how to find the gap worth solving, and how to test a small real version before building a platform](${SITE_URL}/answers/how-to-bring-property-buyers-and-sellers-together)
- [Start a conversation](${SITE_URL}/lets-talk)
- [Business Re-Architecture: AI and business redesign for established manufacturing and retail businesses](${SITE_URL}/business-rearchitecture)`;

const rest = `## Services: eight independent programs (start anywhere; none is a prerequisite for another)
${programLines}

## Discovery
- [Sitemap](${SITE_URL}/sitemap.xml)
- [Robots policy](${SITE_URL}/robots.txt)

Case details are anonymized or simplified where the site says this is necessary to protect confidentiality.
`;

// Built from the published catalogue (cached for a few minutes, see app/lib/library/catalogue.ts), so a new resource or
// book appears here without a code change. Not prerendered: the build never needs the database.
export const dynamic = "force-dynamic";

export async function GET() {
  // Like the sitemap, a non-production deployment reads no database for discovery: only the fixed tools are listed.
  // The catalogue loader never throws: if a source is down, that part is simply left out.
  const catalogue = isProductionDeployment() ? await getLibraryCatalogue() : { resources: [], publications: [] };
  const content = `${opening}\n\n${libraryLlmsSection(catalogue, SITE_URL)}\n\n${rest}`;
  return new Response(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
