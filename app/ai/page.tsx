import Link from "next/link";
import type { Metadata } from "next";
import AIPurpleGlassStage from "@/components/AIPurpleGlassStage";

export const metadata: Metadata = {
  title: "AI | Learn Artificial Intelligence & AI Tools",
  description:
    "Learn artificial intelligence, discover useful AI tools, understand generative AI, prompt engineering, automation, machine learning, and AI careers.",
  alternates: {
    canonical: "/ai",
  },
};

export default function AIPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F8F5FF] text-slate-950 selection:bg-violet-600 selection:text-white">
      {/* Crisp Lavender-Porcelain Base & Subtle Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #F8F5FF 0%, #FDFBFF 50%, #F3EEFF 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(109,40,217,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(109,40,217,0.045) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* =====================================================
          HEADER (Frosted Purple Crystal Bar)
      ====================================================== */}
      <header className="sticky top-0 z-40 border-b border-violet-200/75 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="text-2xl font-black tracking-tight text-slate-950"
          >
            <span className="text-violet-700">Mindra</span>
            <span>Info</span>
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-violet-200/90 bg-white/85 px-4 py-2 text-sm font-bold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-50"
          >
            ← Home
          </Link>
        </div>
      </header>

      {/* =====================================================
          TRANSPARENT PURPLE CRYSTAL INTERACTIVE STAGE
      ====================================================== */}
      <AIPurpleGlassStage />

      {/* =====================================================
          FOOTER
      ====================================================== */}
      <footer className="relative border-t border-violet-200/75 bg-white/80 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-transparent via-violet-500/70 to-transparent"
        />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm font-medium text-slate-600 md:flex-row">
          <p>© 2026 MindraInfo. All rights reserved.</p>

          <Link
            href="/"
            className="font-bold text-violet-700 transition hover:text-violet-900"
          >
            Back to MindraInfo →
          </Link>
        </div>
      </footer>
    </main>
  );
}