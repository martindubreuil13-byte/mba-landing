import type { LibraryTool } from "@/app/lib/library/tools";
import ToolCard from "./ToolCard";

/** A future registered tool appears automatically with its real link and description. */
export default function LibraryToolCard({ tool }: { tool: LibraryTool }) {
  return <ToolCard href={tool.path} id={tool.id} title={tool.title} effort="Interactive tool · Free" action="Open the tool" illustration={<span aria-hidden="true" className="text-5xl">→</span>}><p>{tool.description}</p></ToolCard>;
}
