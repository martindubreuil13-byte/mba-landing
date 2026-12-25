import { PageStructuredData } from "@/app/components/PageStructuredData";
import { PRINCIPAL_NAME, SITE_URL, createPageMetadata } from "@/app/lib/seo";
import { IDENTITY_STATEMENT, PRINCIPAL_ROLE } from "@/app/lib/identity";

const title = `${PRINCIPAL_NAME}, ${PRINCIPAL_ROLE}`;
const description = IDENTITY_STATEMENT;
export const metadata = createPageMetadata({ title, description, path: "/martin" });

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* A profile page: the person it is about is the main entity (defined once, in the site-wide graph). */}
      <PageStructuredData name={title} description={description} path="/martin" pageType="ProfilePage" mainEntityId={`${SITE_URL}/#martin`} />
      {children}
    </>
  );
}
