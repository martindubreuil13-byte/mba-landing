"use client";

import { motion } from "framer-motion";
import Link from "next/link";

/** The Monday Experiment's own colours, in the proportions of its illustrative example: lived, not looked forward to, looked forward to. */
const MONDAYS = [...Array<string>(26).fill("#9B2335"), ...Array<string>(8).fill("#FFB000"), ...Array<string>(2).fill("#00633E")];

export default function FeaturedMondayCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: true, margin: "-50px" }}
      className="mb-12 md:mb-16"
    >
      <Link href="/life" className="group block">
        <div className="border border-[#1a1816]/15 bg-[#f5f1ed] px-8 py-10 md:px-14 md:py-16">
          <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-6">
            Interactive experiment · Free · No registration required
          </p>
          <h3 className="font-serif text-4xl md:text-5xl leading-tight mb-5 text-[#1a1816]">
            The Monday <em className="text-[#6b1f1f]">Experiment</em>
          </h3>
          <p className="font-serif text-xl md:text-2xl leading-snug text-[#1a1816] max-w-2xl mb-4">
            How many more Mondays will you spend wishing it was Friday?
          </p>
          <p className="text-lg leading-relaxed text-[#1a1816]/70 max-w-2xl mb-8">
            An interactive experiment about time, work and the life you still have the opportunity to create.
          </p>
          {/* Whole-pixel squares in two rows, or one on wide screens, so that every Monday is the same size. */}
          <span aria-hidden="true" className="grid w-fit grid-cols-[repeat(18,8px)] gap-[3px] mb-9 lg:grid-cols-[repeat(36,13px)]">
            {MONDAYS.map((colour, i) => (
              <span key={i} className="aspect-square" style={{ backgroundColor: colour }} />
            ))}
          </span>
          <motion.span
            className="inline-block text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all"
            whileHover={{ x: 2 }}
          >
            Try the experiment →
          </motion.span>
        </div>
      </Link>
    </motion.div>
  );
}
