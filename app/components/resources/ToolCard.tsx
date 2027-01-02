import Link from "next/link";
import styles from "./resources2027.module.css";

type Props = {
  href: string;
  id: string;
  title: string;
  children: React.ReactNode;
  illustration: React.ReactNode;
  effort: string;
  action: string;
  theme?: "plum" | "blue" | "rose";
};

/** One title-first link, with a separate accessible description and a decorative illustration. */
export default function ToolCard({ href, id, title, children, illustration, effort, action, theme = "blue" }: Props) {
  return (
    <Link href={href} aria-labelledby={`resource-title-${id}`} aria-describedby={`resource-copy-${id} resource-effort-${id}`} className={styles.tool}>
      <div className={styles.toolCopy}>
        <h3 id={`resource-title-${id}`}>{title}</h3>
        <div id={`resource-copy-${id}`} className={styles.toolDescription}>{children}</div>
      </div>
      <span className={styles.toolPicture} data-theme={theme} aria-hidden="true">{illustration}</span>
      <span id={`resource-effort-${id}`} className={styles.effort}>{effort}</span>
      <span className={styles.action}>{action} <span aria-hidden="true">→</span></span>
    </Link>
  );
}
