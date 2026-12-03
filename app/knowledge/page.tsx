import Navigation from "@/app/components/Navigation";
import PickMyBrain from "@/app/components/PickMyBrain";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import AskQuestion from "@/app/components/knowledge/AskQuestion";
import Entrance from "@/app/components/knowledge/Entrance";
import QuestionsIndex from "@/app/components/knowledge/QuestionsIndex";
import ThinkingSpread from "@/app/components/knowledge/ThinkingSpread";
import { createPageMetadata } from "@/app/lib/seo";

const title = "Knowledge Hub";
const description = "Questions worth asking. Perspectives worth exploring. Knowledge worth building on: answers, essays and Pick My Brain from Martin Dubreuil.";
const path = "/knowledge";

export const metadata = createPageMetadata({ title, description, path });

export default function KnowledgePage() {
  return (
    <>
      <PageStructuredData name={title} description={description} path={path} />
      <Navigation />
      <div className="h-16" />
      <main className="w-full text-[#1a1816]">
        <Entrance />
        <QuestionsIndex />
        <ThinkingSpread />
        <PickMyBrain variant="hub" />
        <AskQuestion />
      </main>
    </>
  );
}
