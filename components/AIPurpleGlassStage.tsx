"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaTools,
  FaMagic,
  FaComments,
  FaCogs,
  FaRocket,
  FaBrain,
  FaArrowRight,
  FaBolt,
  FaCheckCircle,
  FaShieldAlt,
  FaLightbulb,
  FaSearch,
  FaPenNib,
  FaClock,
  FaCode,
  FaLock,
  FaUserCheck,
} from "react-icons/fa";

interface AITopicItem {
  id: string;
  title: string;
  badge: string;
  tagline: string;
  href: string;
  chips: string[];
  visualType: "tools" | "genai" | "prompt" | "automation" | "careers" | "ml";
  Icon: React.ComponentType<{ className?: string }>;
}

interface AIRoadmapStep {
  num: string;
  label: string;
  shortDesc: string;
  takeaway: string;
  href: string;
  cta: string;
}

interface AIIdeaItem {
  title: string;
  shortTip: string;
  example: string;
  tag: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const AI_TOPICS: AITopicItem[] = [
  {
    id: "ai-tools",
    title: "AI Tools",
    badge: "Everyday Stack",
    tagline: "Smart tools for writing, research, design, coding & speed.",
    href: "/ai/tools",
    chips: ["Writing", "Research", "Productivity"],
    visualType: "tools",
    Icon: FaTools,
  },
  {
    id: "generative-ai",
    title: "Generative AI",
    badge: "Create Anything",
    tagline: "How AI generates text, images, audio, code & video.",
    href: "/ai/generative-ai",
    chips: ["Text", "Images", "Audio & Video"],
    visualType: "genai",
    Icon: FaMagic,
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    badge: "High-Leverage Skill",
    tagline: "Write clear instructions that get accurate results every time.",
    href: "/ai/prompt-engineering",
    chips: ["Context", "Role Prompting", "Precision"],
    visualType: "prompt",
    Icon: FaComments,
  },
  {
    id: "ai-automation",
    title: "AI Automation",
    badge: "Save Hours",
    tagline: "Connect AI workflows to handle repetitive daily work.",
    href: "/ai/automation",
    chips: ["Workflows", "No-Code", "Agents"],
    visualType: "automation",
    Icon: FaCogs,
  },
  {
    id: "ai-careers",
    title: "AI & Careers",
    badge: "Future Ready",
    tagline: "See how AI is reshaping jobs & opening new career paths.",
    href: "/ai/careers",
    chips: ["New Roles", "Upskilling", "Growth"],
    visualType: "careers",
    Icon: FaRocket,
  },
  {
    id: "machine-learning",
    title: "Machine Learning",
    badge: "Under the Hood",
    tagline: "Understand how models learn patterns directly from data.",
    href: "/ai/machine-learning",
    chips: ["Models", "Patterns", "Training"],
    visualType: "ml",
    Icon: FaBrain,
  },
];

const AI_ROADMAP: AIRoadmapStep[] = [
  {
    num: "01",
    label: "Understand what AI actually is",
    shortDesc: "Cut through the hype and learn what AI can and cannot do.",
    takeaway: "Clear mental model of modern AI without complex math.",
    href: "/ai/generative-ai",
    cta: "Read Basics",
  },
  {
    num: "02",
    label: "Learn how generative AI works",
    shortDesc: "See how language, image, and audio models create new output.",
    takeaway: "Know why models hallucinate and how to guide them.",
    href: "/ai/generative-ai",
    cta: "Explore Gen AI",
  },
  {
    num: "03",
    label: "Master effective prompting",
    shortDesc: "Give structure, examples, and constraints for 10x better answers.",
    takeaway: "Turn vague replies into ready-to-use output in one try.",
    href: "/ai/prompt-engineering",
    cta: "Learn Prompting",
  },
  {
    num: "04",
    label: "Explore useful AI tools",
    shortDesc: "Pick 2–3 reliable tools for notes, design, study, or coding.",
    takeaway: "Build a focused daily toolkit instead of chasing 100 apps.",
    href: "/ai/tools",
    cta: "Browse Tools",
  },
  {
    num: "05",
    label: "Build AI-assisted workflows",
    shortDesc: "Automate repetitive summaries, emails, and data sorting.",
    takeaway: "Save hours every week with repeatable AI systems.",
    href: "/ai/automation",
    cta: "See Automation",
  },
  {
    num: "06",
    label: "Learn the fundamentals of machine learning",
    shortDesc: "Explore datasets, features, training, and model evaluation.",
    takeaway: "Strong technical base for AI & data career tracks.",
    href: "/ai/machine-learning",
    cta: "Start ML",
  },
];

const AI_IDEAS: AIIdeaItem[] = [
  {
    title: "Use AI to learn faster",
    shortTip: "Ask for simple analogies, quizzes & step-by-step breakdowns.",
    example: '"Explain SQL JOINs using a simple shop inventory example, then quiz me."',
    tag: "Study Boost",
    Icon: FaLightbulb,
  },
  {
    title: "Automate repetitive tasks",
    shortTip: "Turn messy notes into clean checklists, emails & structured tables.",
    example: '"Convert these rough meeting notes into an action list with deadlines."',
    tag: "Time Saver",
    Icon: FaCogs,
  },
  {
    title: "Analyze information",
    shortTip: "Summarize long PDFs, compare options & spot key trends quickly.",
    example: '"Compare these 3 job descriptions and list the top 5 repeated skills."',
    tag: "Fast Research",
    Icon: FaSearch,
  },
  {
    title: "Create content",
    shortTip: "Brainstorm hooks, outlines, social posts & clear visuals faster.",
    example: '"Draft 5 concise, plain-English LinkedIn headlines for a junior analyst."',
    tag: "Creative Flow",
    Icon: FaPenNib,
  },
  {
    title: "Improve productivity",
    shortTip: "Plan daily priorities, draft replies & remove blank-page friction.",
    example: '"Break my 4-week Python goal into a 45-minute daily study schedule."',
    tag: "Daily Speed",
    Icon: FaClock,
  },
  {
    title: "Build AI-powered projects",
    shortTip: "Prototype mini web tools, bots & portfolio apps with AI assistance.",
    example: '"Help me architect a simple resume keyword checker with React."',
    tag: "Builder Mode",
    Icon: FaCode,
  },
];

const VIOLET_EMBERS = [
  { left: "14%", delay: "0s", duration: "2.7s", size: "5px" },
  { left: "33%", delay: "0.8s", duration: "3.1s", size: "4px" },
  { left: "52%", delay: "0.3s", duration: "2.5s", size: "6px" },
  { left: "73%", delay: "1.1s", duration: "2.9s", size: "4px" },
  { left: "88%", delay: "0.5s", duration: "2.6s", size: "5px" },
];

const CRYSTAL_SPARKS = [
  { left: "15%", delay: "0s", duration: "6.2s", size: "10px" },
  { left: "42%", delay: "1.5s", duration: "7.0s", size: "8px" },
  { left: "68%", delay: "0.7s", duration: "6.5s", size: "11px" },
  { left: "85%", delay: "2.1s", duration: "7.4s", size: "9px" },
];

const purpleGlassStyles = `
  @keyframes pgLiquidBorder {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes pgOrbFloatA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(26px, -22px, 0); }
  }

  @keyframes pgOrbFloatB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-24px, 24px, 0); }
  }

  @keyframes pgEmberRise {
    0% {
      transform: translate3d(0, 8px, 0) scale(0.5);
      opacity: 0;
    }
    25% {
      opacity: 0.95;
    }
    100% {
      transform: translate3d(0, -68px, 0) scale(1.1);
      opacity: 0;
    }
  }

  @keyframes pgSparkDrift {
    0% {
      transform: translate3d(0, 14px, 0) rotate(0deg);
      opacity: 0;
    }
    25% {
      opacity: 0.85;
    }
    70% {
      opacity: 0.6;
    }
    100% {
      transform: translate3d(20px, -84px, 0) rotate(90deg);
      opacity: 0;
    }
  }

  @keyframes pgGlassSweep {
    0% { transform: translate3d(-140%, 0, 0) skewX(-20deg); opacity: 0; }
    20% { opacity: 0.55; }
    55% { opacity: 0.55; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  @keyframes pgPulseBar {
    0%, 100% { transform: scaleY(0.32); opacity: 0.7; }
    50% { transform: scaleY(1); opacity: 1; }
  }

  @keyframes pgLineType {
    0%, 100% { width: 30%; opacity: 0.65; }
    50% { width: 92%; opacity: 1; }
  }

  @keyframes pgSpin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes pgSpinRev {
    0% { transform: rotate(360deg); }
    100% { transform: rotate(0deg); }
  }

  @keyframes pgNodePulse {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }

  @keyframes pgSonar {
    0% { transform: scale(0.55); opacity: 0.8; }
    100% { transform: scale(1.8); opacity: 0; }
  }

  @keyframes pgLaserFlow {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }

  .pg-orb-a { animation: pgOrbFloatA 16s ease-in-out infinite; }
  .pg-orb-b { animation: pgOrbFloatB 20s ease-in-out infinite; }
  .pg-spin { animation: pgSpin 16s linear infinite; }
  .pg-spin-rev { animation: pgSpinRev 22s linear infinite; }
  .pg-sonar { animation: pgSonar 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; }
  .pg-laser { animation: pgLaserFlow 3s linear infinite; }

  .pg-bar {
    transform-origin: bottom;
    animation: pgPulseBar var(--dur, 1.5s) ease-in-out var(--del, 0s) infinite;
  }

  .pg-line {
    animation: pgLineType var(--dur, 2.2s) ease-in-out var(--del, 0s) infinite;
  }

  .pg-node {
    animation: pgNodePulse var(--dur, 2.1s) ease-in-out var(--del, 0s) infinite;
  }

  .pg-violet-text {
    background-size: 220% 220%;
    animation: pgLiquidBorder 5.2s ease-in-out infinite;
  }

  /* =========================================================
     TRUE TRANSPARENT PURPLE CRYSTAL GLASS (ZERO TEXT BLUR)
     - Clear frosted lavender-crystal surface lets violet light refract through
     - Animated liquid-purple & indigo rim via CSS mask
     - Crisp integer hover lift & transform:none reveal keep text razor-sharp
  ========================================================== */
  .pg-glass-card {
    position: relative;
    overflow: hidden;
    border-radius: 1.75rem;
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.66) 0%,
      rgba(245, 243, 255, 0.46) 55%,
      rgba(221, 214, 254, 0.28) 100%
    );
    backdrop-filter: blur(14px) saturate(165%);
    -webkit-backdrop-filter: blur(14px) saturate(165%);
    box-shadow:
      0 14px 38px rgba(109, 40, 217, 0.09),
      0 4px 12px rgba(79, 70, 229, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.96),
      inset 0 -1px 0 rgba(139, 92, 246, 0.25);
    transition:
      transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.32s ease,
      background 0.32s ease;
  }

  .pg-glass-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.75px;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.96) 0%,
      rgba(167, 139, 250, 0.94) 26%,
      rgba(124, 58, 237, 0.98) 50%,
      rgba(79, 70, 229, 0.92) 74%,
      rgba(56, 189, 248, 0.85) 90%,
      rgba(255, 255, 255, 0.96) 100%
    );
    background-size: 260% 260%;
    animation: pgLiquidBorder 5s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  .pg-glass-card:hover {
    transform: translateY(-6px);
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.78) 0%,
      rgba(245, 243, 255, 0.56) 55%,
      rgba(221, 214, 254, 0.38) 100%
    );
    box-shadow:
      0 22px 52px rgba(109, 40, 217, 0.16),
      0 8px 22px rgba(79, 70, 229, 0.12),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .pg-sheen {
    position: relative;
    overflow: hidden;
  }
  .pg-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 38%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.58),
      transparent
    );
    animation: pgGlassSweep 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  .pg-ember {
    position: absolute;
    bottom: 4px;
    border-radius: 9999px;
    background: radial-gradient(circle, #F5F3FF 0%, #A78BFA 50%, #7C3AED 100%);
    box-shadow: 0 0 10px rgba(139, 92, 246, 0.85);
    animation: pgEmberRise var(--dur, 2.8s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  .pg-spark {
    position: absolute;
    bottom: 6px;
    border-radius: 3px;
    background: linear-gradient(
      135deg,
      rgba(243, 232, 255, 0.95) 0%,
      rgba(167, 139, 250, 0.82) 55%,
      rgba(79, 70, 229, 0.72) 100%
    );
    box-shadow: 0 0 10px rgba(124, 58, 237, 0.38);
    animation: pgSparkDrift var(--dur, 6.5s) ease-in-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  /* Crisp Scroll Reveal — resets transform to NONE when visible */
  .pg-reveal {
    opacity: 0;
    transform: translateY(28px);
    transition:
      opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .pg-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .pg-orb-a,
    .pg-orb-b,
    .pg-spin,
    .pg-spin-rev,
    .pg-sonar,
    .pg-laser,
    .pg-bar,
    .pg-line,
    .pg-node,
    .pg-violet-text,
    .pg-glass-card::before,
    .pg-sheen::after,
    .pg-ember,
    .pg-spark {
      animation: none !important;
    }
    .pg-reveal {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
`;

function AITopicVisual({ type }: { type: AITopicItem["visualType"] }) {
  if (type === "tools") {
    const blocks = [
      { dur: "1.8s", del: "0s", strong: true },
      { dur: "2.2s", del: "0.25s", strong: false },
      { dur: "1.9s", del: "0.45s", strong: true },
      { dur: "2.1s", del: "0.15s", strong: false },
    ];
    return (
      <div className="relative flex h-22 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-500/[0.08] via-indigo-400/[0.06] to-white/60 px-4 py-3">
        {blocks.map((b, idx) => (
          <span
            key={idx}
            className={`pg-node flex h-10 w-10 items-center justify-center rounded-xl border ${
              b.strong
                ? "border-violet-300 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm"
                : "border-violet-200 bg-white/85 text-violet-600"
            }`}
            style={
              {
                "--dur": b.dur,
                "--del": b.del,
              } as React.CSSProperties
            }
          >
            <FaBolt className="h-3.5 w-3.5" />
          </span>
        ))}
      </div>
    );
  }

  if (type === "genai") {
    return (
      <div className="relative flex h-22 w-full items-center justify-center overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-purple-500/[0.09] via-fuchsia-400/[0.07] to-cyan-400/[0.06]">
        <div className="pg-spin absolute h-16 w-16 rounded-full border-2 border-dashed border-violet-400/80" />
        <div className="pg-spin-rev absolute h-11 w-11 rounded-full border-2 border-purple-200 border-t-violet-600 border-r-cyan-500" />
        <span className="pg-sonar absolute h-10 w-10 rounded-full border-2 border-violet-400/60" />
        <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white shadow-md shadow-violet-500/35">
          <FaMagic className="h-4 w-4" />
        </span>
      </div>
    );
  }

  if (type === "prompt") {
    return (
      <div className="relative flex h-22 w-full flex-col justify-center gap-2 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-500/[0.08] via-indigo-400/[0.06] to-white/60 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-600" />
          <span className="h-2 w-2 rounded-full bg-indigo-400" />
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
        </div>
        <div
          className="pg-line h-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-500"
          style={{ "--dur": "2.1s", "--del": "0s" } as React.CSSProperties}
        />
        <div
          className="pg-line h-2 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400"
          style={{ "--dur": "2.6s", "--del": "0.35s" } as React.CSSProperties}
        />
      </div>
    );
  }

  if (type === "automation") {
    return (
      <div className="relative flex h-22 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-500/[0.08] via-indigo-400/[0.06] to-white/60">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200 bg-white/85 text-violet-600 shadow-sm">
          <FaCogs className="pg-spin h-5 w-5" />
        </span>
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-violet-200/80">
          <div className="pg-laser h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-violet-600 to-cyan-400" />
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
          <FaCheckCircle className="h-4 w-4" />
        </span>
      </div>
    );
  }

  if (type === "careers") {
    return (
      <div className="relative flex h-22 w-full items-end justify-center gap-2 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-500/[0.08] via-indigo-400/[0.06] to-white/60 px-4 pb-2.5 pt-3">
        {[
          { h: "42%", dur: "1.4s", del: "0s" },
          { h: "65%", dur: "1.7s", del: "0.2s" },
          { h: "55%", dur: "1.3s", del: "0.35s" },
          { h: "88%", dur: "1.6s", del: "0.1s" },
          { h: "98%", dur: "1.5s", del: "0.4s" },
        ].map((bar, idx) => (
          <span
            key={idx}
            className="pg-bar w-3.5 rounded-t-md bg-gradient-to-t from-indigo-700 via-violet-500 to-cyan-300 shadow-[0_0_10px_rgba(124,58,237,0.35)]"
            style={
              {
                height: bar.h,
                "--dur": bar.dur,
                "--del": bar.del,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  // machine learning — fixed integer SVG coordinates (100% hydration safe)
  return (
    <div className="relative flex h-22 w-full items-center justify-center overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-500/[0.08] via-indigo-400/[0.06] to-white/60">
      <svg
        viewBox="0 0 180 72"
        className="h-16 w-40"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M28 18 L90 16 L152 36 M28 54 L90 56 L152 36 M28 18 L90 56 M28 54 L90 16 M90 16 L90 56"
          stroke="#8B5CF6"
          strokeOpacity="0.45"
          strokeWidth="1.6"
        />
        <circle cx="28" cy="18" r="5" fill="#7C3AED" className="pg-node" />
        <circle cx="28" cy="54" r="5" fill="#4F46E5" className="pg-node" />
        <circle cx="90" cy="16" r="5.5" fill="#9333EA" className="pg-node" />
        <circle cx="90" cy="56" r="5.5" fill="#06B6D4" className="pg-node" />
        <circle cx="152" cy="36" r="6.5" fill="#6D28D9" className="pg-node" />
      </svg>
    </div>
  );
}

export default function AIPurpleGlassStage() {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [activeIdeaIdx, setActiveIdeaIdx] = useState<number>(0);

  const selectedStep = AI_ROADMAP[activeStepIdx];
  const selectedIdea = AI_IDEAS[activeIdeaIdx];
  const SelectedIdeaIcon = selectedIdea.Icon;

  // Lightweight IntersectionObserver for crisp scroll reveals
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-pg-reveal]");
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
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative antialiased">
      <style dangerouslySetInnerHTML={{ __html: purpleGlassStyles }} />

      {/* =====================================================
          SCROLL-REFRACTING PURPLE LIGHT ORBS BEHIND CLEAR GLASS
      ====================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="pg-orb-a absolute -left-24 top-16 h-[460px] w-[460px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.22) 0%, rgba(167,139,250,0.12) 46%, transparent 72%)",
          }}
        />
        <div
          className="pg-orb-b absolute -right-24 top-[36%] h-[500px] w-[500px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(79,70,229,0.20) 0%, rgba(192,132,252,0.14) 48%, transparent 72%)",
          }}
        />
        <div
          className="pg-orb-a absolute bottom-[-130px] left-[28%] h-[480px] w-[480px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(circle, rgba(147,51,234,0.18) 0%, rgba(56,189,248,0.11) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* =====================================================
          HERO — LIGHT PURPLE CRYSTAL LAUNCHPAD + NEURAL CORE
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-10 sm:px-6 md:pb-20 md:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Sharp Dark Ink Typography + Instant Jump Actions */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/80 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-800 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-600" />
              </span>
              Artificial Intelligence
            </div>

            <h1 className="mt-5 text-5xl font-black leading-[1.04] tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
              Understand AI.
              <br />
              <span className="pg-violet-text bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Use it intelligently.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Practical AI guides, tools, prompting, and workflows — explained
              simply so you can learn faster and build smarter.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-7 flex flex-wrap gap-3.5">
              <a
                href="#ai-topics"
                className="pg-sheen group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 px-7 py-4 text-sm font-extrabold text-white shadow-[0_14px_32px_rgba(124,58,237,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(109,40,217,0.42)] sm:text-base"
              >
                <FaMagic className="h-4 w-4 text-violet-200" />
                <span>Explore AI</span>
                <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <a
                href="#ai-roadmap"
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-white/80 px-6 py-4 text-sm font-extrabold text-slate-900 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-400 hover:bg-white sm:text-base"
              >
                <FaBolt className="h-4 w-4 text-violet-600" />
                <span>Start Learning</span>
              </a>
            </div>

            {/* Compact Purple-Glass Metrics */}
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {[
                { val: "6 Hubs", label: "Core AI Areas" },
                { val: "6 Steps", label: "Clear Path" },
                { val: "Practical", label: "Real Use Cases" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="pg-glass-card px-4 py-3 text-center sm:text-left"
                >
                  <p className="relative z-10 text-lg font-black text-violet-700 sm:text-xl">
                    {stat.val}
                  </p>
                  <p className="relative z-10 text-xs font-bold text-slate-700">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Transparent Purple-Glass Neural Command Card */}
          <div className="lg:col-span-5">
            <div className="pg-glass-card pg-sheen p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-80"
                style={{
                  background:
                    "radial-gradient(circle, rgba(139,92,246,0.34) 0%, rgba(79,70,229,0.16) 50%, transparent 72%)",
                }}
              />

              {/* Rising Violet Sparks & Embers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {CRYSTAL_SPARKS.map((spark, idx) => (
                  <span
                    key={`hero-spark-${idx}`}
                    className="pg-spark"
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
                {VIOLET_EMBERS.map((ember, idx) => (
                  <span
                    key={`hero-ember-${idx}`}
                    className="pg-ember"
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

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/80 bg-white/85 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-violet-800">
                  <FaBrain className="text-violet-600" />
                  Neural Flow
                </span>
                <span className="rounded-full bg-violet-100/90 px-2.5 py-0.5 font-mono text-[11px] font-black text-violet-800">
                  AI READY
                </span>
              </div>

              {/* Clean Fixed-Coordinate Animated Neural Network SVG */}
              <div className="relative z-10 mt-4 flex h-28 items-center justify-center rounded-2xl border border-violet-200/75 bg-white/60 backdrop-blur-md">
                <svg
                  viewBox="0 0 320 100"
                  className="h-24 w-full max-w-[300px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M36 24 L116 20 L196 30 L284 50 M36 76 L116 80 L196 70 L284 50 M36 24 L116 80 M36 76 L116 20 M116 20 L196 70 M116 80 L196 30"
                    stroke="#7C3AED"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                  <circle cx="36" cy="24" r="6" fill="#7C3AED" className="pg-node" />
                  <circle cx="36" cy="76" r="6" fill="#4F46E5" className="pg-node" />
                  <circle cx="116" cy="20" r="6.5" fill="#9333EA" className="pg-node" />
                  <circle cx="116" cy="80" r="6.5" fill="#06B6D4" className="pg-node" />
                  <circle cx="196" cy="30" r="6.5" fill="#6D28D9" className="pg-node" />
                  <circle cx="196" cy="70" r="6.5" fill="#4F46E5" className="pg-node" />
                  <circle cx="284" cy="50" r="8" fill="#7C3AED" className="pg-node" />
                </svg>
              </div>

              <div className="relative z-10 mt-4 space-y-2.5">
                {[
                  {
                    num: "01",
                    title: "Understand",
                    sub: "How modern AI tools actually think",
                  },
                  {
                    num: "02",
                    title: "Prompt Clearly",
                    sub: "Turn ideas into sharp outputs fast",
                  },
                  {
                    num: "03",
                    title: "Automate & Build",
                    sub: "Apply AI to study, work & careers",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="flex items-center gap-3 rounded-2xl border border-white/85 bg-white/70 p-3 shadow-sm backdrop-blur-md"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 font-mono text-xs font-black text-white shadow-sm">
                      {item.num}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-slate-950">
                        {item.title}
                      </p>
                      <p className="text-xs font-medium text-slate-700">
                        {item.sub}
                      </p>
                    </div>
                    <FaCheckCircle className="ml-auto h-4 w-4 shrink-0 text-violet-600" />
                  </div>
                ))}
              </div>

              {/* Animated Violet Energy Bar */}
              <div className="relative z-10 mt-4 h-2 w-full overflow-hidden rounded-full bg-violet-100/90">
                <div className="pg-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-violet-600 to-cyan-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 1: 6 AI TOPIC CARDS (ALL /ai/* ROUTES PRESERVED)
      ====================================================== */}
      <section
        id="ai-topics"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div
          data-pg-reveal
          className="pg-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-violet-700">
              <FaMagic className="text-violet-600" /> Explore AI
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
              What do you want to learn?
            </h2>
          </div>
          <p className="max-w-sm text-sm font-medium text-slate-700">
            AI is bigger than chatbots — pick any hub below to dive straight in.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {AI_TOPICS.map((topic, idx) => {
            const Icon = topic.Icon;
            return (
              <div
                key={topic.id}
                data-pg-reveal
                style={{ transitionDelay: `${(idx % 3) * 85}ms` }}
                className="pg-reveal"
              >
                <Link
                  href={topic.href}
                  className="pg-glass-card pg-sheen group flex h-full flex-col justify-between p-6"
                >
                  {/* Glowing Violet Bottom Aura */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-52 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-300 group-hover:opacity-95"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(139,92,246,0.34) 0%, rgba(79,70,229,0.16) 50%, transparent 72%)",
                    }}
                  />

                  {/* Rising Sparks & Embers on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    {CRYSTAL_SPARKS.slice(0, 2).map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="pg-spark opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                        className="pg-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                    <AITopicVisual type={topic.visualType} />

                    <div className="mt-5 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-violet-200 bg-white/85 px-3 py-0.5 text-[11px] font-extrabold text-violet-800">
                        {topic.badge}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-violet-800">
                      {topic.title}
                    </h3>

                    <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
                      {topic.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {topic.chips.map((chip) => (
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
                      Explore
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                      <FaArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          SECTION 2: INTERACTIVE 6-STEP AI LEARNING PATH
      ====================================================== */}
      <section
        id="ai-roadmap"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div
          data-pg-reveal
          className="pg-reveal pg-glass-card p-6 sm:p-10 md:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-violet-700">
                <FaBolt className="text-violet-600" /> AI Learning Path
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
                Start with the fundamentals.
              </h2>
            </div>
            <p className="max-w-xs text-sm font-semibold text-slate-700">
              Tap any step to see what you gain and jump straight to the guide.
            </p>
          </div>

          <div className="relative z-10 mt-9 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {AI_ROADMAP.map((step, idx) => {
              const isActive = idx === activeStepIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition-all duration-300 ${
                    isActive
                      ? "border-violet-500 bg-white/95 text-slate-950 shadow-[0_18px_38px_rgba(124,58,237,0.18)] -translate-y-1"
                      : "border-white/85 bg-white/60 text-slate-900 backdrop-blur-md hover:-translate-y-0.5 hover:border-violet-300 hover:bg-white/85"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl font-mono text-xs font-black transition-colors ${
                          isActive
                            ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm"
                            : "bg-violet-100 text-violet-800"
                        }`}
                      >
                        {step.num}
                      </span>
                      <FaCheckCircle
                        className={`h-4 w-4 ${
                          isActive ? "text-violet-600" : "text-violet-200"
                        }`}
                      />
                    </div>

                    <h3 className="mt-4 text-base font-black leading-snug text-slate-950">
                      {step.label}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-700">
                      {step.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Selected Step Action Banner */}
          <div className="relative z-10 mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-violet-200/85 bg-white/80 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center">
            <div className="flex items-start gap-3 sm:items-center">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 font-mono text-xs font-black text-white">
                {selectedStep.num}
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                  Step {selectedStep.num} Outcome
                </p>
                <p className="text-sm font-bold text-slate-950">
                  {selectedStep.takeaway}
                </p>
              </div>
            </div>

            <Link
              href={selectedStep.href}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5"
            >
              <span>{selectedStep.cta}</span>
              <FaArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 3: PRACTICAL AI IN EVERYDAY WORK
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Interactive Real Prompt Spotlight */}
          <div data-pg-reveal className="pg-reveal lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-violet-700">
              <FaRocket className="text-violet-600" /> Practical AI
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Don&apos;t just learn AI. Use it daily.
            </h2>
            <p className="mt-2.5 text-sm font-medium text-slate-700">
              Tap any use case to see a real prompt you can try right now.
            </p>

            <div className="pg-glass-card pg-sheen mt-6 p-6">
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25">
                  <SelectedIdeaIcon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-violet-300 bg-violet-50/90 px-3 py-1 text-xs font-extrabold text-violet-900">
                  {selectedIdea.tag}
                </span>
              </div>

              <h3 className="relative z-10 mt-4 text-2xl font-black text-slate-950">
                {selectedIdea.title}
              </h3>
              <p className="relative z-10 mt-1.5 text-sm font-medium text-slate-700">
                {selectedIdea.shortTip}
              </p>

              <div className="relative z-10 mt-4 rounded-2xl border border-violet-200/80 bg-white/85 p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                  Try This Prompt
                </p>
                <p className="mt-1 text-xs font-bold leading-relaxed text-slate-900 sm:text-sm">
                  {selectedIdea.example}
                </p>
              </div>
            </div>
          </div>

          {/* Right: 6 Interactive Purple-Glass Everyday AI Tiles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {AI_IDEAS.map((idea, idx) => {
              const Icon = idea.Icon;
              const isSelected = idx === activeIdeaIdx;
              return (
                <div
                  key={idea.title}
                  data-pg-reveal
                  style={{ transitionDelay: `${(idx % 3) * 75}ms` }}
                  className="pg-reveal"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdeaIdx(idx)}
                    className={`pg-glass-card flex h-full w-full items-start gap-4 p-5 text-left ${
                      isSelected
                        ? "ring-2 ring-violet-500/85 shadow-[0_16px_38px_rgba(124,58,237,0.18)]"
                        : ""
                    }`}
                  >
                    <span
                      className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm"
                          : "border border-violet-200/80 bg-white/85 text-violet-700"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="relative z-10">
                      <p className="text-base font-black leading-snug text-slate-950">
                        {idea.title}
                      </p>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700">
                        {idea.shortTip}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 4: RESPONSIBLE AI — TRANSPARENT PURPLE SHIELD
      ====================================================== */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6">
        <div
          data-pg-reveal
          className="pg-reveal pg-glass-card pg-sheen px-6 py-10 sm:px-10 md:py-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-65"
            style={{
              background:
                "radial-gradient(circle, rgba(139,92,246,0.26) 0%, rgba(79,70,229,0.12) 50%, transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {CRYSTAL_SPARKS.map((spark, idx) => (
              <span
                key={`resp-spark-${idx}`}
                className="pg-spark"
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
            {VIOLET_EMBERS.map((ember, idx) => (
              <span
                key={`resp-ember-${idx}`}
                className="pg-ember"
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

          <div className="relative z-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-300 bg-white/85 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-800">
              <FaShieldAlt className="text-violet-600" /> Responsible AI
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Use AI with judgment.
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-sm font-medium leading-relaxed text-slate-700 sm:text-base">
              AI is a powerful co-pilot, not an infallible source. Keep these
              three simple habits every time you use it.
            </p>

            {/* 3 Crisp Scannable Rules */}
            <div className="mt-7 grid grid-cols-1 gap-3.5 text-left sm:grid-cols-3">
              {[
                {
                  title: "Verify Important Facts",
                  desc: "Double-check numbers, dates, and critical claims before publishing.",
                  Icon: FaCheckCircle,
                },
                {
                  title: "Protect Private Data",
                  desc: "Never paste passwords, bank info, or sensitive personal records.",
                  Icon: FaLock,
                },
                {
                  title: "Stay in Control",
                  desc: "Use AI as an assistant while keeping final decisions human.",
                  Icon: FaUserCheck,
                },
              ].map((rule) => {
                const RuleIcon = rule.Icon;
                return (
                  <div
                    key={rule.title}
                    className="rounded-2xl border border-violet-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-md"
                  >
                    <RuleIcon className="h-4 w-4 text-violet-600" />
                    <h3 className="mt-2.5 text-sm font-black text-slate-950">
                      {rule.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700">
                      {rule.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}