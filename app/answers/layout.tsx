import ArticleOnly from "@/app/components/identity/ArticleOnly";
import AuthorAttribution from "@/app/components/identity/AuthorAttribution";
import { SITE_URL, SITE_NAME } from "@/app/lib/seo";
import type { Metadata } from "next";

const title = "Answers | Martin Dubreuil";
const description = "Clear, authoritative answers about business architecture: what it means, why it matters for entrepreneurs, and how it connects customer, offer, economics and execution.";
const path = "/answers";
const canonicalUrl = `${SITE_URL}${path}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // The /answers WebPage node belongs to the index page only (app/answers/page.tsx). Emitting it here put it,
  // twice, on every Answer, each of which describes itself in its own layout.
  return (
    <>
      {children}
      <ArticleOnly base="/answers">
        <AuthorAttribution />
      </ArticleOnly>
    </>
  );
}
