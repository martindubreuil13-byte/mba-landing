import { PRINCIPAL_NAME, createPageMetadata } from "@/app/lib/seo";
import { IDENTITY_STATEMENT, PRINCIPAL_ROLE } from "@/app/lib/identity";

const title = `${PRINCIPAL_NAME}, ${PRINCIPAL_ROLE}`;
const description = IDENTITY_STATEMENT;
export const metadata = createPageMetadata({ title, description, path: "/martin" });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
