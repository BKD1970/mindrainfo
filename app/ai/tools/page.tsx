import type { Metadata } from "next";
import AISubpageShell from "@/components/AISubpageShell";
import AIToolsPurpleStage from "@/components/AIToolsPurpleStage";

export const metadata: Metadata = {
  title: "AI Tools | Best Free AI Tools for Work, Study & Productivity",
  description:
    "Discover the best free AI tools for writing, research, coding, presentations, study notes, and everyday productivity on MindraInfo.",
  alternates: {
    canonical: "/ai/tools",
  },
};

export default function AIToolsPage() {
  return (
    <AISubpageShell currentLabel="AI Tools">
      <AIToolsPurpleStage />
    </AISubpageShell>
  );
}