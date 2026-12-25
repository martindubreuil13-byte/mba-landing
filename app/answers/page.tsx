import Navigation from "@/app/components/Navigation";
import { PageStructuredData } from "@/app/components/PageStructuredData";
import AskDialog from "@/app/components/knowledge/AskDialog";
import QuestionsIndex from "@/app/components/knowledge/QuestionsIndex";

export default function AnswersPage() {
  return (
    <>
      <PageStructuredData
        name="Answers | Martin Dubreuil"
        description="Clear, authoritative answers about business architecture: what it means, why it matters for entrepreneurs, and how it connects customer, offer, economics and execution."
        path="/answers"
      />
      <Navigation />
      <div className="h-16" />
      <main className="w-full text-[#1a1816]">
        <QuestionsIndex />
        <AskDialog />
      </main>
    </>
  );
}
