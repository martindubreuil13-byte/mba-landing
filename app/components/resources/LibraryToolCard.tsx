"use client";

import { motion } from "framer-motion";
import type { LibraryTool } from "@/app/lib/library/tools";
import ToolCard from "./ToolCard";

/**
 * The card for a registered tool that has no card of its own yet: the tool still appears in the Library, and in the
 * counts, the moment it is added to the registry. A tool with its own look gets its own card (see app/resources/page.tsx).
 */
export default function LibraryToolCard({ tool }: { tool: LibraryTool }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} viewport={{ once: true, margin: "-50px" }}>
      <ToolCard
        href={tool.path}
        surface="border-[#1a1816]/25 bg-[#fbf9f5] text-[#1a1816]"
        panel="border-t border-[#1a1816]/12 md:border-l md:border-t-0"
        action="Open the tool →"
        actionClassName="border-[#6b1f1f] text-[#6b1f1f]"
        illustration={<span className="font-serif text-7xl text-[#6b1f1f]/25">→</span>}
      >
        <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-widest text-[#6b1f1f] md:text-xs">Interactive tool · Free</p>
        <h3 className="mb-3 font-serif text-[1.75rem] leading-tight md:text-4xl">{tool.title}</h3>
        <p className="max-w-xl text-base leading-relaxed text-[#1a1816]/70 md:text-lg">{tool.description}</p>
      </ToolCard>
    </motion.div>
  );
}
