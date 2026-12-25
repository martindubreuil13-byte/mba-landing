"use client";

import { usePathname } from "next/navigation";

/**
 * Shows its children only on an article inside a section ("/answers/some-answer"), never on the section's own index
 * ("/answers"). Section layouts wrap both, and a layout cannot tell which one it is rendering.
 */
export default function ArticleOnly({ base, children }: { base: string; children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const rest = pathname.startsWith(`${base}/`) ? pathname.slice(base.length + 1).replace(/\/$/, "") : "";
  return rest ? <>{children}</> : null;
}
