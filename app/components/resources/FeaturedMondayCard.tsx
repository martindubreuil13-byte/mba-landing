"use client";

import { motion } from "framer-motion";
import ToolCard from "./ToolCard";

/** The Monday Experiment's own colours, in the proportions of its illustrative example: lived, not looked forward to, looked forward to. */
const MONDAYS = [...Array<string>(78).fill("#9B2335"), ...Array<string>(24).fill("#FFB000"), ...Array<string>(6).fill("#00633E")];

export default function FeaturedMondayCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <ToolCard
        href="/life"
        surface="border-[#1a1816]/25 bg-[#fbf9f5] text-[#1a1816]"
        panel="border-t border-[#1a1816]/12 md:border-l md:border-t-0"
        action="Try the experiment →"
        actionClassName="border-[#6b1f1f] text-[#6b1f1f]"
        // A small Monday map. Whole-pixel squares, so that every Monday is the same size.
        illustration={
          <span className="grid w-fit grid-cols-[repeat(18,10px)] gap-[3px] lg:grid-cols-[repeat(18,15px)] lg:gap-1">
            {MONDAYS.map((colour, i) => (
              <span key={i} className="aspect-square" style={{ backgroundColor: colour }} />
            ))}
          </span>
        }
      >
        <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-widest text-[#6b1f1f] md:text-xs">
          Interactive experiment · Free · No registration required
        </p>
        <h3 className="mb-3 font-serif text-[1.75rem] leading-tight md:text-4xl">
          The Monday <em className="text-[#6b1f1f]">Experiment</em>
        </h3>
        <p className="mb-3 max-w-xl font-serif text-xl leading-snug md:text-2xl">
          How many more Mondays will you spend wishing it was Friday?
        </p>
        <p className="max-w-xl text-base leading-relaxed text-[#1a1816]/70 md:text-lg">
          An interactive experiment about time, work and the life you still have the opportunity to create.
        </p>
      </ToolCard>
    </motion.div>
  );
}
