import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "./cases2027.module.css";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import { createPageMetadata, SITE_NAME } from "@/app/lib/seo";

const title = "Business Architecture Cases";
const description = "Anonymized cases showing how evidence and business architecture can kill, find, validate, evolve or create an opportunity.";
export const metadata = {
  ...createPageMetadata({ title, description, path: "/cases" }),
  title: { default: title, template: `%s | ${SITE_NAME}` },
};

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${home.home} ${display.variable} ${label.variable} ${body.variable} ${styles.frame}`}>{children}</div>;
}
