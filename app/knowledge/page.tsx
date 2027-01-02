import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "@/app/components/knowledge/hub.module.css";
import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import AskDialog from "@/app/components/knowledge/AskDialog";
import Entrance from "@/app/components/knowledge/Entrance";
import { createPageMetadata } from "@/app/lib/seo";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

const title = "Knowledge Hub";
const description = "Questions worth asking. Perspectives worth exploring. Knowledge worth building on: answers, essays and Pick My Brain from Martin Dubreuil.";
const path = "/knowledge";

export const metadata = createPageMetadata({ title, description, path });

export default function KnowledgePage() {
  return (
    <div className={`${home.home} ${display.variable} ${label.variable} ${body.variable} ${styles.frame}`}>
      <PageStructuredData name={title} description={description} path={path} />
      <Navigation />
      <main>
        <Entrance />
        <AskDialog />
      </main>
    </div>
  );
}
