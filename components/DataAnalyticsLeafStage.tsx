"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaFileExcel,
  FaDatabase,
  FaChartBar,
  FaPython,
  FaArrowRight,
  FaLeaf,
  FaSeedling,
  FaBolt,
  FaCheckCircle,
  FaBriefcase,
  FaHammer,
  FaBroom,
  FaChartPie,
  FaCalculator,
  FaPuzzlePiece,
  FaChartLine,
  FaUsers,
  FaShoppingCart,
  FaRocket,
  FaTable,
  FaLightbulb,
  FaExternalLinkAlt,
  FaBookOpen,
  FaGraduationCap,
} from "react-icons/fa";

interface FreeResourceItem {
  title: string;
  provider: string;
  tag: string;
  description: string;
  url: string;
}

interface LearningPathItem {
  id: string;
  title: string;
  badge: string;
  tagline: string;
  firstFocus: string;
  guideHref: string;
  chips: string[];
  quickSteps: string[];
  resources: FreeResourceItem[];
  visualType: "excel" | "sql" | "powerbi" | "python";
  Icon: React.ComponentType<{ className?: string }>;
}

interface RoadmapStepItem {
  number: string;
  title: string;
  shortDesc: string;
  outcome: string;
  duration: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface SkillItem {
  name: string;
  shortTip: string;
  roleTag: string;
  impactPct: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  tools: string[];
  metric: string;
  visualType: "sales" | "hr" | "ecom";
  Icon: React.ComponentType<{ className?: string }>;
}

const LEARNING_PATHS: LearningPathItem[] = [
  {
    id: "excel",
    title: "Excel",
    badge: "Start Here",
    tagline: "Formulas, PivotTables, charts & fast data cleaning.",
    firstFocus:
      "Master XLOOKUP, IF statements, PivotTables, and clean chart layouts first.",
    guideHref: "#free-resources",
    chips: ["Formulas", "PivotTables", "Cleaning"],
    quickSteps: [
      "Clean blanks, duplicates & date formats in raw sheets.",
      "Practice SUMIFS, COUNTIFS, XLOOKUP & conditional formatting.",
      "Build a 1-page KPI dashboard using PivotTables & Slicers.",
    ],
    resources: [
      {
        title: "Excel Help & Official Training",
        provider: "Microsoft Support",
        tag: "Free Guides & Videos",
        description:
          "Official beginner-to-advanced articles, formula guides, and short Excel video lessons.",
        url: "https://support.microsoft.com/en-us/excel/",
      },
      {
        title: "Microsoft Learn Training Catalog",
        provider: "Microsoft Learn",
        tag: "Self-Paced",
        description:
          "Browse free official Microsoft 365 and data analyst training modules.",
        url: "https://learn.microsoft.com/en-us/training/browse/",
      },
      {
        title: "SWAYAM / NPTEL Free Courses",
        provider: "IIT & Govt. of India",
        tag: "Free Enrollment",
        description:
          "University-level spreadsheet, statistics, and data analytics video lectures at zero enrollment cost.",
        url: "https://swayam.gov.in/national-coordinator/NPTEL",
      },
    ],
    visualType: "excel",
    Icon: FaFileExcel,
  },
  {
    id: "sql",
    title: "SQL",
    badge: "Must-Have",
    tagline: "Query databases, filter rows, join tables & pull answers.",
    firstFocus:
      "Focus on SELECT, WHERE, GROUP BY, JOINs, and basic Window Functions.",
    guideHref: "#free-resources",
    chips: ["Queries", "Joins", "Aggregates"],
    quickSteps: [
      "Filter and sort tables with SELECT, WHERE, ORDER BY & LIMIT.",
      "Summarize business totals using COUNT, SUM, AVG & GROUP BY.",
      "Combine multi-table data with INNER JOIN, LEFT JOIN & CTEs.",
    ],
    resources: [
      {
        title: "Interactive SQL Lessons",
        provider: "SQLBolt",
        tag: "Browser Practice",
        description:
          "Hands-on interactive SQL exercises you can write and test directly inside your browser.",
        url: "https://sqlbolt.com/",
      },
      {
        title: "Step-by-Step SQL Reference",
        provider: "W3Schools",
        tag: "Quick Syntax",
        description:
          "Simple chapter-wise SQL syntax guide covering queries, joins, and database fundamentals.",
        url: "https://www.w3schools.in/sql",
      },
      {
        title: "DBMS & SQL University Lectures",
        provider: "SWAYAM / NPTEL",
        tag: "Free Enrollment",
        description:
          "Structured database management and SQL courses taught by top Indian faculty.",
        url: "https://swayam.gov.in/national-coordinator/NPTEL",
      },
    ],
    visualType: "sql",
    Icon: FaDatabase,
  },
  {
    id: "powerbi",
    title: "Power BI",
    badge: "Visual Impact",
    tagline: "Turn messy tables into interactive executive dashboards.",
    firstFocus:
      "Learn Power Query transformations, data modeling, DAX measures, and clean KPI cards.",
    guideHref: "#free-resources",
    chips: ["Dashboards", "DAX", "BI Reports"],
    quickSteps: [
      "Connect Excel/CSV files and reshape columns inside Power Query.",
      "Link tables cleanly in Model View and write core DAX measures.",
      "Design interactive reports with KPI cards, slicers & drill-downs.",
    ],
    resources: [
      {
        title: "Official Power BI Learning Paths",
        provider: "Microsoft Learn",
        tag: "Official Free Path",
        description:
          "Complete free modules covering Power Query, data modeling, DAX, and PL-300 prep.",
        url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
      },
      {
        title: "Get Started Building with Power BI",
        provider: "Microsoft Learn",
        tag: "21-Min Starter",
        description:
          "Quick hands-on beginner module walking through Power BI building blocks and report creation.",
        url: "https://learn.microsoft.com/en-us/training/modules/get-started-with-power-bi/",
      },
      {
        title: "Big Data & Digital Skills Hub",
        provider: "FutureSkills Prime",
        tag: "Govt-Backed",
        description:
          "Government-backed NASSCOM platform offering industry-aligned analytics learning paths.",
        url: "https://www.futureskillsprime.in/",
      },
    ],
    visualType: "powerbi",
    Icon: FaChartBar,
  },
  {
    id: "python",
    title: "Python",
    badge: "Scale Up",
    tagline: "Automate analysis & handle large datasets with Pandas.",
    firstFocus:
      "Start with Python basics, Pandas DataFrames, data cleaning scripts, and charts.",
    guideHref: "#free-resources",
    chips: ["Pandas", "Automation", "Scripts"],
    quickSteps: [
      "Learn Python variables, lists, dictionaries, loops & functions.",
      "Load CSV/Excel files into Pandas DataFrames and clean missing rows.",
      "Group, merge, and visualize datasets with automated notebooks.",
    ],
    resources: [
      {
        title: "Learn Python (5-Hour Course)",
        provider: "Kaggle Learn",
        tag: "Free + Certificate",
        description:
          "Short, practical Python coding tutorials and browser exercises built for data analysis.",
        url: "https://www.kaggle.com/learn/python",
      },
      {
        title: "Learn Pandas (4-Hour Course)",
        provider: "Kaggle Learn",
        tag: "Free + Certificate",
        description:
          "Hands-on challenges for reading data, indexing, grouping, sorting, and fixing missing values.",
        url: "https://www.kaggle.com/learn/pandas",
      },
      {
        title: "The Official Python Tutorial",
        provider: "Python.org",
        tag: "Official Docs",
        description:
          "Authoritative Python 3 language guide covering data structures, modules, and file handling.",
        url: "https://docs.python.org/3/tutorial/index.html",
      },
    ],
    visualType: "python",
    Icon: FaPython,
  },
];

const ROADMAP_STEPS: RoadmapStepItem[] = [
  {
    number: "01",
    title: "Learn Excel",
    shortDesc:
      "Master spreadsheets, formulas, PivotTables & quick visual charts.",
    outcome: "Clean & summarize any raw sheet",
    duration: "Weeks 1–3",
    Icon: FaFileExcel,
  },
  {
    number: "02",
    title: "Learn SQL",
    shortDesc:
      "Pull, filter, group & join data directly from real databases.",
    outcome: "Answer business questions with queries",
    duration: "Weeks 4–6",
    Icon: FaDatabase,
  },
  {
    number: "03",
    title: "Learn Power BI",
    shortDesc:
      "Build interactive dashboards & clear reports managers actually use.",
    outcome: "Turn tables into live visual stories",
    duration: "Weeks 7–9",
    Icon: FaChartBar,
  },
  {
    number: "04",
    title: "Build Projects",
    shortDesc: "Analyze real datasets & publish portfolio-ready dashboards.",
    outcome: "Show real proof instead of theory",
    duration: "Weeks 10–12",
    Icon: FaHammer,
  },
  {
    number: "05",
    title: "Prepare for Jobs",
    shortDesc:
      "Craft a sharp resume, practice SQL/case interviews & apply smartly.",
    outcome: "Land analyst interviews with confidence",
    duration: "Week 13+",
    Icon: FaBriefcase,
  },
];

const SKILLS: SkillItem[] = [
  {
    name: "Data Cleaning",
    shortTip: "Fix blanks, duplicates & messy formats before analyzing.",
    roleTag: "80% of daily analyst work",
    impactPct: "96%",
    Icon: FaBroom,
  },
  {
    name: "Data Visualization",
    shortTip: "Choose clear charts that explain trends in 5 seconds.",
    roleTag: "Executive clarity",
    impactPct: "93%",
    Icon: FaChartPie,
  },
  {
    name: "SQL",
    shortTip: "Extract exact subsets from millions of rows reliably.",
    roleTag: "Top interview filter",
    impactPct: "95%",
    Icon: FaDatabase,
  },
  {
    name: "Excel",
    shortTip: "Quick modeling, lookups & PivotTable checks anywhere.",
    roleTag: "Universal office standard",
    impactPct: "92%",
    Icon: FaTable,
  },
  {
    name: "Power BI",
    shortTip: "Build clickable KPI dashboards teams use every week.",
    roleTag: "High-demand BI tool",
    impactPct: "90%",
    Icon: FaChartBar,
  },
  {
    name: "Statistics",
    shortTip: "Understand averages, variance, correlation & real signals.",
    roleTag: "Avoid wrong conclusions",
    impactPct: "86%",
    Icon: FaCalculator,
  },
  {
    name: "Problem Solving",
    shortTip: "Break vague questions into measurable data checks.",
    roleTag: "Core analyst mindset",
    impactPct: "94%",
    Icon: FaPuzzlePiece,
  },
  {
    name: "Business Analysis",
    shortTip: "Connect numbers to revenue, cost & smart next actions.",
    roleTag: "Career accelerator",
    impactPct: "91%",
    Icon: FaLightbulb,
  },
];

const PROJECTS: ProjectItem[] = [
  {
    id: "sales-dashboard",
    title: "Sales Dashboard",
    tagline:
      "Track revenue trends, top products & regional targets in one view.",
    tools: ["Excel", "Power BI"],
    metric: "+KPI & Profit View",
    visualType: "sales",
    Icon: FaChartLine,
  },
  {
    id: "employee-analytics",
    title: "Employee Analytics",
    tagline: "Spot attrition patterns, department health & hiring insights.",
    tools: ["SQL", "Power BI"],
    metric: "HR Retention Map",
    visualType: "hr",
    Icon: FaUsers,
  },
  {
    id: "ecommerce-analysis",
    title: "E-commerce Analysis",
    tagline:
      "Analyze customer orders, cart drop-offs & repeat buying behavior.",
    tools: ["SQL", "Python"],
    metric: "Funnel & Cohort",
    visualType: "ecom",
    Icon: FaShoppingCart,
  },
];

const GREEN_EMBERS = [
  { left: "14%", delay: "0s", duration: "2.8s", size: "5px" },
  { left: "32%", delay: "0.9s", duration: "3.2s", size: "4px" },
  { left: "53%", delay: "0.4s", duration: "2.5s", size: "6px" },
  { left: "72%", delay: "1.2s", duration: "3.0s", size: "4px" },
  { left: "87%", delay: "0.6s", duration: "2.7s", size: "5px" },
];

const FLOATING_PETALS = [
  { left: "12%", delay: "0s", duration: "6.4s", w: "14px", h: "9px", rot: "-22deg" },
  { left: "38%", delay: "1.6s", duration: "7.2s", w: "12px", h: "8px", rot: "18deg" },
  { left: "66%", delay: "0.8s", duration: "6.8s", w: "15px", h: "9px", rot: "-14deg" },
  { left: "86%", delay: "2.2s", duration: "7.5s", w: "11px", h: "7px", rot: "28deg" },
];

const leafGlassStyles = `
  @keyframes lgLiquidBorder {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes lgOrbDriftA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(28px, -22px, 0); }
  }

  @keyframes lgOrbDriftB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-26px, 24px, 0); }
  }

  @keyframes lgEmberRise {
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

  @keyframes lgPetalDrift {
    0% {
      transform: translate3d(0, 14px, 0) rotate(var(--rot, 0deg));
      opacity: 0;
    }
    20% {
      opacity: 0.8;
    }
    65% {
      opacity: 0.65;
    }
    100% {
      transform: translate3d(26px, -88px, 0) rotate(calc(var(--rot, 0deg) + 65deg));
      opacity: 0;
    }
  }

  @keyframes lgCrystalSweep {
    0% { transform: translate3d(-140%, 0, 0) skewX(-20deg); opacity: 0; }
    20% { opacity: 0.55; }
    55% { opacity: 0.55; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  @keyframes lgPulseBar {
    0%, 100% { transform: scaleY(0.32); opacity: 0.7; }
    50% { transform: scaleY(1); opacity: 1; }
  }

  @keyframes lgCodeFlow {
    0%, 100% { width: 32%; opacity: 0.65; }
    50% { width: 92%; opacity: 1; }
  }

  @keyframes lgCellGlow {
    0%, 100% { opacity: 0.35; }
    50% { opacity: 1; }
  }

  @keyframes lgSpinSlow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes lgLaserFlow {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }

  .lg-orb-a { animation: lgOrbDriftA 16s ease-in-out infinite; }
  .lg-orb-b { animation: lgOrbDriftB 20s ease-in-out infinite; }
  .lg-spin { animation: lgSpinSlow 18s linear infinite; }
  .lg-laser { animation: lgLaserFlow 3s linear infinite; }

  .lg-bar {
    transform-origin: bottom;
    animation: lgPulseBar var(--dur, 1.5s) ease-in-out var(--del, 0s) infinite;
  }

  .lg-code {
    animation: lgCodeFlow var(--dur, 2.2s) ease-in-out var(--del, 0s) infinite;
  }

  .lg-cell {
    animation: lgCellGlow var(--dur, 2s) ease-in-out var(--del, 0s) infinite;
  }

  .lg-leaf-text {
    background-size: 220% 220%;
    animation: lgLiquidBorder 5.2s ease-in-out infinite;
  }

  /* =========================================================
     TRUE TRANSPARENT LEAFY PETAL GREEN GLASS (ZERO TEXT BLUR)
  ========================================================== */
  .lg-glass-card {
    position: relative;
    overflow: hidden;
    border-radius: 1.75rem;
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.62) 0%,
      rgba(236, 253, 245, 0.42) 55%,
      rgba(167, 243, 208, 0.25) 100%
    );
    backdrop-filter: blur(14px) saturate(165%);
    -webkit-backdrop-filter: blur(14px) saturate(165%);
    box-shadow:
      0 14px 38px rgba(5, 150, 105, 0.09),
      0 4px 12px rgba(22, 163, 74, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.96),
      inset 0 -1px 0 rgba(16, 185, 129, 0.24);
    transition:
      transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.32s ease,
      background 0.32s ease;
  }

  .lg-glass-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.75px;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(74, 222, 128, 0.92) 25%,
      rgba(16, 185, 129, 0.98) 50%,
      rgba(132, 204, 22, 0.92) 75%,
      rgba(255, 255, 255, 0.95) 100%
    );
    background-size: 260% 260%;
    animation: lgLiquidBorder 5s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  .lg-glass-card:hover {
    transform: translateY(-6px);
    background: linear-gradient(
      155deg,
      rgba(255, 255, 255, 0.74) 0%,
      rgba(236, 253, 245, 0.54) 55%,
      rgba(167, 243, 208, 0.36) 100%
    );
    box-shadow:
      0 22px 52px rgba(5, 150, 105, 0.16),
      0 8px 22px rgba(132, 204, 22, 0.13),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .lg-sheen {
    position: relative;
    overflow: hidden;
  }
  .lg-sheen::after {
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
    animation: lgCrystalSweep 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  .lg-ember {
    position: absolute;
    bottom: 4px;
    border-radius: 9999px;
    background: radial-gradient(circle, #ECFCCB 0%, #4ADE80 50%, #059669 100%);
    box-shadow: 0 0 10px rgba(34, 197, 94, 0.85);
    animation: lgEmberRise var(--dur, 2.8s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  .lg-petal {
    position: absolute;
    bottom: 6px;
    border-radius: 0 80% 0 80%;
    background: linear-gradient(
      135deg,
      rgba(187, 247, 208, 0.92) 0%,
      rgba(34, 197, 94, 0.78) 55%,
      rgba(5, 150, 105, 0.65) 100%
    );
    box-shadow:
      0 0 10px rgba(16, 185, 129, 0.35),
      inset 0 1px 0 rgba(255, 255, 255, 0.7);
    animation: lgPetalDrift var(--dur, 6.5s) ease-in-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  .lg-reveal {
    opacity: 0;
    transform: translateY(28px);
    transition:
      opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .lg-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .lg-orb-a,
    .lg-orb-b,
    .lg-spin,
    .lg-laser,
    .lg-bar,
    .lg-code,
    .lg-cell,
    .lg-leaf-text,
    .lg-glass-card::before,
    .lg-sheen::after,
    .lg-ember,
    .lg-petal {
      animation: none !important;
    }
    .lg-reveal {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
`;

function ToolVisualPreview({ type }: { type: LearningPathItem["visualType"] }) {
  if (type === "excel") {
    const cells = [
      { dur: "1.8s", del: "0s", active: true },
      { dur: "2.3s", del: "0.2s", active: false },
      { dur: "1.9s", del: "0.4s", active: true },
      { dur: "2.1s", del: "0.1s", active: false },
      { dur: "1.7s", del: "0.35s", active: true },
      { dur: "2.4s", del: "0.5s", active: true },
      { dur: "2.0s", del: "0.15s", active: false },
      { dur: "1.6s", del: "0.45s", active: true },
    ];
    return (
      <div className="relative grid h-20 w-full grid-cols-4 gap-1.5 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-500/[0.08] via-lime-400/[0.06] to-white/55 p-3">
        {cells.map((cell, idx) => (
          <span
            key={idx}
            className={`lg-cell rounded-md ${
              cell.active
                ? "bg-gradient-to-br from-emerald-500 to-green-600"
                : "bg-emerald-200/80"
            }`}
            style={
              {
                "--dur": cell.dur,
                "--del": cell.del,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  if (type === "sql") {
    return (
      <div className="relative flex h-20 w-full flex-col justify-center gap-2 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-500/[0.08] via-teal-400/[0.06] to-white/55 px-3.5 py-2.5">
        <div
          className="lg-code h-2 rounded-full bg-gradient-to-r from-emerald-600 to-lime-400"
          style={{ "--dur": "2.1s", "--del": "0s" } as React.CSSProperties}
        />
        <div
          className="lg-code h-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-400"
          style={{ "--dur": "2.6s", "--del": "0.35s" } as React.CSSProperties}
        />
        <div
          className="lg-code h-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-300"
          style={{ "--dur": "1.9s", "--del": "0.65s" } as React.CSSProperties}
        />
      </div>
    );
  }

  if (type === "powerbi") {
    return (
      <div className="relative flex h-20 w-full items-end justify-center gap-2 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-500/[0.08] via-lime-400/[0.06] to-white/55 px-4 pb-2.5 pt-3">
        {[
          { h: "45%", dur: "1.4s", del: "0s" },
          { h: "82%", dur: "1.8s", del: "0.2s" },
          { h: "62%", dur: "1.3s", del: "0.35s" },
          { h: "96%", dur: "1.7s", del: "0.1s" },
          { h: "74%", dur: "1.5s", del: "0.45s" },
        ].map((bar, idx) => (
          <span
            key={idx}
            className="lg-bar w-3.5 rounded-t-md bg-gradient-to-t from-emerald-700 via-emerald-500 to-lime-300 shadow-[0_0_10px_rgba(16,185,129,0.4)]"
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

  return (
    <div className="relative flex h-20 w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-500/[0.08] via-lime-400/[0.06] to-white/55">
      <div className="lg-spin absolute h-14 w-14 rounded-full border-2 border-dashed border-emerald-400/80" />
      <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-md shadow-emerald-600/30">
        <FaPython className="h-4 w-4" />
      </span>
    </div>
  );
}

export default function DataAnalyticsLeafStage() {
  const [activeToolIdx, setActiveToolIdx] = useState<number>(0);
  const [activeRoadIdx, setActiveRoadIdx] = useState<number>(0);
  const [activeSkillIdx, setActiveSkillIdx] = useState<number>(0);

  const selectedTool = LEARNING_PATHS[activeToolIdx];
  const SelectedToolIcon = selectedTool.Icon;
  const selectedRoad = ROADMAP_STEPS[activeRoadIdx];
  const selectedSkill = SKILLS[activeSkillIdx];
  const SelectedSkillIcon = selectedSkill.Icon;

  const handleOpenToolGuide = (
    e: React.MouseEvent<HTMLAnchorElement>,
    idx: number
  ) => {
    setActiveToolIdx(idx);
    const target = document.getElementById("free-resources");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Lightweight IntersectionObserver for crisp scroll reveals
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-lg-reveal]");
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
      <style dangerouslySetInnerHTML={{ __html: leafGlassStyles }} />

      {/* =====================================================
          SCROLL-REFRACTING GREEN LIGHT ORBS BEHIND CLEAR GLASS
      ====================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="lg-orb-a absolute -left-24 top-20 h-[460px] w-[460px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(74,222,128,0.12) 45%, transparent 72%)",
          }}
        />
        <div
          className="lg-orb-b absolute -right-24 top-[36%] h-[500px] w-[500px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(132,204,22,0.20) 0%, rgba(16,185,129,0.14) 48%, transparent 72%)",
          }}
        />
        <div
          className="lg-orb-a absolute bottom-[-130px] left-[26%] h-[480px] w-[480px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(circle, rgba(5,150,105,0.20) 0%, rgba(52,211,153,0.11) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* =====================================================
          HERO — TRANSPARENT LEAFY PETAL GLASS LAUNCHPAD
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-10 sm:px-6 md:pb-20 md:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Crisp Dark Ink Typography + Quick Jump Actions */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/80 bg-white/75 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-emerald-800 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
              </span>
              Data Analytics
            </div>

            <h1 className="mt-5 text-5xl font-black leading-[1.04] tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
              Turn data into
              <br />
              <span className="lg-leaf-text bg-gradient-to-r from-emerald-700 via-green-600 to-lime-500 bg-clip-text text-transparent">
                useful decisions.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Master Excel, SQL, Power BI &amp; Python step by step — with
              curated free resources and real projects.
            </p>

            {/* Hero Actions */}
            <div className="mt-7 flex flex-wrap gap-3.5">
              <a
                href="#roadmap"
                className="lg-sheen group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-green-600 to-emerald-500 px-7 py-4 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(5,150,105,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_rgba(16,185,129,0.4)] sm:text-base"
              >
                <FaSeedling className="h-4 w-4 text-lime-200" />
                <span>View Roadmap</span>
                <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <a
                href="#free-resources"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white/75 px-6 py-4 text-sm font-extrabold text-slate-900 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:bg-white sm:text-base"
              >
                <FaGraduationCap className="h-4 w-4 text-emerald-600" />
                <span>Free Resources</span>
              </a>
            </div>

            {/* Compact Leaf-Glass Snapshot Counters */}
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {[
                { val: "4 Tools", label: "Core Stack" },
                { val: "5 Steps", label: "Clear Path" },
                { val: "100% Free", label: "Curated Links" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="lg-glass-card px-4 py-3 text-center sm:text-left"
                >
                  <p className="relative z-10 text-lg font-black text-emerald-700 sm:text-xl">
                    {stat.val}
                  </p>
                  <p className="relative z-10 text-xs font-bold text-slate-700">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Transparent Leafy-Petal Crystal Flow Card */}
          <div className="lg:col-span-5">
            <div className="lg-glass-card lg-sheen p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-80"
                style={{
                  background:
                    "radial-gradient(circle, rgba(34,197,94,0.34) 0%, rgba(132,204,22,0.16) 50%, transparent 72%)",
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {FLOATING_PETALS.map((petal, idx) => (
                  <span
                    key={`hero-petal-${idx}`}
                    className="lg-petal"
                    style={
                      {
                        left: petal.left,
                        width: petal.w,
                        height: petal.h,
                        "--del": petal.delay,
                        "--dur": petal.duration,
                        "--rot": petal.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
                {GREEN_EMBERS.map((spark, idx) => (
                  <span
                    key={`hero-ember-${idx}`}
                    className="lg-ember"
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
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-white/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-emerald-800">
                  <FaLeaf className="text-emerald-600" />
                  Analyst Workflow
                </span>
                <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[11px] font-black text-emerald-800">
                  0 → JOB
                </span>
              </div>

              <div className="relative z-10 mt-5 space-y-3">
                {[
                  {
                    num: "01",
                    title: "Clean Raw Data",
                    sub: "Excel formulas & tidy tables",
                  },
                  {
                    num: "02",
                    title: "Query Databases",
                    sub: "Pull exact answers with SQL",
                  },
                  {
                    num: "03",
                    title: "Visualize Insights",
                    sub: "Live Power BI & Python reports",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="flex items-center gap-3.5 rounded-2xl border border-white/85 bg-white/65 p-3.5 shadow-sm backdrop-blur-md"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-lime-500 font-mono text-sm font-black text-white shadow-sm">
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
                    <FaCheckCircle className="ml-auto h-4 w-4 shrink-0 text-emerald-600" />
                  </div>
                ))}
              </div>

              <div className="relative z-10 mt-5 h-2 w-full overflow-hidden rounded-full bg-emerald-100/90">
                <div className="lg-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-emerald-600 to-lime-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 1: LEARNING PATHS — 4 CLICKABLE TOOL CARDS
          (Each card links directly to its dedicated guide & resources below)
      ====================================================== */}
      <section
        id="learning-paths"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div
          data-lg-reveal
          className="lg-reveal mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-emerald-700">
              <FaLeaf className="text-emerald-600" /> Learn the Tools
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
              Build your analytics toolkit.
            </h2>
          </div>
          <p className="max-w-sm text-sm font-medium text-slate-700">
            Click any tool card to jump straight to its beginner guide &amp;
            free courses.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {LEARNING_PATHS.map((tool, idx) => {
            const Icon = tool.Icon;
            const isSelected = idx === activeToolIdx;
            return (
              <div
                key={tool.id}
                data-lg-reveal
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="lg-reveal"
              >
                <a
                  href={tool.guideHref}
                  onClick={(e) => handleOpenToolGuide(e, idx)}
                  className={`lg-glass-card lg-sheen group flex h-full w-full flex-col justify-between p-6 text-left ${
                    isSelected
                      ? "ring-2 ring-emerald-500/85 shadow-[0_20px_48px_rgba(5,150,105,0.18)]"
                      : ""
                  }`}
                >
                  {/* Glowing Green Bottom Ember Pool */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-48 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-300 group-hover:opacity-95"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(34,197,94,0.34) 0%, rgba(132,204,22,0.16) 50%, transparent 72%)",
                    }}
                  />

                  {/* Rising Petals & Embers on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    {FLOATING_PETALS.slice(0, 2).map((petal, pIdx) => (
                      <span
                        key={pIdx}
                        className="lg-petal opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={
                          {
                            left: petal.left,
                            width: petal.w,
                            height: petal.h,
                            "--del": petal.delay,
                            "--dur": petal.duration,
                            "--rot": petal.rot,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                    {GREEN_EMBERS.map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="lg-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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

                  <div className="relative z-10 w-full">
                    <ToolVisualPreview type={tool.visualType} />

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-emerald-200 bg-white/85 px-3 py-0.5 text-[11px] font-extrabold text-emerald-800">
                        {tool.badge}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-green-500 text-white shadow-sm">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>

                    <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-emerald-800">
                      {tool.title}
                    </h3>

                    <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
                      {tool.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tool.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-lg border border-emerald-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate-800"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 mt-6 flex w-full items-center justify-between border-t border-emerald-200/60 pt-4">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      Open {tool.title} Guide
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-green-500 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                      <FaArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          SECTION 1B: DEDICATED FREE GUIDES & LEARNING RESOURCES HUB
      ====================================================== */}
      <section
        id="free-resources"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 md:py-16"
      >
        <div
          data-lg-reveal
          className="lg-reveal lg-glass-card p-6 sm:p-9 md:p-11"
        >
          {/* Glowing Bottom Emerald Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/2 h-36 w-80 -translate-x-1/2 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(34,197,94,0.28) 0%, rgba(132,204,22,0.14) 50%, transparent 72%)",
            }}
          />

          {/* Top Bar: Title + Tool Switcher Pills */}
          <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.26em] text-emerald-700">
                <FaGraduationCap className="h-4 w-4 text-emerald-600" />
                Free Guide &amp; Learning Resources
              </p>
              <h2 className="mt-2 flex items-center gap-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-sm">
                  <SelectedToolIcon className="h-5 w-5" />
                </span>
                <span>{selectedTool.title} Starter Guide</span>
              </h2>
            </div>

            {/* Interactive Tool Switcher Tabs */}
            <div className="flex flex-wrap gap-2">
              {LEARNING_PATHS.map((tool, idx) => {
                const TabIcon = tool.Icon;
                const isActive = idx === activeToolIdx;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveToolIdx(idx)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                      isActive
                        ? "bg-gradient-to-r from-emerald-700 to-green-600 text-white shadow-md shadow-emerald-600/25"
                        : "border border-emerald-200/85 bg-white/80 text-slate-800 hover:border-emerald-400 hover:text-emerald-800"
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5" />
                    <span>{tool.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedicated Tool Content Grid: Left = Quick 3-Step Guide, Right = Free Links */}
          <div className="relative z-10 mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Bite-Sized 3-Step Guide */}
            <div className="flex flex-col justify-between rounded-3xl border border-emerald-200/80 bg-white/75 p-6 backdrop-blur-md lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                  <FaBookOpen className="h-3 w-3" /> What To Learn First
                </span>
                <p className="mt-3 text-sm font-bold leading-relaxed text-slate-950">
                  {selectedTool.firstFocus}
                </p>

                <div className="mt-5 space-y-3">
                  {selectedTool.quickSteps.map((stepText, sIdx) => (
                    <div
                      key={sIdx}
                      className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-white/85 p-3.5 shadow-sm"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 font-mono text-xs font-black text-white">
                        0{sIdx + 1}
                      </span>
                      <p className="text-xs font-semibold leading-relaxed text-slate-800 sm:text-sm">
                        {stepText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-emerald-100 pt-4">
                <span className="text-xs font-bold text-slate-600">
                  Want written guides on MindraInfo?
                </span>
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 hover:text-emerald-900"
                >
                  Browse Articles <FaArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Right: 3 Verified Free Learning Resource Cards */}
            <div className="grid grid-cols-1 gap-4 lg:col-span-7">
              {selectedTool.resources.map((res) => (
                <a
                  key={res.title}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between gap-4 rounded-3xl border border-emerald-200/80 bg-white/75 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500 hover:bg-white hover:shadow-[0_14px_34px_rgba(5,150,105,0.14)] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 ring-1 ring-emerald-200">
                        {res.provider}
                      </span>
                      <span className="rounded-full bg-lime-100/90 px-2.5 py-0.5 text-[11px] font-extrabold text-lime-900">
                        {res.tag}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-black text-slate-950 transition-colors group-hover:text-emerald-800">
                      {res.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                      {res.description}
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-gradient-to-r from-emerald-600 to-green-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1 sm:self-center">
                    <span>Start Free</span>
                    <FaExternalLinkAlt className="h-3 w-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 2: INTERACTIVE 5-STEP ANALYST ROADMAP
      ====================================================== */}
      <section
        id="roadmap"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div
          data-lg-reveal
          className="lg-reveal lg-glass-card p-6 sm:p-10 md:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(16,185,129,0.24) 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-emerald-700">
                <FaSeedling className="text-emerald-600" /> Career Roadmap
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
                5 steps to Data Analyst.
              </h2>
            </div>
            <p className="max-w-xs text-sm font-semibold text-slate-700">
              Follow one stage at a time — tap any step to inspect its goal.
            </p>
          </div>

          <div className="relative z-10 mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-8 right-8 top-9 hidden h-1 overflow-hidden rounded-full bg-emerald-200/80 lg:block"
            >
              <div className="lg-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-emerald-600 to-lime-400" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {ROADMAP_STEPS.map((step, idx) => {
                const Icon = step.Icon;
                const isActive = idx === activeRoadIdx;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveRoadIdx(idx)}
                    className={`group relative flex flex-col justify-between rounded-3xl border p-5 text-left transition-all duration-300 ${
                      isActive
                        ? "border-emerald-500 bg-white/95 text-slate-950 shadow-[0_18px_38px_rgba(5,150,105,0.18)] -translate-y-1.5"
                        : "border-white/85 bg-white/55 text-slate-900 backdrop-blur-md hover:-translate-y-1 hover:border-emerald-300 hover:bg-white/80"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                            isActive
                              ? "bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-md shadow-emerald-600/25"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={`font-mono text-xs font-black ${
                            isActive ? "text-emerald-700" : "text-slate-400"
                          }`}
                        >
                          {step.number}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-black text-slate-950">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-700">
                        {step.shortDesc}
                      </p>
                    </div>

                    <span
                      className={`mt-4 inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        isActive
                          ? "bg-emerald-700 text-white"
                          : "border border-emerald-200 bg-white/85 text-emerald-800"
                      }`}
                    >
                      {step.duration}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white/75 px-5 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Step {selectedRoad.number} Milestone:
                </span>
                <span className="text-sm font-bold text-slate-950">
                  {selectedRoad.outcome}
                </span>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                {selectedRoad.duration}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SECTION 3: CORE SKILLS — INTERACTIVE LEAFY MATRIX
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div data-lg-reveal className="lg-reveal lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-emerald-700">
              <FaBolt className="text-emerald-600" /> Core Skills
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              More than just tools.
            </h2>
            <p className="mt-2.5 text-sm font-medium text-slate-700">
              Tap any skill to see how real analysts use it every day.
            </p>

            <div className="lg-glass-card lg-sheen mt-6 p-6">
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-md shadow-emerald-600/25">
                  <SelectedSkillIcon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-emerald-300 bg-emerald-50/90 px-3 py-1 text-xs font-extrabold text-emerald-900">
                  {selectedSkill.roleTag}
                </span>
              </div>

              <h3 className="relative z-10 mt-4 text-2xl font-black text-slate-950">
                {selectedSkill.name}
              </h3>
              <p className="relative z-10 mt-1.5 text-sm font-medium text-slate-700">
                {selectedSkill.shortTip}
              </p>

              <div className="relative z-10 mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-700">
                  <span>Hiring Relevance</span>
                  <span className="text-emerald-700">
                    {selectedSkill.impactPct}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-green-500 to-lime-400 transition-all duration-500"
                    style={{ width: selectedSkill.impactPct }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-7">
            {SKILLS.map((skill, idx) => {
              const Icon = skill.Icon;
              const isSelected = idx === activeSkillIdx;
              return (
                <div
                  key={skill.name}
                  data-lg-reveal
                  style={{ transitionDelay: `${(idx % 4) * 65}ms` }}
                  className="lg-reveal"
                >
                  <button
                    type="button"
                    onClick={() => setActiveSkillIdx(idx)}
                    className={`lg-glass-card flex h-full w-full flex-col items-start justify-between p-4 text-left ${
                      isSelected
                        ? "ring-2 ring-emerald-500/85 shadow-[0_16px_36px_rgba(5,150,105,0.2)]"
                        : ""
                    }`}
                  >
                    <span
                      className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-sm"
                          : "border border-emerald-200/80 bg-white/85 text-emerald-700"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="relative z-10 mt-4">
                      <p className="text-sm font-black leading-snug text-slate-950">
                        {skill.name}
                      </p>
                      <p className="mt-1 text-[11px] font-extrabold text-emerald-700">
                        {skill.impactPct}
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
          SECTION 4: PRACTICE PROJECTS — LEAFY GLASS SHOWCASE
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div
          data-lg-reveal
          className="lg-reveal mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-emerald-700">
              <FaHammer className="text-emerald-600" /> Practice Projects
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
              Build projects, not just certificates.
            </h2>
          </div>
          <p className="max-w-sm text-sm font-medium text-slate-700">
            Three realistic portfolio ideas that instantly prove your skills.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROJECTS.map((project, idx) => {
            const Icon = project.Icon;
            return (
              <div
                key={project.id}
                data-lg-reveal
                style={{ transitionDelay: `${idx * 95}ms` }}
                className="lg-reveal"
              >
                <div className="lg-glass-card lg-sheen group flex h-full flex-col justify-between p-6 sm:p-7">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-52 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-300 group-hover:opacity-95"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(16,185,129,0.34) 0%, rgba(132,204,22,0.16) 50%, transparent 72%)",
                    }}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    {FLOATING_PETALS.slice(1, 3).map((petal, pIdx) => (
                      <span
                        key={pIdx}
                        className="lg-petal opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={
                          {
                            left: petal.left,
                            width: petal.w,
                            height: petal.h,
                            "--del": petal.delay,
                            "--dur": petal.duration,
                            "--rot": petal.rot,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                    {GREEN_EMBERS.map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="lg-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-lime-500 text-white shadow-md shadow-emerald-600/25">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-white/85 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
                        {project.metric}
                      </span>
                    </div>

                    <h3 className="mt-5 text-2xl font-black tracking-tight text-slate-950">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2 border-t border-emerald-200/60 pt-4">
                    {project.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-emerald-200/80 bg-white/85 px-3 py-1 text-xs font-extrabold text-emerald-900"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          SECTION 5: TRANSPARENT LEAFY GLASS CTA
      ====================================================== */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6">
        <div
          data-lg-reveal
          className="lg-reveal lg-glass-card lg-sheen px-6 py-12 text-center sm:px-12 md:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-65"
            style={{
              background:
                "radial-gradient(circle, rgba(34,197,94,0.28) 0%, rgba(132,204,22,0.14) 50%, transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {FLOATING_PETALS.map((petal, idx) => (
              <span
                key={`cta-petal-${idx}`}
                className="lg-petal"
                style={
                  {
                    left: petal.left,
                    width: petal.w,
                    height: petal.h,
                    "--del": petal.delay,
                    "--dur": petal.duration,
                    "--rot": petal.rot,
                  } as React.CSSProperties
                }
              />
            ))}
            {GREEN_EMBERS.map((spark, idx) => (
              <span
                key={`cta-ember-${idx}`}
                className="lg-ember"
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
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white/80 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.24em] text-emerald-800">
              <FaRocket /> Start Learning
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Ready to start learning?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm font-medium text-slate-700 sm:text-base">
              Begin with Excel, add SQL &amp; Power BI, build 3 projects, and
              become job-ready step by step.
            </p>

            <Link
              href="/"
              className="lg-sheen mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-green-600 to-lime-500 px-8 py-4 text-sm font-black text-white shadow-[0_14px_34px_rgba(5,150,105,0.3)] transition-all duration-300 hover:-translate-y-1 sm:text-base"
            >
              <span>Back to MindraInfo</span>
              <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}