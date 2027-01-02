import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import home from "@/app/components/home/home.module.css";
import styles from "@/app/components/knowledge/thinking2027.module.css";
import Navigation from "@/app/components/Navigation";
import AskDialog from "@/app/components/knowledge/AskDialog";
import ThinkingSpread from "@/app/components/knowledge/ThinkingSpread";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

export default function ThinkingPage() {
  return (
    <div className={`${home.home} ${display.variable} ${label.variable} ${body.variable} ${styles.frame}`}>
      <Navigation />
      <main>
        <ThinkingSpread />
        <AskDialog />
      </main>
    </div>
  );
}
