"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaComments,
  FaCheckCircle,
  FaCopy,
  FaCheck,
  FaArrowRight,
  FaMagic,
  FaBolt,
  FaLayerGroup,
  FaShieldAlt,
  FaSyncAlt,
  FaLightbulb,
  FaTimesCircle,
} from "react-icons/fa";

interface FormulaPart {
  id: string;
  step: string;
  label: string;
  tip: string;
  sampleText: string;
}

interface PromptComparison {
  id: string;
  topic: string;
  weak: string;
  strong: string;
  whyBetter: string;
}

interface ReadyTemplate {
  id: string;
  tag: string;
  title: string;
  prompt: string;
}

const FORMULA_PARTS: FormulaPart[] = [
  {
    id: "role",
    step: "01",
    label: "Role",
    tip: "Tell the AI who it should act as so it uses the right expertise.",
    sampleText: "Act as a senior data analytics mentor.",
  },
  {
    id: "context",
    step: "02",
    label: "Context",
    tip: "Share your current level, audience, or background in 1–2 lines.",
    sampleText: "I am a beginner with basic Excel knowledge preparing for entry-level roles.",
  },
  {
    id: "task",
    step: "03",
    label: "Task",
    tip: "Use one clear action verb: create, compare, debug, summarize, or quiz.",
    sampleText: "Create a focused 4-week SQL learning schedule with daily practice topics.",
  },
  {
    id: "format",
    step: "04",
    label: "Format",
    tip: "Specify tables, bullet points, steps, or code blocks for clean output.",
    sampleText: "Present it as a weekly table with columns: Week, Core Topics, and Mini Project.",
  },
  {
    id: "constraints",
    step: "05",
    label: "Constraints",
    tip: "Add limits on length, tone, or rules to stop generic fluff.",
    sampleText: "Keep it under 250 words, use plain English, and skip paid courses.",
  },
];

const COMPARISONS: PromptComparison[] = [
  {
    id: "study",
    topic: "Learning Fast",
    weak: "Explain machine learning.",
    strong:
      "Explain supervised vs. unsupervised machine learning to a complete beginner using a grocery-store analogy in 5 bullet points, then ask me 2 quick quiz questions.",
    whyBetter: "Sets audience level, requests a concrete analogy, limits length, and adds active recall.",
  },
  {
    id: "career",
    topic: "Resume Polish",
    weak: "Fix my resume summary.",
    strong:
      "Act as a tech recruiter. Rewrite this 3-line resume summary for a Junior Data Analyst role. Highlight Excel, SQL, and Power BI, remove buzzwords, and keep it under 55 words.",
    whyBetter: "Defines recruiter perspective, target job title, key tools, and exact word cap.",
  },
  {
    id: "business",
    topic: "Business Idea",
    weak: "Give me marketing ideas for my shop.",
    strong:
      "I run a local neighborhood grocery & snack store. Give me 5 zero-budget WhatsApp and Instagram ideas to bring repeat weekend orders. Output as a checklist with 1 sample message.",
    whyBetter: "Adds real business context, budget limit, target channels, and exact deliverable.",
  },
];

const READY_TEMPLATES: ReadyTemplate[] = [
  {
    id: "tpl-study",
    tag: "Study",
    title: "Fast Concept Breakdown",
    prompt:
      "Act as a patient teacher. Explain [TOPIC] in simple everyday language. Give 1 real-life example, 3 common mistakes beginners make, and 3 practice questions at the end.",
  },
  {
    id: "tpl-interview",
    tag: "Career",
    title: "Mock Interview Coach",
    prompt:
      "Act as a hiring manager interviewing me for a [JOB ROLE] position. Ask me 1 realistic interview question at a time. After I reply, score my answer out of 10 and show a sharper version.",
  },
  {
    id: "tpl-verify",
    tag: "Accuracy",
    title: "Self-Check & Fact Verify",
    prompt:
      "Before finalizing your answer on [TOPIC], list any assumptions you made, flag parts that might be outdated or uncertain, and provide a concise verified summary.",
  },
  {
    id: "tpl-reverse",
    tag: "Pro Trick",
    title: "Reverse Prompt Builder",
    prompt:
      "My goal is to [DESCRIBE GOAL]. Do not answer yet—first ask me the 4 most important clarifying questions you need, then write the ideal prompt and run it for me.",
  },
];

const PRO_TECHNIQUES = [
  {
    title: "Few-Shot Examples",
    desc: "Paste 1–2 examples of the exact style or structure you want before asking for new output.",
    Icon: FaLayerGroup,
  },
  {
    title: "Chain of Verification",
    desc: "Ask the AI to check its own claims and flag uncertain facts to cut down hallucinations.",
    Icon: FaShieldAlt,
  },
  {
    title: "Reverse Prompting",
    desc: "Tell the AI your end goal and let it ask clarifying questions to craft a stronger prompt.",
    Icon: FaSyncAlt,
  },
  {
    title: "Iterate in Small Steps",
    desc: "Treat prompting like a conversation—refine tone, length, or detail in quick follow-ups.",
    Icon: FaLightbulb,
  },
];

const promptStyles = `
  @keyframes peLiquidBorder {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes peOrbA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(26px, -20px, 0); }
  }
  @keyframes peOrbB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-24px, 22px, 0); }
  }
  @keyframes peSheen {
    0% { transform: translate3d(-140%, 0, 0) skewX(-20deg); opacity: 0; }
    25% { opacity: 0.55; }
    55% { opacity: 0.55; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  .pe-orb-a { animation: peOrbA 16s ease-in-out infinite; }
  .pe-orb-b { animation: peOrbB 20s ease-in-out infinite; }
  .pe-gradient-text {
    background-size: 220% 220%;
    animation: peLiquidBorder 5.2s ease-in-out infinite;
  }

  .pe-glass-card {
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

  .pe-glass-card::before {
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
    animation: peLiquidBorder 5s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  .pe-glass-card:hover {
    transform: translateY(-5px);
    box-shadow:
      0 22px 50px rgba(109, 40, 217, 0.15),
      0 8px 22px rgba(79, 70, 229, 0.11),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .pe-sheen {
    position: relative;
    overflow: hidden;
  }
  .pe-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 38%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.58), transparent);
    animation: peSheen 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  .pe-reveal {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .pe-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .pe-orb-a, .pe-orb-b, .pe-gradient-text, .pe-glass-card::before, .pe-sheen::after {
      animation: none !important;
    }
    .pe-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  }
`;

export default function PromptEngPurpleStage() {
  const [activeFormulaIdx, setActiveFormulaIdx] = useState<number>(0);
  const [activeCompIdx, setActiveCompIdx] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedFormula = FORMULA_PARTS[activeFormulaIdx];
  const selectedComp = COMPARISONS[activeCompIdx];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-pe-reveal]");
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
  }, []);

  const fullSamplePrompt = FORMULA_PARTS.map((p) => p.sampleText).join(" ");

  return (
    <div className="relative antialiased">
      <style dangerouslySetInnerHTML={{ __html: promptStyles }} />

      {/* Scroll-Refracting Purple Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="pe-orb-a absolute -left-24 top-16 h-[440px] w-[440px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.22) 0%, rgba(167,139,250,0.12) 46%, transparent 72%)",
          }}
        />
        <div
          className="pe-orb-b absolute -right-24 top-[42%] h-[480px] w-[480px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(79,70,229,0.20) 0%, rgba(192,132,252,0.14) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* HERO */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-10 sm:px-6 md:pb-16 md:pt-14">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/80 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-800 shadow-sm backdrop-blur-md">
            <FaComments className="text-violet-600" /> Prompt Engineering
          </span>

          <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight text-slate-950 sm:text-6xl">
            Ask clearer.{" "}
            <span className="pe-gradient-text bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Get 10x better AI results.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
            Prompt engineering isn&apos;t magic code—it&apos;s giving AI clear
            context, structure, and constraints so it hits the mark on the first
            try.
          </p>
        </div>
      </section>

      {/* SECTION 1: INTERACTIVE 5-PART PROMPT FORMULA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div data-pe-reveal className="pe-reveal pe-glass-card p-6 sm:p-9">
          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-violet-700">
                <FaMagic /> Core Formula
              </p>
              <h2 className="mt-1.5 text-2xl font-black text-slate-950 sm:text-4xl">
                The 5-Part Prompt Blueprint.
              </h2>
            </div>
            <p className="text-xs font-bold text-slate-600 sm:text-sm">
              Tap each building block to highlight how it works inside a live
              prompt.
            </p>
          </div>

          {/* 5 Clickable Formula Steps */}
          <div className="relative z-10 mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {FORMULA_PARTS.map((part, idx) => {
              const isActive = idx === activeFormulaIdx;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setActiveFormulaIdx(idx)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-violet-600 bg-gradient-to-br from-violet-700 to-indigo-600 text-white shadow-md"
                      : "border-violet-200/80 bg-white/80 text-slate-900 hover:border-violet-400 hover:bg-white"
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-black ${
                      isActive ? "text-violet-200" : "text-violet-600"
                    }`}
                  >
                    {part.step}
                  </span>
                  <p className="mt-1 text-base font-black">{part.label}</p>
                </button>
              );
            })}
          </div>

          {/* Live Highlighted Prompt Preview */}
          <div className="relative z-10 mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-3xl border border-violet-200/80 bg-white/85 p-5 lg:col-span-5">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-800">
                Block {selectedFormula.step} • {selectedFormula.label}
              </span>
              <p className="mt-3 text-sm font-bold leading-relaxed text-slate-900">
                {selectedFormula.tip}
              </p>
              <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50/80 p-3 text-xs font-bold text-violet-950">
                &ldquo;{selectedFormula.sampleText}&rdquo;
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-violet-200/80 bg-white/85 p-5 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
                    Complete Live Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("formula-full", fullSamplePrompt)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-violet-800"
                  >
                    {copiedId === "formula-full" ? (
                      <>
                        <FaCheck className="h-3 w-3" /> Copied!
                      </>
                    ) : (
                      <>
                        <FaCopy className="h-3 w-3" /> Copy Full Prompt
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-4 text-sm font-medium leading-7 text-slate-800 sm:text-base">
                  {FORMULA_PARTS.map((part, idx) => (
                    <span
                      key={part.id}
                      onClick={() => setActiveFormulaIdx(idx)}
                      className={`mr-1.5 inline cursor-pointer rounded-md px-1.5 py-0.5 transition-colors ${
                        idx === activeFormulaIdx
                          ? "bg-violet-600 font-bold text-white"
                          : "hover:bg-violet-100"
                      }`}
                    >
                      {part.sampleText}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: WEAK VS STRONG PROMPT COMPARISON */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        <div
          data-pe-reveal
          className="pe-reveal mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-violet-700">
              <FaBolt /> Before &amp; After
            </p>
            <h2 className="mt-1.5 text-2xl font-black text-slate-950 sm:text-4xl">
              Weak vs. Strong Prompts.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMPARISONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCompIdx(idx)}
                className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  idx === activeCompIdx
                    ? "bg-gradient-to-r from-violet-700 to-indigo-600 text-white shadow-md"
                    : "border border-violet-200 bg-white/80 text-slate-800 hover:border-violet-400"
                }`}
              >
                {item.topic}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Weak Prompt Card */}
          <div className="rounded-[1.75rem] border border-rose-200/90 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-700 ring-1 ring-rose-200">
              <FaTimesCircle /> Vague Prompt
            </span>
            <p className="mt-4 text-base font-bold text-slate-900">
              &ldquo;{selectedComp.weak}&rdquo;
            </p>
            <p className="mt-3 text-xs font-medium text-slate-600">
              Result: Long, generic textbook reply that rarely matches what you
              actually need.
            </p>
          </div>

          {/* Strong Prompt Crystal Card */}
          <div className="pe-glass-card pe-sheen p-6">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200">
                <FaCheckCircle /> Structured Prompt
              </span>
              <button
                type="button"
                onClick={() => handleCopy(selectedComp.id, selectedComp.strong)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white/90 px-3 py-1 text-xs font-extrabold text-violet-800 hover:bg-violet-50"
              >
                {copiedId === selectedComp.id ? (
                  <>
                    <FaCheck className="h-3 w-3 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <FaCopy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <p className="relative z-10 mt-4 text-base font-bold leading-relaxed text-slate-950">
              &ldquo;{selectedComp.strong}&rdquo;
            </p>
            <p className="relative z-10 mt-3 text-xs font-bold text-violet-800">
              Why it works: {selectedComp.whyBetter}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: COPY-READY PROMPT TEMPLATES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        <div data-pe-reveal className="pe-reveal mb-8">
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-violet-700">
            <FaCopy /> Ready To Use
          </p>
          <h2 className="mt-1.5 text-2xl font-black text-slate-950 sm:text-4xl">
            Copy-Paste Prompt Templates.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {READY_TEMPLATES.map((tpl, idx) => (
            <div
              key={tpl.id}
              data-pe-reveal
              style={{ transitionDelay: `${(idx % 2) * 80}ms` }}
              className="pe-reveal"
            >
              <div className="pe-glass-card flex h-full flex-col justify-between p-6">
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-violet-200 bg-white/85 px-3 py-0.5 text-[11px] font-extrabold text-violet-800">
                      {tpl.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(tpl.id, tpl.prompt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5"
                    >
                      {copiedId === tpl.id ? (
                        <>
                          <FaCheck className="h-3 w-3" /> Copied!
                        </>
                      ) : (
                        <>
                          <FaCopy className="h-3 w-3" /> Copy Prompt
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="mt-3.5 text-xl font-black text-slate-950">
                    {tpl.title}
                  </h3>
                  <p className="mt-2.5 rounded-2xl border border-violet-200/75 bg-white/80 p-4 text-sm font-medium leading-relaxed text-slate-800">
                    {tpl.prompt}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: 4 PRO TECHNIQUES + CROSS-LINK */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRO_TECHNIQUES.map((tech, idx) => {
            const Icon = tech.Icon;
            return (
              <div
                key={tech.title}
                data-pe-reveal
                style={{ transitionDelay: `${idx * 70}ms` }}
                className="pe-reveal"
              >
                <div className="pe-glass-card h-full p-5">
                  <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="relative z-10 mt-4 text-base font-black text-slate-950">
                    {tech.title}
                  </h3>
                  <p className="relative z-10 mt-1.5 text-xs font-medium leading-relaxed text-slate-700">
                    {tech.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Next Step Cross-Link */}
        <div className="pe-glass-card pe-sheen mt-10 p-6 sm:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700">
                Put It Into Action
              </p>
              <h3 className="mt-1 text-2xl font-black text-slate-950">
                Ready to test these prompts on real AI tools?
              </h3>
            </div>
            <Link
              href="/ai/tools"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5"
            >
              <span>Browse Free AI Tools</span>
              <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}