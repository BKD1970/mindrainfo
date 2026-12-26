"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaRobot,
  FaSearch,
  FaBookOpen,
  FaPenNib,
  FaPalette,
  FaCode,
  FaExternalLinkAlt,
  FaArrowRight,
  FaMagic,
  FaBolt,
  FaCheckCircle,
  FaFilter,
  FaLayerGroup,
} from "react-icons/fa";

type ToolCategory =
  | "all"
  | "chat"
  | "research"
  | "writing"
  | "design"
  | "coding";

interface AIToolCard {
  id: string;
  name: string;
  category: Exclude<ToolCategory, "all">;
  categoryLabel: string;
  pricing: string;
  bestFor: string;
  chips: string[];
  url: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: "all", label: "All Tools" },
  { id: "chat", label: "Chat & Study" },
  { id: "research", label: "Research & Notes" },
  { id: "writing", label: "Writing" },
  { id: "design", label: "Slides & Design" },
  { id: "coding", label: "Coding & Dev" },
];

const AI_TOOLS: AIToolCard[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    category: "chat",
    categoryLabel: "Chat & Study",
    pricing: "Free Tier",
    bestFor: "Fast learning, brainstorming, coding & Google Workspace help.",
    chips: ["Multimodal", "Guided Study", "Fast"],
    url: "https://gemini.google.com/",
    Icon: FaMagic,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "chat",
    categoryLabel: "Chat & Study",
    pricing: "Free Tier",
    bestFor: "Everyday Q&A, step-by-step explanations & practice quizzes.",
    chips: ["Study Mode", "Drafting", "Voice"],
    url: "https://chatgpt.com/",
    Icon: FaRobot,
  },
  {
    id: "claude",
    name: "Claude",
    category: "writing",
    categoryLabel: "Writing",
    pricing: "Free Tier",
    bestFor: "Natural-sounding writing, long PDF reading & clean code.",
    chips: ["Long Docs", "Clear Tone", "Coding"],
    url: "https://claude.ai/",
    Icon: FaPenNib,
  },
  {
    id: "notebooklm",
    name: "NotebookLM",
    category: "research",
    categoryLabel: "Research & Notes",
    pricing: "Free Plan",
    bestFor: "Upload your own PDFs/notes for grounded answers & audio summaries.",
    chips: ["Your Sources", "Audio Overview", "Zero Fluff"],
    url: "https://notebooklm.google.com/",
    Icon: FaBookOpen,
  },
  {
    id: "perplexity",
    name: "Perplexity AI",
    category: "research",
    categoryLabel: "Research & Notes",
    pricing: "Free Tier",
    bestFor: "Live web research where every answer includes clickable citations.",
    chips: ["Live Citations", "Web Search", "Fact Checks"],
    url: "https://www.perplexity.ai/",
    Icon: FaSearch,
  },
  {
    id: "grammarly",
    name: "Grammarly",
    category: "writing",
    categoryLabel: "Writing",
    pricing: "Free Tier",
    bestFor: "Polishing emails, resumes & essays for grammar and clarity.",
    chips: ["Grammar", "Tone Check", "Browser Ext"],
    url: "https://www.grammarly.com/",
    Icon: FaPenNib,
  },
  {
    id: "canva",
    name: "Canva AI",
    category: "design",
    categoryLabel: "Slides & Design",
    pricing: "Free Tier",
    bestFor: "Posters, social graphics, resumes & quick presentation slides.",
    chips: ["Templates", "Magic Design", "Social"],
    url: "https://www.canva.com/",
    Icon: FaPalette,
  },
  {
    id: "gamma",
    name: "Gamma",
    category: "design",
    categoryLabel: "Slides & Design",
    pricing: "Free Credits",
    bestFor: "Generate a clean slide deck or webpage outline from one prompt.",
    chips: ["Instant Decks", "Clean Layouts", "Export"],
    url: "https://gamma.app/",
    Icon: FaLayerGroup,
  },
  {
    id: "google-ai-studio",
    name: "Google AI Studio",
    category: "coding",
    categoryLabel: "Coding & Dev",
    pricing: "Free Tier",
    bestFor: "Test prompts, prototype AI apps & get a free Gemini API key.",
    chips: ["Developers", "API Keys", "Prototyping"],
    url: "https://aistudio.google.com/",
    Icon: FaCode,
  },
  {
    id: "colab",
    name: "Google Colab",
    category: "coding",
    categoryLabel: "Coding & Dev",
    pricing: "Free Tier",
    bestFor: "Run Python, Pandas & AI notebooks in your browser with zero setup.",
    chips: ["Python", "Cloud GPU", "Data Science"],
    url: "https://colab.research.google.com/",
    Icon: FaCode,
  },
];

const STARTER_STACK = [
  { job: "Learn & Brainstorm", tool: "Gemini or ChatGPT" },
  { job: "Study Your Own PDFs", tool: "NotebookLM" },
  { job: "Cited Web Research", tool: "Perplexity AI" },
  { job: "Slides & Posters", tool: "Canva or Gamma" },
];

const VIOLET_EMBERS = [
  { left: "16%", delay: "0s", duration: "2.7s", size: "5px" },
  { left: "48%", delay: "0.4s", duration: "2.5s", size: "6px" },
  { left: "80%", delay: "0.9s", duration: "3.0s", size: "4px" },
];

const CRYSTAL_SPARKS = [
  { left: "20%", delay: "0s", duration: "6.4s", size: "9px" },
  { left: "72%", delay: "1.1s", duration: "6.8s", size: "10px" },
];

const purpleToolsStyles = `
  @keyframes ptLiquidBorder {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes ptOrbA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(26px, -22px, 0); }
  }
  @keyframes ptOrbB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-24px, 24px, 0); }
  }
  @keyframes ptEmberRise {
    0% { transform: translate3d(0, 8px, 0) scale(0.5); opacity: 0; }
    25% { opacity: 0.95; }
    100% { transform: translate3d(0, -64px, 0) scale(1.1); opacity: 0; }
  }
  @keyframes ptSparkDrift {
    0% { transform: translate3d(0, 12px, 0) rotate(0deg); opacity: 0; }
    25% { opacity: 0.85; }
    100% { transform: translate3d(18px, -78px, 0) rotate(90deg); opacity: 0; }
  }
  @keyframes ptSheen {
    0% { transform: translate3d(-140%, 0, 0) skewX(-20deg); opacity: 0; }
    25% { opacity: 0.55; }
    55% { opacity: 0.55; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  .pt-orb-a { animation: ptOrbA 16s ease-in-out infinite; }
  .pt-orb-b { animation: ptOrbB 20s ease-in-out infinite; }
  .pt-gradient-text {
    background-size: 220% 220%;
    animation: ptLiquidBorder 5.2s ease-in-out infinite;
  }

  .pt-glass-card {
    position: relative;
    overflow: hidden;
    border-radius: 1.75rem;
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.68) 0%,
      rgba(245, 243, 255, 0.48) 55%,
      rgba(221, 214, 254, 0.28) 100%
    );
    backdrop-filter: blur(14px) saturate(165%);
    -webkit-backdrop-filter: blur(14px) saturate(165%);
    box-shadow:
      0 14px 36px rgba(109, 40, 217, 0.09),
      0 4px 12px rgba(79, 70, 229, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.96),
      inset 0 -1px 0 rgba(139, 92, 246, 0.25);
    transition:
      transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.3s ease,
      background 0.3s ease;
  }

  .pt-glass-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.75px;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.96) 0%,
      rgba(167, 139, 250, 0.94) 28%,
      rgba(124, 58, 237, 0.98) 52%,
      rgba(79, 70, 229, 0.92) 76%,
      rgba(56, 189, 248, 0.85) 90%,
      rgba(255, 255, 255, 0.96) 100%
    );
    background-size: 260% 260%;
    animation: ptLiquidBorder 5s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  .pt-glass-card:hover {
    transform: translateY(-6px);
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.78) 0%,
      rgba(245, 243, 255, 0.58) 55%,
      rgba(221, 214, 254, 0.38) 100%
    );
    box-shadow:
      0 22px 50px rgba(109, 40, 217, 0.16),
      0 8px 22px rgba(79, 70, 229, 0.12),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .pt-sheen {
    position: relative;
    overflow: hidden;
  }
  .pt-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 38%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.58), transparent);
    animation: ptSheen 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  .pt-ember {
    position: absolute;
    bottom: 4px;
    border-radius: 9999px;
    background: radial-gradient(circle, #F5F3FF 0%, #A78BFA 50%, #7C3AED 100%);
    box-shadow: 0 0 10px rgba(139, 92, 246, 0.85);
    animation: ptEmberRise var(--dur, 2.8s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  .pt-spark {
    position: absolute;
    bottom: 6px;
    border-radius: 3px;
    background: linear-gradient(135deg, rgba(243, 232, 255, 0.95), rgba(167, 139, 250, 0.82), rgba(79, 70, 229, 0.72));
    box-shadow: 0 0 10px rgba(124, 58, 237, 0.35);
    animation: ptSparkDrift var(--dur, 6.5s) ease-in-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  .pt-reveal {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .pt-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .pt-orb-a, .pt-orb-b, .pt-gradient-text, .pt-glass-card::before, .pt-sheen::after, .pt-ember, .pt-spark {
      animation: none !important;
    }
    .pt-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  }
`;

export default function AIToolsPurpleStage() {
  const [category, setCategory] = useState<ToolCategory>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredTools = AI_TOOLS.filter((tool) => {
    const matchesCat = category === "all" || tool.category === category;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.bestFor.toLowerCase().includes(q) ||
      tool.chips.some((c) => c.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-pt-reveal]");
    if (!items.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [category, searchTerm]);

  return (
    <div className="relative antialiased">
      <style dangerouslySetInnerHTML={{ __html: purpleToolsStyles }} />

      {/* Scroll-Refracting Purple Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="pt-orb-a absolute -left-24 top-16 h-[440px] w-[440px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.22) 0%, rgba(167,139,250,0.12) 46%, transparent 72%)",
          }}
        />
        <div
          className="pt-orb-b absolute -right-24 top-[42%] h-[480px] w-[480px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(79,70,229,0.20) 0%, rgba(192,132,252,0.14) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* HERO + RECOMMENDED 4-TOOL STARTER STACK */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-10 sm:px-6 md:pb-16 md:pt-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/80 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-800 shadow-sm backdrop-blur-md">
              <FaBolt className="text-violet-600" /> Curated AI Directory
            </span>

            <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight text-slate-950 sm:text-6xl">
              Best Free{" "}
              <span className="pt-gradient-text bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                AI Tools
              </span>{" "}
              for Real Work.
            </h1>

            <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Skip the 500-tool overwhelm. Pick 2–4 reliable, free-tier AI tools
              matched to your exact task.
            </p>
          </div>

          {/* Right: 4-Tool Starter Stack Crystal Card */}
          <div className="lg:col-span-5">
            <div className="pt-glass-card pt-sheen p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full opacity-75"
                style={{
                  background:
                    "radial-gradient(circle, rgba(139,92,246,0.32) 0%, transparent 72%)",
                }}
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-violet-800">
                  Beginner 4-Tool Stack
                </span>
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-black text-violet-800">
                  ₹0 Start
                </span>
              </div>

              <div className="relative z-10 mt-4 space-y-2.5">
                {STARTER_STACK.map((row) => (
                  <div
                    key={row.job}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-white/85 bg-white/75 px-4 py-2.5 shadow-sm"
                  >
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-700 sm:text-sm">
                      <FaCheckCircle className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                      {row.job}
                    </span>
                    <span className="text-xs font-black text-violet-800">
                      {row.tool}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER + SEARCH BAR + CRYSTAL TOOL CARDS */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="pt-glass-card mb-8 p-4 sm:p-5">
          <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700">
                <FaFilter className="h-3 w-3" /> Filter:
              </span>
              {CATEGORIES.map((cat) => {
                const isActive = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                      isActive
                        ? "bg-gradient-to-r from-violet-700 to-indigo-600 text-white shadow-md shadow-violet-600/25"
                        : "border border-violet-200/85 bg-white/80 text-slate-800 hover:border-violet-400 hover:text-violet-800"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Instant Search Box */}
            <div className="relative w-full lg:w-72">
              <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-violet-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search tools, PDFs, slides..."
                aria-label="Search AI tools"
                className="w-full rounded-xl border border-violet-200/90 bg-white/90 py-2.5 pl-9 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>
        </div>

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool, idx) => {
              const Icon = tool.Icon;
              return (
                <div
                  key={tool.id}
                  data-pt-reveal
                  style={{ transitionDelay: `${(idx % 3) * 70}ms` }}
                  className="pt-reveal"
                >
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pt-glass-card pt-sheen group flex h-full flex-col justify-between p-6"
                  >
                    {/* Glowing Bottom Violet Aura */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-48 -translate-x-1/2 rounded-full opacity-50 transition-opacity duration-300 group-hover:opacity-95"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(139,92,246,0.34) 0%, rgba(79,70,229,0.15) 50%, transparent 72%)",
                      }}
                    />

                    {/* Hover Sparks & Embers */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      {CRYSTAL_SPARKS.map((spark, sIdx) => (
                        <span
                          key={sIdx}
                          className="pt-spark opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                          style={
                            {
                              left: spark.left,
                              width: spark.size,
                              height: spark.size,
                              "--del": spark.delay,
                              "--dur": spark.duration,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                      {VIOLET_EMBERS.map((ember, eIdx) => (
                        <span
                          key={eIdx}
                          className="pt-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                          style={
                            {
                              left: ember.left,
                              width: ember.size,
                              height: ember.size,
                              "--del": ember.delay,
                              "--dur": ember.duration,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full border border-violet-200 bg-white/85 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800">
                            {tool.categoryLabel}
                          </span>
                          <span className="rounded-full bg-indigo-100/90 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-900">
                            {tool.pricing}
                          </span>
                        </div>
                      </div>

                      <h2 className="mt-4 text-xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-violet-800 sm:text-2xl">
                        {tool.name}
                      </h2>

                      <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
                        {tool.bestFor}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {tool.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-lg border border-violet-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate-800"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex items-center justify-between border-t border-violet-200/60 pt-4">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-violet-800">
                        Visit Tool
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                        <FaExternalLinkAlt className="h-3 w-3" />
                      </span>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="pt-glass-card p-10 text-center">
            <p className="relative z-10 text-base font-bold text-slate-800">
              No AI tools matched &ldquo;{searchTerm}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSearchTerm("");
              }}
              className="relative z-10 mt-4 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-extrabold text-white"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Next Step Cross-Link Banner */}
        <div className="pt-glass-card pt-sheen mt-12 p-6 sm:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700">
                Next Skill
              </p>
              <h3 className="mt-1 text-2xl font-black text-slate-950">
                Want 10x better answers from these tools?
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-700">
                Learn the 5-part Prompt Engineering formula with copy-ready
                templates.
              </p>
            </div>
            <Link
              href="/ai/prompt-engineering"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5"
            >
              <span>Prompt Engineering</span>
              <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}