import Navigation from "@/app/components/Navigation";
import AskDialog from "@/app/components/knowledge/AskDialog";
import QuestionsIndex from "@/app/components/knowledge/QuestionsIndex";

export default function AnswersPage() {
  return (
    <>
      <Navigation />
      <div className="h-16" />
      <main className="w-full text-[#1a1816]">
        <QuestionsIndex />
        <AskDialog />
      </main>
    </>
  );
}
