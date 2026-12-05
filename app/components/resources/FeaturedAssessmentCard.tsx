"use client";

import { motion } from "framer-motion";
import ToolCard from "./ToolCard";

const QUESTIONS = Array.from({ length: 13 }, (_, i) => i + 1);

export default function FeaturedAssessmentCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <ToolCard
        href="/resources/business-idea-reality-check"
        surface="border-[#1a1816] bg-[#1a1816] text-white"
        panel="border-t border-white/15 md:border-l md:border-t-0"
        action="Assess my idea →"
        actionClassName="border-white text-white"
        // Thirteen questions, one measure each.
        illustration={
          <span className="grid w-full max-w-sm grid-cols-[repeat(13,minmax(0,1fr))] gap-1.5 md:gap-2">
            {QUESTIONS.map((n) => (
              <span key={n} className="flex flex-col items-center gap-2">
                <span className="relative block h-16 w-full border border-white/30 md:h-36">
                  <span className="absolute inset-x-0 bottom-0 bg-[#e8b4b4]" style={{ height: `${n * 7}%`, opacity: 0.25 + n * 0.055 }} />
                </span>
                <span className="font-mono text-[0.6rem] text-white/50">{n}</span>
              </span>
            ))}
          </span>
        }
      >
        <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-widest text-[#e8b4b4] md:text-xs">
          Interactive · 13 questions · 4–6 minutes · Free
        </p>
        <h3 className="mb-3 font-serif text-[1.75rem] leading-tight md:text-4xl">
          The Business Idea Reality Check
        </h3>
        <p className="max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
          Is there actually a business behind your idea? Behaviour beats opinion. Payment beats
          praise. Evidence beats assumptions.
        </p>
      </ToolCard>
    </motion.div>
  );
}
