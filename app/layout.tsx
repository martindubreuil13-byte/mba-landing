import type { Metadata } from "next";
import { PRINCIPAL_NAME, SITE_NAME, SITE_URL, serializeJsonLd } from "@/app/lib/seo";
import { siteStructuredData } from "@/app/site-structured-data";
import Footer from "@/app/components/Footer";
import AnalyticsPageview from "@/app/components/AnalyticsPageview";
import ConsentManager from "@/app/components/ConsentManager";
import IntelligenceTracker from "@/app/components/IntelligenceTracker";
import { NOINDEX_DIRECTIVE, isProductionDeployment } from "@/app/lib/deployment";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Business Architecture for entrepreneurs: test what's worth building, architect how the business will work, and make it exist.",
  authors: [{ name: PRINCIPAL_NAME }],
  creator: PRINCIPAL_NAME,
  alternates: { canonical: "/" },
  // Non-production deployments are never indexable (the X-Robots-Tag header in next.config.ts is the primary control).
  robots: isProductionDeployment() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    title: SITE_NAME,
    description:
      "Business Architecture for entrepreneurs: test what's worth building, architect how the business will work, and make it exist.",
    url: "/",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og/modern-business-architect.png",
        width: 1200,
        height: 630,
        alt: "The Modern Business Architect — Ideas are easy. Businesses are architected.",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description:
      "Business Architecture for entrepreneurs: test what's worth building, architect how the business will work, and make it exist.",
    images: ["/og/modern-business-architect.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isProduction = isProductionDeployment();
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        {isProduction ? null : (
          // Previews: explicit robots meta in addition to the X-Robots-Tag header, and no Google Analytics
          // (preview traffic must not appear in production analytics).
          <meta name="robots" content={NOINDEX_DIRECTIVE} />
        )}
      </head>
      <body className="min-h-full flex flex-col bg-[#f5f1ed] text-[#1a1816] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData) }}
        />
        {/* send_page_view is disabled above — this fires every page_view
            (initial loads and client-side navigations alike) with any
            UUID-shaped path segment redacted, so identifiers like an
            assessment result ID never reach analytics. */}
        <AnalyticsPageview />
        <IntelligenceTracker />
        <ConsentManager />
        {children}
        <Footer />
        <noscript>
          <style>{`[data-progressive-reveal] [style*="opacity:0"]:not([data-noscript-ignore]) { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
      </body>
    </html>
  );
}
