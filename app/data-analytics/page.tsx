import Link from "next/link";
import type { Metadata } from "next";
import DataAnalyticsLeafStage from "@/components/DataAnalyticsLeafStage";

export const metadata: Metadata = {
  title: "Data Analytics | Excel, SQL, Power BI & Python",
  description:
    "Learn data analytics with practical resources covering Excel, SQL, Power BI, Python, data skills, and career opportunities.",
  alternates: {
    canonical: "/data-analytics",
  },
};

export default function DataAnalyticsPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F4FBF7] text-slate-950 selection:bg-emerald-600 selection:text-white">
      {/* Crisp Botanical Porcelain Base & Fine Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #F4FBF7 0%, #FAFFFC 50%, #ECFDF5 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,95,70,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(6,95,70,0.045) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* HEADER (Frosted Crystal Leaf Bar) */}
      <header className="sticky top-0 z-40 border-b border-emerald-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="text-2xl font-black tracking-tight text-slate-950"
          >
            <span className="text-emerald-700">Mindra</span>
            <span>Info</span>
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-emerald-200/90 bg-white/85 px-4 py-2 text-sm font-bold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50"
          >
            ← Home
          </Link>
        </div>
      </header>

      {/* TRANSPARENT LEAFY PETAL GREEN GLASS INTERACTIVE STAGE */}
      <DataAnalyticsLeafStage />

      {/* FOOTER */}
      <footer className="relative border-t border-emerald-200/70 bg-white/80 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-transparent via-emerald-500/70 to-transparent"
        />
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-sm font-medium text-slate-600">
          © 2026 MindraInfo. All rights reserved.
        </div>
      </footer>
    </main>
  );
}