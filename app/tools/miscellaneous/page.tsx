"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

// ==========================================
// 1. DATA & TYPES
// ==========================================

type ToolStatus = "available" | "coming-soon";
type ToolCategory = "All" | "Input" | "Display" | "Audio/Video" | "System";

interface ToolCatalogItem {
  id: string;
  title: string;
  description: string;
  href: string;
  status: ToolStatus;
  category: Exclude<ToolCategory, "All">;
  tags: string[];
  accentBg: string;
  accentText: string;
  iconBg: string;
  icon: React.ReactNode;
}

const CATALOG_ITEMS: ToolCatalogItem[] = [
  {
    id: "keyboard-tester",
    title: "Ultimate Keyboard Tester",
    description:
      "Test your mechanical switches, N-key rollover, touchpad clicks, and modifiers with a fast virtual board.",
    href: "/tools/miscellaneous/keyboardtest",
    status: "available",
    category: "Input",
    tags: ["N-Key Rollover", "Touchpad", "Click Audio"],
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
    iconBg: "from-cyan-500 to-blue-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 4.5h16.5A2.25 2.25 0 0122.5 6.75v10.5a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 17.25V6.75A2.25 2.25 0 013.75 4.5z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 9h.008v.008H6V9zm3 0h.008v.008H9V9zm3 0h.008v.008H12V9zm3 0h.008v.008H15V9zm3 0h.008v.008H18V9zm-9 3h.008v.008H9V12zm3 0h.008v.008H12V12zm3 0h.008v.008H15V12zm-3 3h4.5"
        />
      </svg>
    ),
  },
  {
    id: "mouse-polling",
    title: "Mouse Polling Rate",
    description:
      "Analyze your mouse sensor tracking, hertz consistency, and click latency in real-time.",
    href: "/tools/miscellaneous/mouse-polling",
    status: "available",
    category: "Input",
    tags: ["Hz Tracker", "Latency", "Sensor"],
    accentBg: "bg-fuchsia-50",
    accentText: "text-fuchsia-700",
    iconBg: "from-purple-500 to-pink-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5"
        />
      </svg>
    ),
  },
  {
    id: "monitor-dead-pixel",
    title: "Display Analyzer",
    description:
      "Find dead pixels, check backlight bleed, and test color accuracy on your current display.",
    href: "/tools/miscellaneous/display-analyzer",
    status: "available",
    category: "Display",
    tags: ["Dead Pixel", "Backlight", "Color Check"],
    accentBg: "bg-amber-50",
    accentText: "text-amber-700",
    iconBg: "from-amber-500 to-orange-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
        />
      </svg>
    ),
  },
  {
    id: "camera-mic-tester",
    title: "Camera & Mic Tester",
    description:
      "Verify webcam resolution, microphone levels, stereo speakers, and record test clips with instant replay.",
    href: "/tools/miscellaneous/camera-mic-test",
    status: "available",
    category: "Audio/Video",
    tags: ["Webcam", "Mic Meter", "Replay Clip"],
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-700",
    iconBg: "from-emerald-500 to-teal-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 6.75v9a2.25 2.25 0 002.25 2.25z"
        />
      </svg>
    ),
  },
  {
    id: "battery-health-checker",
    title: "Battery Health Checker",
    description:
      "Inspect real-time battery level, charging status, estimated runtime, and export a clean PDF diagnostic report.",
    href: "/tools/miscellaneous/battery-health",
    status: "available",
    category: "System",
    tags: ["Live Telemetry", "Runtime", "PDF Report"],
    accentBg: "bg-lime-50",
    accentText: "text-lime-700",
    iconBg: "from-lime-500 to-green-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 7.5A2.25 2.25 0 016 5.25h11.25a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-9z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 10.5v3M12 8.25l-2.25 3.75h2.25l-.75 3.75 3-4.5h-2.25l.75-3z"
        />
      </svg>
    ),
  },
  {
    id: "pc-stress-game",
    title: "Apex City Drive — PC Stress Lab",
    description:
      "Drive a 3D open-world car simulator while stress-testing your GPU, CPU, RAM, and SSD/HDD with a live FPS & lag report.",
    href: "/tools/miscellaneous/pc-stress-game",
    status: "available",
    category: "System",
    tags: ["3D Benchmark", "GPU/CPU/RAM", "Lag Report"],
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-700",
    iconBg: "from-indigo-500 to-violet-600",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 13.5l3.5-3.5M4.93 19.07a10 10 0 1114.14 0M6.75 17.25h10.5"
        />
        <circle cx="12" cy="13.5" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

const CATEGORIES: ToolCategory[] = ["All", "Input", "Display", "Audio/Video", "System"];

// ==========================================
// 2. MAIN COMPONENT
// ==========================================

export default function MiscellaneousToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const liveCount = CATALOG_ITEMS.filter((i) => i.status === "available").length;

  return (
    <main
      className="min-h-screen bg-[#F8FAFD] text-[#111827] antialiased relative overflow-hidden selection:bg-[#4F46E5]/15 selection:text-[#312E81]"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Subtle M3 Expressive Tonal Ambient Accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#4F46E5]/[0.06] blur-3xl" />
        <div className="absolute right-[-80px] top-[15%] h-80 w-80 rounded-full bg-sky-400/[0.07] blur-3xl" />
        <div className="absolute bottom-[-100px] left-[35%] h-72 w-72 rounded-full bg-violet-400/[0.06] blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {/* COMPACT HERO HEADER */}
        <section className="rounded-[28px] border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#4F46E5]/15 bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold text-[#4F46E5]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
                Hardware &amp; Utility Suite
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Misc{" "}
                <span className="bg-gradient-to-r from-[#4F46E5] via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  Tools
                </span>
              </h1>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Instant, browser-based diagnostic utilities to test your
                keyboard, mouse, display, camera, and audio setup—no downloads
                required.
              </p>
            </div>

            {/* Compact Live Counter Pill */}
            <div className="flex items-center gap-2.5 self-start lg:self-end">
              <div className="rounded-2xl border border-slate-200/80 bg-[#F1F5FB] px-4 py-2 text-center">
                <p
                  className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Live Tools
                </p>
                <p className="text-lg font-extrabold text-slate-950">
                  {liveCount}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-2 text-center">
                <p
                  className="text-[10px] font-bold uppercase tracking-wider text-emerald-700"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Privacy
                </p>
                <p className="text-lg font-extrabold text-emerald-700">100%</p>
              </div>
            </div>
          </div>

          {/* FILTER PILLS + SEARCH BAR */}
          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? "bg-[#4F46E5] text-white shadow-sm shadow-[#4F46E5]/25"
                        : "border border-slate-200/90 bg-white/80 text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:border-[#4F46E5]/30 hover:text-[#4F46E5]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter tools (e.g. keyboard, mic)..."
                className="w-full rounded-full border border-slate-200 bg-[#F8FAFD] px-4 py-1.5 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:bg-white focus:ring-4 focus:ring-[#4F46E5]/10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </section>

        {/* COMPACT CATALOG GRID */}
        <section className="mt-6">
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
              {filteredTools.map((item) => {
                const isAvailable = item.status === "available";

                return (
                  <article
                    key={item.id}
                    className={`group relative flex h-full flex-col justify-between rounded-[24px] border p-5 transition-all duration-200 ${
                      isAvailable
                        ? "border-slate-200/90 bg-white shadow-sm hover:-translate-y-0.5 hover:border-[#4F46E5]/35 hover:shadow-md"
                        : "border-slate-200/60 bg-slate-50/80 opacity-75"
                    }`}
                  >
                    <div>
                      {/* Top Row: Icon + Status Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.iconBg} text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
                        >
                          {item.icon}
                        </div>

                        {isAvailable ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700"
                            style={{ fontFamily: "'Roboto Mono', monospace" }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Live
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                            style={{ fontFamily: "'Roboto Mono', monospace" }}
                          >
                            Locked
                          </span>
                        )}
                      </div>

                      {/* Category Label */}
                      <p
                        className={`mt-4 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.accentBg} ${item.accentText}`}
                        style={{ fontFamily: "'Roboto Mono', monospace" }}
                      >
                        {item.category}
                      </p>

                      {/* Title & Description */}
                      <h2 className="mt-2 text-lg font-extrabold tracking-tight text-slate-950 group-hover:text-[#4F46E5] transition-colors">
                        {item.title}
                      </h2>

                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-3">
                        {item.description}
                      </p>

                      {/* Feature Chips */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#F1F5FB] px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                            style={{ fontFamily: "'Roboto Mono', monospace" }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Liquid-Glass Pill Action Button */}
                    <div className="mt-5 pt-3 border-t border-slate-100">
                      {isAvailable ? (
                        <Link
                          href={item.href}
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#4F46E5]/20 bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-2px_rgba(79,70,229,0.3)] transition-all hover:bg-[#4338CA] active:scale-[0.98]"
                        >
                          <span>Launch Tool</span>
                          <svg
                            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                            />
                          </svg>
                        </Link>
                      ) : (
                        <div className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-400">
                          In Development
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[24px] border border-slate-200/80 bg-white p-8 text-center">
              <p className="text-sm font-bold text-slate-700">
                No tools match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-3 rounded-full border border-slate-200 bg-[#F8FAFD] px-4 py-1.5 text-xs font-bold text-[#4F46E5] hover:bg-[#EEF2FF]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* COMPACT TRUST / INFO FOOTER STRIP */}
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/70 px-5 py-3.5 text-xs text-slate-500 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Runs 100% locally in your browser
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
              Zero data uploaded to servers
            </span>
          </div>
          <span
            className="text-[11px] font-semibold text-slate-400"
            style={{ fontFamily: "'Roboto Mono', monospace" }}
          >
            More hardware utilities coming soon
          </span>
        </section>
      </div>
    </main>
  );
}