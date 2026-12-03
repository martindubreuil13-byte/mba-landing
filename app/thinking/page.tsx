import Navigation from "@/app/components/Navigation";
import AskDialog from "@/app/components/knowledge/AskDialog";
import ThinkingSpread from "@/app/components/knowledge/ThinkingSpread";

export default function ThinkingPage() {
  return (
    <>
      <Navigation />
      <div className="h-16" />
      <main className="w-full text-[#1a1816]">
        <ThinkingSpread />
        <AskDialog />
      </main>
    </>
  );
}
