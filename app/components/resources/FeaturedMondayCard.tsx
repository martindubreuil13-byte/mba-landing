import ToolCard from "./ToolCard";
import { MondayCalendar } from "./ResourceArt";

export default function FeaturedMondayCard() {
  return <ToolCard href="/life" id="monday-experiment" title="The Monday Experiment" theme="rose" effort="Free · No registration required" action="Try the experiment" illustration={<MondayCalendar/>}>
    <p>How many more Mondays will you spend wishing it was Friday?</p>
    <p>An interactive experiment about time, work and the life you still have the opportunity to create.</p>
    <p className="sr-only">The illustration represents 52 Mondays in one example year, not your personal result.</p>
  </ToolCard>;
}
