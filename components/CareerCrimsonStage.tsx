"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaChartBar,
  FaLaptopCode,
  FaRobot,
  FaBullhorn,
  FaShieldAlt,
  FaLandmark,
  FaComments,
  FaPuzzlePiece,
  FaTable,
  FaCode,
  FaMagic,
  FaBrain,
  FaHammer,
  FaFileAlt,
  FaUserTie,
  FaBriefcase,
  FaArrowRight,
  FaFire,
  FaBolt,
  FaCheckCircle,
  FaRocket,
  FaCompass,
} from "react-icons/fa";

type CareerFilter = "all" | "beginner" | "tech" | "non-coding";

interface CareerPathItem {
  id: string;
  title: string;
  tagline: string;
  level: string;
  demand: string;
  focus: string[];
  filters: CareerFilter[];
  href: string;
  visualType: "chart" | "code" | "ai" | "marketing" | "cyber" | "govt";
  Icon: React.ComponentType<{ className?: string }>;
}

interface SkillItem {
  name: string;
  shortTip: string;
  boost: string;
  levelPct: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface PrepStepItem {
  step: string;
  title: string;
  summary: string;
  actionTag: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const CAREER_PATHS: CareerPathItem[] = [
  {
    id: "data-analyst",
    title: "Data Analyst",
    tagline: "Turn numbers into clear business decisions.",
    level: "Beginner Friendly",
    demand: "High Demand",
    focus: ["Excel", "SQL", "Dashboards"],
    filters: ["all", "beginner", "tech"],
    href: "/data-analytics",
    visualType: "chart",
    Icon: FaChartBar,
  },
  {
    id: "software-dev",
    title: "Software Developer",
    tagline: "Build websites, apps & real digital products.",
    level: "Skill Based",
    demand: "Top Paying",
    focus: ["Web", "Apps", "Logic"],
    filters: ["all", "tech"],
    href: "/technology",
    visualType: "code",
    Icon: FaLaptopCode,
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    tagline: "Build smart systems shaping the future.",
    level: "Future Boom",
    demand: "Fastest Growing",
    focus: ["AI Models", "Python", "Automation"],
    filters: ["all", "tech"],
    href: "/ai",
    visualType: "ai",
    Icon: FaRobot,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    tagline: "Grow brands online with SEO, social & ads.",
    level: "No Coding",
    demand: "High Flexibility",
    focus: ["SEO", "Content", "Growth"],
    filters: ["all", "beginner", "non-coding"],
    href: "/tools",
    visualType: "marketing",
    Icon: FaBullhorn,
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    tagline: "Protect apps, networks & data from threats.",
    level: "High Security",
    demand: "Global Need",
    focus: ["Networks", "Defense", "Audits"],
    filters: ["all", "tech"],
    href: "/technology",
    visualType: "cyber",
    Icon: FaShieldAlt,
  },
  {
    id: "govt-jobs",
    title: "Government Jobs",
    tagline: "Stable public-sector careers via exams.",
    level: "Exam Track",
    demand: "High Stability",
    focus: ["Exams", "Alerts", "Prep"],
    filters: ["all", "beginner", "non-coding"],
    href: "/jobs",
    visualType: "govt",
    Icon: FaLandmark,
  },
];

const FILTER_OPTIONS: { id: CareerFilter; label: string }[] = [
  { id: "all", label: "All Paths" },
  { id: "beginner", label: "Beginner Friendly" },
  { id: "tech", label: "Tech & AI" },
  { id: "non-coding", label: "No Coding" },
];

const PREP_STEPS: PrepStepItem[] = [
  {
    step: "01",
    title: "Build Projects",
    summary: "Real proof of work beats certificates every time.",
    actionTag: "Portfolio",
    Icon: FaHammer,
  },
  {
    step: "02",
    title: "Create Your Resume",
    summary: "1 clean page with clear skills and measurable results.",
    actionTag: "ATS Ready",
    Icon: FaFileAlt,
  },
  {
    step: "03",
    title: "Prepare Interviews",
    summary: "Practice explaining your work in simple words.",
    actionTag: "Confidence",
    Icon: FaUserTie,
  },
  {
    step: "04",
    title: "Find Relevant Jobs",
    summary: "Apply smartly to roles matching your core strengths.",
    actionTag: "Get Hired",
    Icon: FaBriefcase,
  },
];

const SKILLS: SkillItem[] = [
  {
    name: "Communication",
    shortTip: "Explain ideas clearly in interviews, emails & teams.",
    boost: "Used in 100% of jobs",
    levelPct: "95%",
    Icon: FaComments,
  },
  {
    name: "Problem Solving",
    shortTip: "Break big confusing tasks into simple fixable steps.",
    boost: "Top recruiter trait",
    levelPct: "92%",
    Icon: FaPuzzlePiece,
  },
  {
    name: "Excel & Data",
    shortTip: "Organize numbers, spot trends & make faster decisions.",
    boost: "Core office superpower",
    levelPct: "88%",
    Icon: FaTable,
  },
  {
    name: "Programming",
    shortTip: "Automate boring work and build your own digital tools.",
    boost: "High salary multiplier",
    levelPct: "86%",
    Icon: FaCode,
  },
  {
    name: "AI Tools",
    shortTip: "Work 3x faster with smart prompts & daily AI workflows.",
    boost: "Modern career edge",
    levelPct: "94%",
    Icon: FaMagic,
  },
  {
    name: "Critical Thinking",
    shortTip: "Question assumptions and choose the smartest fix.",
    boost: "Leadership foundation",
    levelPct: "90%",
    Icon: FaBrain,
  },
];

const FIRE_EMBERS = [
  { left: "15%", delay: "0s", duration: "2.7s", size: "5px" },
  { left: "34%", delay: "0.8s", duration: "3.1s", size: "4px" },
  { left: "54%", delay: "0.3s", duration: "2.4s", size: "6px" },
  { left: "72%", delay: "1.1s", duration: "2.9s", size: "4px" },
  { left: "87%", delay: "0.5s", duration: "2.6s", size: "5px" },
];

const firedGlassStyles = `
  @keyframes fgFlameBorder {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes fgOrbFloatA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(26px, -24px, 0); }
  }

  @keyframes fgOrbFloatB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-24px, 22px, 0); }
  }

  @keyframes fgEmberFloat {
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

  @keyframes fgGlassShine {
    0% { transform: translate3d(-140%, 0, 0) skewX(-20deg); opacity: 0; }
    20% { opacity: 0.55; }
    55% { opacity: 0.55; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  @keyframes fgPulseBar {
    0%, 100% { transform: scaleY(0.32); opacity: 0.7; }
    50% { transform: scaleY(1); opacity: 1; }
  }

  @keyframes fgCodeLine {
    0%, 100% { width: 32%; opacity: 0.65; }
    50% { width: 92%; opacity: 1; }
  }

  @keyframes fgScanBeam {
    0% { transform: translateY(-100%); opacity: 0.2; }
    50% { opacity: 0.9; }
    100% { transform: translateY(300%); opacity: 0.2; }
  }

  @keyframes fgSonar {
    0% { transform: scale(0.55); opacity: 0.85; }
    100% { transform: scale(1.85); opacity: 0; }
  }

  @keyframes fgSpin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes fgSpinRev {
    0% { transform: rotate(360deg); }
    100% { transform: rotate(0deg); }
  }

  @keyframes fgLaser {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }

  .fg-orb-a { animation: fgOrbFloatA 16s ease-in-out infinite; }
  .fg-orb-b { animation: fgOrbFloatB 20s ease-in-out infinite; }
  .fg-spin { animation: fgSpin 18s linear infinite; }
  .fg-spin-rev { animation: fgSpinRev 24s linear infinite; }
  .fg-sonar { animation: fgSonar 2.3s cubic-bezier(0, 0, 0.2, 1) infinite; }
  .fg-scan { animation: fgScanBeam 2.6s ease-in-out infinite; }
  .fg-laser { animation: fgLaser 3s linear infinite; }

  .fg-bar {
    transform-origin: bottom;
    animation: fgPulseBar var(--dur, 1.5s) ease-in-out var(--del, 0s) infinite;
  }

  .fg-code {
    animation: fgCodeLine var(--dur, 2.2s) ease-in-out var(--del, 0s) infinite;
  }

  .fg-fire-text {
    background-size: 220% 220%;
    animation: fgFlameBorder 5s ease-in-out infinite;
  }

  /* =========================================================
     TRUE TRANSPARENT FIRED GLASS CARD (RAZOR-SHARP TEXT)
     - Background is genuinely see-through frosted glass
     - Animated molten fire rim via CSS mask (never obscures glass)
     - No perspective(), no fractional scale(), no permanent will-change
  ========================================================== */
  .fg-glass-card {
    position: relative;
    overflow: hidden;
    border-radius: 1.75rem;
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.62) 0%,
      rgba(255, 245, 245, 0.42) 55%,
      rgba(254, 215, 170, 0.26) 100%
    );
    backdrop-filter: blur(14px) saturate(165%);
    -webkit-backdrop-filter: blur(14px) saturate(165%);
    box-shadow:
      0 14px 38px rgba(220, 38, 38, 0.09),
      0 4px 12px rgba(249, 115, 22, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.95),
      inset 0 -1px 0 rgba(239, 68, 68, 0.22);
    transition:
      transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.32s ease,
      background 0.32s ease;
  }

  /* Animated Liquid-Fire Perimeter Rim (keeps center 100% transparent) */
  .fg-glass-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.75px;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.92) 0%,
      rgba(251, 146, 60, 0.92) 25%,
      rgba(239, 68, 68, 0.98) 50%,
      rgba(245, 158, 11, 0.9) 75%,
      rgba(255, 255, 255, 0.92) 100%
    );
    background-size: 260% 260%;
    animation: fgFlameBorder 4.8s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  /* Crisp integer lift on hover — zero font scaling blur */
  .fg-glass-card:hover {
    transform: translateY(-6px);
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.74) 0%,
      rgba(255, 241, 242, 0.52) 55%,
      rgba(254, 215, 170, 0.36) 100%
    );
    box-shadow:
      0 22px 52px rgba(220, 38, 38, 0.17),
      0 8px 22px rgba(249, 115, 22, 0.14),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .fg-sheen {
    position: relative;
    overflow: hidden;
  }
  .fg-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 38%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.55),
      transparent
    );
    animation: fgGlassShine 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  .fg-ember {
    position: absolute;
    bottom: 4px;
    border-radius: 9999px;
    background: radial-gradient(circle, #FEF08A 0%, #F97316 55%, #EF4444 100%);
    box-shadow: 0 0 10px rgba(249, 115, 22, 0.85);
    animation: fgEmberFloat var(--dur, 2.8s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  /* Crisp Scroll Reveal — resets transform to NONE when visible so text is 100% sharp */
  .fg-reveal {
    opacity: 0;
    transform: translateY(30px);
    transition:
      opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .fg-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .fg-orb-a,
    .fg-orb-b,
    .fg-spin,
    .fg-spin-rev,
    .fg-sonar,
    .fg-scan,
    .fg-laser,
    .fg-bar,
    .fg-code,
    .fg-fire-text,
    .fg-glass-card::before,
    .fg-sheen::after,
    .fg-ember {
      animation: none !important;
    }
    .fg-reveal {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
`;

function FireMotionPreview({ type }: { type: CareerPathItem["visualType"] }) {
  if (type === "chart") {
    return (
      <div className="relative flex h-24 w-full items-end justify-center gap-2 overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50 px-4 pb-3 pt-4">
        {[
          { h: "42%", dur: "1.4s", del: "0s" },
          { h: "78%", dur: "1.8s", del: "0.2s" },
          { h: "58%", dur: "1.3s", del: "0.35s" },
          { h: "96%", dur: "1.7s", del: "0.1s" },
          { h: "70%", dur: "1.5s", del: "0.45s" },
          { h: "88%", dur: "1.6s", del: "0.25s" },
        ].map((bar, idx) => (
          <span
            key={idx}
            className="fg-bar w-3.5 rounded-t-md bg-gradient-to-t from-red-600 via-orange-500 to-amber-300 shadow-[0_0_12px_rgba(239,68,68,0.45)]"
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

  if (type === "code") {
    return (
      <div className="relative flex h-24 w-full flex-col justify-center gap-2 overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        </div>
        <div className="space-y-1.5">
          <div
            className="fg-code h-2 rounded-full bg-gradient-to-r from-red-600 to-orange-400"
            style={{ "--dur": "2.1s", "--del": "0s" } as React.CSSProperties}
          />
          <div
            className="fg-code h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
            style={{ "--dur": "2.6s", "--del": "0.3s" } as React.CSSProperties}
          />
          <div
            className="fg-code h-2 rounded-full bg-gradient-to-r from-rose-500 to-red-400"
            style={{ "--dur": "1.9s", "--del": "0.6s" } as React.CSSProperties}
          />
        </div>
      </div>
    );
  }

  if (type === "ai") {
    return (
      <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50">
        <div className="fg-spin absolute h-16 w-16 rounded-full border-2 border-dashed border-orange-400/80" />
        <div className="fg-spin-rev absolute h-11 w-11 rounded-full border-2 border-red-300/60 border-t-red-600 border-r-amber-500" />
        <span className="fg-sonar absolute h-10 w-10 rounded-full border-2 border-red-500/50" />
        <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-red-500/35">
          <FaRobot className="h-4 w-4" />
        </span>
      </div>
    );
  }

  if (type === "marketing") {
    return (
      <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50">
        <span className="fg-sonar absolute h-9 w-9 rounded-full border-2 border-red-500/60" />
        <span
          className="fg-sonar absolute h-9 w-9 rounded-full border-2 border-orange-500/60"
          style={{ animationDelay: "0.8s" }}
        />
        <span
          className="fg-sonar absolute h-9 w-9 rounded-full border border-amber-500/60"
          style={{ animationDelay: "1.6s" }}
        />
        <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-amber-500 text-white shadow-md shadow-orange-500/30">
          <FaBullhorn className="h-4 w-4" />
        </span>
      </div>
    );
  }

  if (type === "cyber") {
    return (
      <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(220,38,38,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.28) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="fg-scan absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-red-500/55 to-transparent" />
        <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl border border-red-300 bg-white/85 text-red-600 shadow-md">
          <FaShieldAlt className="h-5 w-5" />
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-500/[0.08] via-orange-400/[0.06] to-white/50">
      <div className="fg-spin absolute h-16 w-16 rounded-full border-2 border-amber-300/60 border-t-red-600" />
      <div className="relative z-10 flex items-center gap-2.5 rounded-xl border border-red-200/80 bg-white/85 px-4 py-2 shadow-sm">
        <FaLandmark className="h-4 w-4 text-red-600" />
        <span className="text-xs font-extrabold tracking-wide text-slate-900">
          Verified Exams
        </span>
      </div>
    </div>
  );
}

export default function CareerCrimsonStage() {
  const [activeFilter, setActiveFilter] = useState<CareerFilter>("all");
  const [selectedSkillIndex, setSelectedSkillIndex] = useState<number>(0);
  const [activePrepIndex, setActivePrepIndex] = useState<number>(0);

  const selectedSkill = SKILLS[selectedSkillIndex];
  const SelectedSkillIcon = selectedSkill.Icon;

  const visibleCareers = CAREER_PATHS.filter((item) =>
    item.filters.includes(activeFilter)
  );

  // Scroll-reveal observer (re-checks cleanly when filter changes)
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-fg-reveal]");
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
  }, [activeFilter]);

  return (
    <div className="relative antialiased">
      <style dangerouslySetInnerHTML={{ __html: firedGlassStyles }} />

      {/* =====================================================
          AMBIENT FIRE LIGHT ORBS BEHIND THE TRANSPARENT GLASS
          (Gives visible refraction through every clear glass card)
      ====================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="fg-orb-a absolute -left-24 top-24 h-[440px] w-[440px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0.22) 0%, rgba(249,115,22,0.12) 45%, transparent 72%)",
          }}
        />
        <div
          className="fg-orb-b absolute -right-24 top-[38%] h-[480px] w-[480px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(circle, rgba(249,115,22,0.24) 0%, rgba(251,191,36,0.14) 45%, transparent 72%)",
          }}
        />
        <div
          className="fg-orb-a absolute bottom-[-120px] left-[28%] h-[460px] w-[460px] rounded-full opacity-85"
          style={{
            background:
              "radial-gradient(circle, rgba(220,38,38,0.20) 0%, rgba(244,63,94,0.10) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* =====================================================
          HERO — TRANSPARENT FIRED GLASS LAUNCHPAD
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-10 sm:px-6 md:pb-20 md:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Ultra-Crisp Headline + Actions */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-300/70 bg-white/75 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-red-700 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
              </span>
              Career Launchpad
            </div>

            <h1 className="mt-5 text-5xl font-black leading-[1.04] tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
              Build a career
              <br />
              <span className="fg-fire-text bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
                that moves you forward.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Clear career paths, practical skills, and a simple 4-step job
              roadmap — zero confusion, built for real results.
            </p>

            {/* Primary & Secondary Buttons */}
            <div className="mt-7 flex flex-wrap gap-3.5">
              <a
                href="#career-paths"
                className="fg-sheen group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-7 py-4 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(239,68,68,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_rgba(249,115,22,0.42)] sm:text-base"
              >
                <FaRocket className="h-4 w-4" />
                <span>Explore Career Paths</span>
                <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <a
                href="#skills"
                className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-white/75 px-6 py-4 text-sm font-extrabold text-slate-900 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-orange-400 hover:bg-white sm:text-base"
              >
                <FaBolt className="h-4 w-4 text-orange-500" />
                <span>Discover Skills</span>
              </a>
            </div>

            {/* Quick Transparent Glass Counters */}
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {[
                { val: "6", label: "Career Paths" },
                { val: "6", label: "Core Skills" },
                { val: "4 Steps", label: "Job Plan" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="fg-glass-card px-4 py-3 text-center sm:text-left"
                >
                  <p className="relative z-10 text-xl font-black text-red-600">
                    {stat.val}
                  </p>
                  <p className="relative z-10 text-xs font-bold text-slate-700">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Transparent Fired-Glass Quick Start Guide */}
          <div className="lg:col-span-5">
            <div className="fg-glass-card fg-sheen p-6 sm:p-7">
              {/* Warm bottom fire glow behind glass */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-75"
                style={{
                  background:
                    "radial-gradient(circle, rgba(249,115,22,0.34) 0%, rgba(239,68,68,0.16) 50%, transparent 72%)",
                }}
              />

              {/* Subtle Rising Fire Embers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {FIRE_EMBERS.map((spark, idx) => (
                  <span
                    key={idx}
                    className="fg-ember"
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
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/80 bg-white/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-red-700">
                  <FaFire className="text-orange-500" />
                  Simple 3-Step Flow
                </span>
                <FaCompass className="fg-spin h-5 w-5 text-red-600" />
              </div>

              <div className="relative z-10 mt-5 space-y-3">
                {[
                  {
                    num: "01",
                    title: "Pick 1 Field Below",
                    sub: "Match what interests you most",
                  },
                  {
                    num: "02",
                    title: "Learn Practical Skills",
                    sub: "Combine tools + communication",
                  },
                  {
                    num: "03",
                    title: "Build & Apply",
                    sub: "Projects, resume & real jobs",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="flex items-center gap-3.5 rounded-2xl border border-white/80 bg-white/65 p-3.5 shadow-sm backdrop-blur-md"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 font-mono text-sm font-black text-white shadow-sm">
                      {item.num}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-slate-950">
                        {item.title}
                      </p>
                      <p className="text-xs font-medium text-slate-600">
                        {item.sub}
                      </p>
                    </div>
                    <FaCheckCircle className="ml-auto h-4 w-4 shrink-0 text-orange-500" />
                  </div>
                ))}
              </div>

              {/* Animated Fire-Energy Progress Bar */}
              <div className="relative z-10 mt-5 h-2 w-full overflow-hidden rounded-full bg-red-100/90">
                <div className="fg-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-red-500 to-amber-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 1: TRANSPARENT FIRED GLASS CAREER CARDS
      ====================================================== */}
      <section
        id="career-paths"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div
          data-fg-reveal
          className="fg-reveal mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-red-600">
              <FaFire className="text-orange-500" /> Step 1 • Explore Paths
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
              Choose your direction.
            </h2>
          </div>

          {/* Easy Normal-User Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                    isSelected
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md shadow-red-500/25"
                      : "border border-red-200/80 bg-white/75 text-slate-700 backdrop-blur-md hover:border-orange-400 hover:text-red-700"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCareers.map((career, idx) => {
            const Icon = career.Icon;
            return (
              <div
                key={career.id}
                data-fg-reveal
                style={{ transitionDelay: `${(idx % 3) * 85}ms` }}
                className="fg-reveal"
              >
                <Link
                  href={career.href}
                  className="fg-glass-card fg-sheen group flex h-full flex-col justify-between p-6"
                >
                  {/* Warm Molten Glow behind transparent bottom edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-52 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-300 group-hover:opacity-95"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(249,115,22,0.34) 0%, rgba(239,68,68,0.16) 50%, transparent 72%)",
                    }}
                  />

                  {/* Rising Fire Embers on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    {FIRE_EMBERS.map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="fg-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                  </div>

                  {/* Top Content (Razor-Sharp Text on Clear Glass) */}
                  <div className="relative z-10">
                    <FireMotionPreview type={career.visualType} />

                    {/* Plain-English Level & Demand Badges */}
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-red-200 bg-white/85 px-3 py-0.5 text-[11px] font-extrabold text-red-700">
                        {career.level}
                      </span>
                      <span className="rounded-full border border-amber-300/80 bg-amber-50/90 px-3 py-0.5 text-[11px] font-extrabold text-amber-800">
                        {career.demand}
                      </span>
                    </div>

                    {/* Icon + Crisp Dark Title */}
                    <div className="mt-4 flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-red-500/20">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-red-700 sm:text-2xl">
                        {career.title}
                      </h3>
                    </div>

                    {/* Short One-Line Plain Summary */}
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-700">
                      {career.tagline}
                    </p>

                    {/* 3 Quick Focus Chips */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {career.focus.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-lg border border-red-100 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate-800"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom CTA Bar */}
                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-red-200/60 pt-4">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                      Explore Path
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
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
          SECTION 2: INTERACTIVE 4-STEP JOB PREP PIPELINE
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div
          data-fg-reveal
          className="fg-reveal fg-glass-card p-6 sm:p-10 md:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(249,115,22,0.22) 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-red-600">
                <FaBolt className="text-orange-500" /> Step 2 • Job Preparation
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
                From learner to hired in 4 steps.
              </h2>
            </div>
            <p className="max-w-xs text-sm font-semibold text-slate-600">
              Tap any step to highlight your action focus.
            </p>
          </div>

          <div className="relative z-10 mt-10">
            {/* Animated Fiery Track Connecting the 4 Cards (Desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-8 right-8 top-9 hidden h-1 overflow-hidden rounded-full bg-red-200/70 lg:block"
            >
              <div className="fg-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-red-600 to-amber-400" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PREP_STEPS.map((item, idx) => {
                const Icon = item.Icon;
                const isActive = idx === activePrepIndex;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActivePrepIndex(idx)}
                    className={`group relative flex flex-col justify-between rounded-3xl border p-5 text-left transition-all duration-300 ${
                      isActive
                        ? "border-red-500 bg-white/95 text-slate-950 shadow-[0_18px_38px_rgba(239,68,68,0.18)] -translate-y-1.5"
                        : "border-white/80 bg-white/55 text-slate-900 backdrop-blur-md hover:-translate-y-1 hover:border-orange-300 hover:bg-white/80"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                            isActive
                              ? "bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-red-500/25"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={`font-mono text-xs font-black ${
                            isActive ? "text-red-600" : "text-slate-400"
                          }`}
                        >
                          STEP {item.step}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-black text-slate-950">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-700">
                        {item.summary}
                      </p>
                    </div>

                    <span
                      className={`mt-4 inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        isActive
                          ? "bg-red-600 text-white"
                          : "border border-red-200 bg-white/80 text-red-700"
                      }`}
                    >
                      {item.actionTag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 3: INTERACTIVE ESSENTIAL SKILLS MATRIX
      ====================================================== */}
      <section
        id="skills"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Transparent Fired-Glass Selected Skill Spotlight */}
          <div data-fg-reveal className="fg-reveal lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-red-600">
              <FaFire className="text-orange-500" /> Step 3 • Universal Skills
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Skills that work in every job.
            </h2>
            <p className="mt-2.5 text-sm font-medium text-slate-700">
              Tap any skill tile to see why employers value it.
            </p>

            <div className="fg-glass-card fg-sheen mt-6 p-6">
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-red-500/25">
                  <SelectedSkillIcon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-orange-300 bg-amber-50/90 px-3 py-1 text-xs font-extrabold text-amber-900">
                  {selectedSkill.boost}
                </span>
              </div>

              <h3 className="relative z-10 mt-4 text-2xl font-black text-slate-950">
                {selectedSkill.name}
              </h3>
              <p className="relative z-10 mt-1.5 text-sm font-medium text-slate-700">
                {selectedSkill.shortTip}
              </p>

              {/* Crisp Fire Impact Bar */}
              <div className="relative z-10 mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-700">
                  <span>Career Impact</span>
                  <span className="text-red-600">{selectedSkill.levelPct}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-red-100/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-500"
                    style={{ width: selectedSkill.levelPct }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: 6 Transparent Fired-Glass Skill Tiles */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-7">
            {SKILLS.map((skill, idx) => {
              const Icon = skill.Icon;
              const isSelected = idx === selectedSkillIndex;
              return (
                <div
                  key={skill.name}
                  data-fg-reveal
                  style={{ transitionDelay: `${(idx % 3) * 75}ms` }}
                  className="fg-reveal"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSkillIndex(idx)}
                    className={`fg-glass-card flex h-full w-full flex-col items-start justify-between p-5 text-left ${
                      isSelected
                        ? "ring-2 ring-red-500/80 shadow-[0_18px_40px_rgba(239,68,68,0.2)]"
                        : ""
                    }`}
                  >
                    <span
                      className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                        isSelected
                          ? "bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md"
                          : "border border-red-200/80 bg-white/85 text-red-600"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <div className="relative z-10 mt-5">
                      <p className="text-base font-black leading-snug text-slate-950">
                        {skill.name}
                      </p>
                      <p className="mt-1 text-[11px] font-extrabold text-red-600">
                        {skill.levelPct} Impact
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
          SECTION 4: TRANSPARENT FIRED GLASS CTA
      ====================================================== */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6">
        <div
          data-fg-reveal
          className="fg-reveal fg-glass-card fg-sheen px-6 py-12 text-center sm:px-12 md:py-16"
        >
          {/* Warm glowing center fire aura refracting through the clear glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60"
            style={{
              background:
                "radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(239,68,68,0.14) 50%, transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {FIRE_EMBERS.map((spark, idx) => (
              <span
                key={idx}
                className="fg-ember"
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
          </div>

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-300 bg-white/80 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.24em] text-red-700">
              <FaRocket /> Start Now
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Don&apos;t wait for the perfect career.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm font-medium text-slate-700 sm:text-base">
              Pick one path, build one skill, and take your first real step
              today.
            </p>

            <Link
              href="/"
              className="fg-sheen mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-8 py-4 text-sm font-black text-white shadow-[0_14px_34px_rgba(239,68,68,0.32)] transition-all duration-300 hover:-translate-y-1 sm:text-base"
            >
              <span>Explore MindraInfo</span>
              <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}