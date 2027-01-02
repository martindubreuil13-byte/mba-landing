import type { Metadata } from "next";
import ToolPresentation from "@/app/components/tool-presentation/ToolPresentation";
import NapkinPrinciple from "@/app/components/napkin/NapkinPrinciple";
import { createPageMetadata } from "@/app/lib/seo";
import { LibraryToolStructuredData } from "@/app/components/resources/library-structured-data";
import { LIBRARY_TOOLS } from "@/app/lib/library/tools";

export const dynamic = "force-dynamic";

const TITLE = "The Napkin Principle | The Modern Business Architect";
const DESCRIPTION =
  "Calculate how many profitable transactions your business needs — and whether that number appears possible in the real world.";
const PATH = "/resources/napkin-principle";

export const metadata: Metadata = createPageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default function NapkinPrinciplePage() {
  return (
    <>
      <LibraryToolStructuredData tool={LIBRARY_TOOLS.find((t) => t.path === PATH)!} title={TITLE} description={DESCRIPTION} />
      <ToolPresentation kind="napkin"><NapkinPrinciple /></ToolPresentation>
    </>
  );
}
