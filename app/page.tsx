import Link from "next/link";
import PartnerMarquee from "@/components/PartnerMarquee";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";
import GyanGokulRunner from "@/components/GyanGokulRunner";
import MindraInteractiveStage, {
  type HomeArticle,
} from "@/components/MindraInteractiveStage";
import type { Metadata } from "next";
import { FaInstagram, FaFacebookF, FaYoutube } from "react-icons/fa";

export const metadata: Metadata = {
  title: "AI, Technology, Careers, Tools & Jobs",
  description:
    "MindraInfo provides useful AI and technology resources, career guidance, job information, online tools, data analytics content, articles, and products.",
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const { data: articles, error } = await supabase
    .from("articles")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) {
    console.error("Error fetching homepage articles:", error);
  }

  const latestArticles: HomeArticle[] = (articles as HomeArticle[]) ?? [];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://mindrainfo.in/#organization",
        name: "MindraInfo",
        url: "https://mindrainfo.in",
      },
      {
        "@type": "WebSite",
        "@id": "https://mindrainfo.in/#website",
        url: "https://mindrainfo.in",
        name: "MindraInfo",
        description:
          "MindraInfo provides useful AI and technology resources, career guidance, job information, online tools, data analytics content, articles, and products.",
        publisher: {
          "@id": "https://mindrainfo.in/#organization",
        },
      },
    ],
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F7F9FD] text-[#0B1226] selection:bg-indigo-600 selection:text-white">
      <GyanGokulRunner />

      {/* Homepage Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* Lightweight Royal Porcelain Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 12% 10%, rgba(79,70,229,0.10), transparent 38%), radial-gradient(circle at 88% 18%, rgba(249,115,22,0.10), transparent 36%), radial-gradient(circle at 50% 90%, rgba(6,182,212,0.09), transparent 42%), linear-gradient(180deg, #F8FAFD 0%, #FFFDF9 50%, #F4F7FC 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.035) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <SiteHeader />

      {/* Interactive Compass, Kinetic Hero & Scroll-Up Glass Fire Cards */}
      <MindraInteractiveStage
        latestArticles={latestArticles}
        partnerMarquee={<PartnerMarquee />}
      />

      {/* Footer */}
      <footer className="relative border-t border-slate-200/90 bg-white/90 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-indigo-500/60 via-amber-400/80 to-orange-500/60"
        />

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-slate-200/80 py-7 md:flex-row">
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/mindrainfo.in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindraInfo on Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-[#F8FAFD] text-pink-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-pink-400 hover:bg-pink-50"
              >
                <FaInstagram className="h-5 w-5" />
              </a>

              <a
                href="https://www.facebook.com/mindrainfo.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindraInfo on Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-[#F8FAFD] text-blue-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-blue-400 hover:bg-blue-50"
              >
                <FaFacebookF className="h-5 w-5" />
              </a>

              <a
                href="https://www.youtube.com/channel/UCCzsaBQCDeoeDzIgc_P3rOg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MindraInfo on YouTube"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-[#F8FAFD] text-red-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-red-400 hover:bg-red-50"
              >
                <FaYoutube className="h-5 w-5" />
              </a>
            </div>

            <Link
              href="/crawling-policy"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-700"
            >
              Crawling &amp; Data Use Policy
            </Link>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-slate-500 md:flex-row">
            <p>© 2026 MindraInfo. All rights reserved.</p>
            <p>Made with ❤️ &amp; ☕</p>
          </div>
        </div>
      </footer>
    </main>
  );
}