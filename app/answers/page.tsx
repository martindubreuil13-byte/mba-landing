import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "@/app/components/knowledge/answers2027.module.css";
import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import AskDialog from "@/app/components/knowledge/AskDialog";
import QuestionsIndex from "@/app/components/knowledge/QuestionsIndex";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

export default function AnswersPage() {
  return (
    <div className={`${home.home} ${display.variable} ${label.variable} ${body.variable} ${styles.frame}`}>
      <PageStructuredData
        name="Answers | Martin Dubreuil"
        description="Clear, authoritative answers about business architecture: what it means, why it matters for entrepreneurs, and how it connects customer, offer, economics and execution."
        path="/answers"
      />
      <Navigation />
      <main>
        <QuestionsIndex />
        <AskDialog />
      </main>
    </div>
  );
}
