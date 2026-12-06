import type { Metadata } from "next";
import { createPageMetadata } from "@/app/lib/seo";

// The site name is added by the root title template, so the title is only the page's own. The page's structured data
// is emitted by app/resources/page.tsx: this layout also wraps every tool and resource page, and none of them is the index.
export const metadata: Metadata = createPageMetadata({
  title: "Free Resources",
  description: "Practical guides, tools and field notes for people building businesses — free to take away and use.",
  path: "/resources",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
