import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "./guide2027.module.css";
import { createHash } from "node:crypto";
import type { Metadata } from "next";
import { getPublishedResourceBySlug } from "@/app/lib/resources/queries";
import { getPublicCoverUrl } from "@/app/lib/resources/storage";
import { createPageMetadata } from "@/app/lib/seo";
import { ResourceStructuredData } from "@/app/components/resources/library-structured-data";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

/**
 * Every published resource gets its own metadata, share image and structured data from what is published, so a
 * newly published resource needs nothing else. The share image is /resources/[slug]/og; its address carries a short
 * version of the cover's stored path so a replaced cover is fetched again by platforms that cache by address.
 */
function shareImage(resource: { slug: string; title: string; cover_image_path: string | null }) {
  const version = resource.cover_image_path ? `?v=${createHash("sha1").update(resource.cover_image_path).digest("hex").slice(0, 8)}` : "";
  return {
    url: `/resources/${resource.slug}/og${version}`,
    width: 1200,
    height: 630,
    alt: `${resource.title}${resource.cover_image_path ? ", cover" : ""}`,
    type: "image/png",
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getPublishedResourceBySlug(slug);

  if (!resource) {
    return { robots: { index: false, follow: false } };
  }

  return createPageMetadata({
    title: `${resource.title} | The Modern Business Architect`,
    description: resource.short_description,
    path: `/resources/${resource.slug}`,
    image: shareImage(resource),
  });
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resource = await getPublishedResourceBySlug(slug);

  if (!resource) return <>{children}</>;

  return (
    <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`}>
      <ResourceStructuredData
        resource={resource}
        pageTitle={`${resource.title} | The Modern Business Architect`}
        coverUrl={resource.cover_image_path ? getPublicCoverUrl(resource.cover_image_path) : null}
      />
      {children}
    </div>
  );
}
