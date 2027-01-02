"use client";
import { useRef } from "react";
import { motion } from "framer-motion";
import { trackEvent } from "@/app/lib/analytics";
import ToolCard from "./ToolCard";
import { FoldedNapkin } from "./ResourceArt";

export default function FeaturedNapkinCard() {
  const tracked=useRef(false);
  return <motion.div initial={false} onViewportEnter={()=>{if(tracked.current)return;tracked.current=true;trackEvent("napkin_resource_card_viewed");}} viewport={{once:true,margin:"-50px"}}>
    <ToolCard href="/resources/napkin-principle" id="napkin-principle" title="The Napkin Principle" effort="Approximately 5–10 minutes" action="Calculate your survival number" illustration={<FoldedNapkin/>}>
      <p>Calculate how many profitable transactions your business needs—and whether that number appears possible in the real world.</p>
      <p className="sr-only">Illustrative break-even calculation: $3,000 fixed costs divided by $6 remaining per sale equals 500 sales per month. This is an example, not your result.</p>
    </ToolCard>
  </motion.div>;
}
