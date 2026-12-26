import type { Metadata } from "next";
import AISubpageShell from "@/components/AISubpageShell";
import PromptEngPurpleStage from "@/components/PromptEngPurpleStage";

export const metadata: Metadata = {
  title: "Prompt Engineering | Write Better AI Prompts & Templates",
  description:
    "Learn prompt engineering with the 5-part prompt formula, weak vs. strong prompt examples, pro techniques, and copy-paste AI templates.",
  alternates: {
    canonical: "/ai/prompt-engineering",
  },
};

export default function PromptEngineeringPage() {
  return (
    <AISubpageShell currentLabel="Prompt Engineering">
      <PromptEngPurpleStage />
    </AISubpageShell>
  );
}