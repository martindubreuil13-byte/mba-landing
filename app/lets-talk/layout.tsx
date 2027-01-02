import { PageStructuredData } from "@/app/components/PageStructuredData";
import { createPageMetadata } from "@/app/lib/seo";
import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "./talk.module.css";
const display=Space_Grotesk({subsets:["latin"],variable:"--display-face"});
const label=Inter({subsets:["latin"],variable:"--label-face"});
const body=DM_Sans({subsets:["latin"],variable:"--body-face"});

const title = "Let's Talk";
const description = "Start a conversation with Martin Dubreuil about your idea, business or current situation.";
export const metadata = createPageMetadata({ title, description, path: "/lets-talk" });
export default function Layout({ children }: { children: React.ReactNode }) { return <div className={`${home.home} ${styles.frame} ${display.variable} ${label.variable} ${body.variable}`}><PageStructuredData name={title} description={description} path="/lets-talk" includeAuthor={false} />{children}</div>; }
