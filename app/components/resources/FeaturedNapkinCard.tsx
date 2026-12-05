"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { trackEvent } from "@/app/lib/analytics";
import ToolCard from "./ToolCard";

export default function FeaturedNapkinCard() {
  const tracked = useRef(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      onViewportEnter={() => {
        if (tracked.current) return;
        tracked.current = true;
        trackEvent("napkin_resource_card_viewed");
      }}
      transition={{ duration: 0.7 }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <ToolCard
        href="/resources/napkin-principle"
        surface="border-[#6b1f1f] bg-[#6b1f1f] text-white"
        panel="border-t border-white/15 md:border-l md:border-t-0"
        action="Calculate your survival number →"
        actionClassName="border-white text-white"
        // The calculation the tool performs, as it would be sketched on a folded napkin.
        illustration={
          <span className="relative block w-full max-w-80 -rotate-2 bg-[#fbf9f5] px-5 py-5 text-center text-[#1a1816] shadow-[0_18px_30px_rgba(0,0,0,0.28)] transition-transform duration-500 group-hover:rotate-0 motion-reduce:transition-none md:py-10">
            <span className="absolute inset-y-0 left-1/2 w-px bg-[#1a1816]/8" />
            <span className="absolute inset-x-0 top-1/2 h-px bg-[#1a1816]/8" />
            <span className="absolute inset-2 border border-dashed border-[#1a1816]/15" />
            <span className="relative block font-serif italic leading-snug">
              <span className="block border-b border-[#1a1816] pb-2 text-base md:text-lg">Monthly operating cost</span>
              <span className="block pt-2 text-base md:text-lg">Money remaining per transaction</span>
              <span className="mt-3 block text-lg text-[#6b1f1f] md:mt-5 md:text-[1.35rem]">= your survival number</span>
            </span>
          </span>
        }
      >
        <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-widest text-[#e8b4b4] md:text-xs">
          Interactive business viability exercise · Approximately 5–10 minutes
        </p>
        <h3 className="mb-3 font-serif text-[1.75rem] leading-tight md:text-4xl">
          The Napkin Principle
        </h3>
        <p className="max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
          Calculate how many profitable transactions your business needs—and whether that number appears possible
          in the real world.
        </p>
      </ToolCard>
    </motion.div>
  );
}
