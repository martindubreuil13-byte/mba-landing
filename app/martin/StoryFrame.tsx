import { DM_Sans, Inter, Space_Grotesk } from "next/font/google";
import Navigation from "@/app/components/Navigation";
import home from "@/app/components/home/home.module.css";
import styles from "./story.module.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--display-face" });
const label = Inter({ subsets: ["latin"], variable: "--label-face" });
const body = DM_Sans({ subsets: ["latin"], variable: "--body-face" });

export default function StoryFrame({children}: {children: React.ReactNode}) {
  return <div className={`${home.home} ${display.variable} ${label.variable} ${body.variable} ${styles.story}`}>
    <Navigation />
    <main>{children}</main>
  </div>;
}
