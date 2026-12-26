import SiteHeader from "@/components/SiteHeader";
import CareerCrimsonStage from "@/components/CareerCrimsonStage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career | Career Guidance, Skills & Opportunities",
  description:
    "Explore career guidance, skills, opportunities, and practical resources to help you make better career decisions and build your future.",
  alternates: {
    canonical: "/career",
  },
};

export default function CareerPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#FFF7F8] text-[#14070A] selection:bg-red-600 selection:text-white">
      {/* Futuristic Rose-Porcelain & Crimson Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 12% 10%, rgba(239,68,68,0.14), transparent 36%), radial-gradient(circle at 88% 18%, rgba(244,63,94,0.13), transparent 38%), radial-gradient(circle at 50% 88%, rgba(185,28,28,0.10), transparent 42%), linear-gradient(180deg, #FFF7F8 0%, #FFFDFE 52%, #FFF1F2 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(153,27,27,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(153,27,27,0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* HEADER */}
      <SiteHeader />

      {/* SUPER RED GLASS INTERACTIVE STAGE */}
      <CareerCrimsonStage />

      {/* FOOTER */}
      <footer className="relative border-t border-red-100 bg-white/90 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-transparent via-red-500/70 to-transparent"
        />
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-sm font-medium text-slate-500">
          © 2026 MindraInfo. All rights reserved.
        </div>
      </footer>
    </main>
  );
}