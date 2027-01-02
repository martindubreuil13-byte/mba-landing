import ToolCard from "./ToolCard";
import { RealityDial } from "./ResourceArt";

export default function FeaturedAssessmentCard() {
  return <ToolCard href="/resources/business-idea-reality-check" id="reality-check" title="The Business Idea Reality Check" theme="plum" effort="13 questions · 4–6 minutes · Free" action="Assess my idea" illustration={<RealityDial/>}>
    <p>Is there actually a business behind your idea? Behaviour beats opinion. Payment beats praise. Evidence beats assumptions.</p>
  </ToolCard>;
}
