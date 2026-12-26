"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FaRocket,
  FaBriefcase,
  FaTools,
  FaShoppingBag,
  FaLightbulb,
  FaBolt,
  FaFire,
  FaCompass,
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaBookOpen,
  FaChartLine,
  FaCube,
  FaStar,
} from "react-icons/fa";

export interface HomeArticle {
  id: string | number;
  slug: string;
  title: string;
  category?: string | null;
  description?: string | null;
  excerpt?: string | null;
}

interface MindraInteractiveStageProps {
  latestArticles: HomeArticle[];
  partnerMarquee: React.ReactNode;
}

interface CompassStation {
  id: string;
  name: string;
  badge: string;
  shortLine: string;
  href: string;
  cta: string;
  angle: number;
  leftPct: string;
  topPct: string;
  gradient: string;
  glow: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const COMPASS_STATIONS: CompassStation[] = [
  {
    id: "career",
    name: "Career",
    badge: "01 • PATHS",
    shortLine: "Roadmaps, skills & growth strategies.",
    href: "/career",
    cta: "Launch Career",
    angle: -70,
    leftPct: "10.5%",
    topPct: "71.3%",
    gradient: "from-indigo-600 via-blue-600 to-cyan-500",
    glow: "rgba(79,70,229,0.35)",
    Icon: FaRocket,
  },
  {
    id: "jobs",
    name: "Jobs",
    badge: "02 • HIRING",
    shortLine: "Fresh openings & recruitment insights.",
    href: "/jobs",
    cta: "Explore Jobs",
    angle: -35,
    leftPct: "25.9%",
    topPct: "31.2%",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    glow: "rgba(245,158,11,0.38)",
    Icon: FaBriefcase,
  },
  {
    id: "tools",
    name: "Tools",
    badge: "03 • AI & WEB",
    shortLine: "Fast online utilities built for daily speed.",
    href: "/tools",
    cta: "Open Tools",
    angle: 0,
    leftPct: "50%",
    topPct: "16%",
    gradient: "from-cyan-500 via-sky-500 to-indigo-600",
    glow: "rgba(6,182,212,0.38)",
    Icon: FaTools,
  },
  {
    id: "shop",
    name: "Shop",
    badge: "04 • STORE",
    shortLine: "Digital & physical solutions that work.",
    href: "/shop",
    cta: "Visit Shop",
    angle: 35,
    leftPct: "74.1%",
    topPct: "31.2%",
    gradient: "from-violet-600 via-purple-600 to-fuchsia-500",
    glow: "rgba(139,92,246,0.38)",
    Icon: FaShoppingBag,
  },
  {
    id: "consulting",
    name: "Build Idea",
    badge: "05 • VENTURE",
    shortLine: "Turn your raw idea into a real business.",
    href: "/business-consulting",
    cta: "Pitch Idea",
    angle: 70,
    leftPct: "89.5%",
    topPct: "71.3%",
    gradient: "from-orange-500 via-amber-500 to-yellow-500",
    glow: "rgba(234,88,12,0.40)",
    Icon: FaLightbulb,
  },
];

// Precomputed & rounded to 2 decimal places so SSR HTML and Client hydration match 100%
const COMPASS_TICKS = Array.from({ length: 29 }, (_, idx) => {
  const deg = -70 + idx * 5;
  const rad = (deg * Math.PI) / 180;
  const isMajor = deg % 35 === 0;
  const rInner = isMajor ? 148 : 156;
  const rOuter = 166;

  return {
    deg,
    isMajor,
    x1: (200 + rInner * Math.sin(rad)).toFixed(2),
    y1: (200 - rInner * Math.cos(rad)).toFixed(2),
    x2: (200 + rOuter * Math.sin(rad)).toFixed(2),
    y2: (200 - rOuter * Math.cos(rad)).toFixed(2),
  };
});

const EMBER_SPARKS = [
  { left: "14%", delay: "0s", duration: "2.6s", size: "5px" },
  { left: "31%", delay: "0.7s", duration: "3.1s", size: "4px" },
  { left: "52%", delay: "0.3s", duration: "2.4s", size: "6px" },
  { left: "73%", delay: "1.1s", duration: "2.9s", size: "4px" },
  { left: "86%", delay: "0.5s", duration: "2.7s", size: "5px" },
];

const interactiveStyles = `
  @keyframes mfOrbitSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes mfOrbitSpinReverse {
    from { transform: rotate(360deg); }
    to { transform: rotate(0deg); }
  }

  @keyframes mfFloatY {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(0, -10px, 0); }
  }

  @keyframes mfShimmerText {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes mfFireBorderSpin {
    0% { transform: translate(-50%, -50%) rotate(0deg); }
    100% { transform: translate(-50%, -50%) rotate(360deg); }
  }

  @keyframes mfEmberRise {
    0% {
      transform: translate3d(0, 12px, 0) scale(0.5);
      opacity: 0;
    }
    25% {
      opacity: 0.95;
    }
    100% {
      transform: translate3d(0, -72px, 0) scale(1.15);
      opacity: 0;
    }
  }

  @keyframes mfPulseBar {
    0%, 100% { transform: scaleY(0.35); opacity: 0.6; }
    50% { transform: scaleY(1); opacity: 1; }
  }

  @keyframes mfWavePing {
    0% { transform: scale(0.85); opacity: 0.65; }
    100% { transform: scale(1.75); opacity: 0; }
  }

  @keyframes mfBeamSweep {
    0% { transform: translate3d(-130%, 0, 0) skewX(-20deg); opacity: 0; }
    25% { opacity: 0.5; }
    55% { opacity: 0.5; }
    100% { transform: translate3d(240%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  .mf-spin-slow { animation: mfOrbitSpin 26s linear infinite; will-change: transform; }
  .mf-spin-reverse { animation: mfOrbitSpinReverse 34s linear infinite; will-change: transform; }
  .mf-float { animation: mfFloatY 5.5s ease-in-out infinite; will-change: transform; }
  .mf-float-delay { animation: mfFloatY 6.5s ease-in-out 1.4s infinite; will-change: transform; }

  .mf-shimmer-text {
    background-size: 220% 220%;
    animation: mfShimmerText 6s ease-in-out infinite;
  }

  .mf-sheen {
    position: relative;
    overflow: hidden;
  }
  .mf-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 42%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
    animation: mfBeamSweep 5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
  }

  /* Glass Fire Card animated molten perimeter */
  .mf-fire-shell {
    position: relative;
    overflow: hidden;
    padding: 2px;
    border-radius: 1.85rem;
    background: rgba(255, 255, 255, 0.65);
    box-shadow: 0 14px 40px rgba(15, 23, 42, 0.06);
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
  }

  .mf-fire-shell::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 170%;
    aspect-ratio: 1 / 1;
    background: conic-gradient(
      from 0deg,
      rgba(251, 191, 36, 0.15) 0deg,
      rgba(249, 115, 22, 0.95) 55deg,
      rgba(239, 68, 68, 0.9) 95deg,
      rgba(99, 102, 241, 0.85) 145deg,
      rgba(6, 182, 212, 0.3) 210deg,
      rgba(251, 191, 36, 0.15) 360deg
    );
    animation: mfFireBorderSpin 5.5s linear infinite;
    will-change: transform;
  }

  .mf-fire-shell:hover {
    transform: translate3d(0, -8px, 0);
    box-shadow:
      0 22px 55px rgba(249, 115, 22, 0.18),
      0 10px 26px rgba(79, 70, 229, 0.12);
  }

  .mf-fire-ember {
    position: absolute;
    bottom: 6px;
    border-radius: 9999px;
    background: radial-gradient(circle, #FEF08A 0%, #F97316 55%, #EF4444 100%);
    box-shadow: 0 0 10px rgba(249, 115, 22, 0.85);
    animation: mfEmberRise var(--dur, 2.8s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
    will-change: transform, opacity;
  }

  .mf-pulse-bar {
    transform-origin: bottom;
    animation: mfPulseBar var(--dur, 1.8s) ease-in-out var(--del, 0s) infinite;
  }

  .mf-wave-ping {
    animation: mfWavePing 2.8s cubic-bezier(0, 0, 0.2, 1) infinite;
  }

  /* Hide scrollbar on compass wheel track */
  .mf-no-scrollbar::-webkit-scrollbar { display: none; }
  .mf-no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  /* Scroll-up reveal state */
  .mf-scroll-card {
    opacity: 0;
    transform: translate3d(0, 42px, 0) scale(0.96);
    transition:
      opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .mf-scroll-card[data-visible="true"] {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }

  @media (prefers-reduced-motion: reduce) {
    .mf-spin-slow,
    .mf-spin-reverse,
    .mf-float,
    .mf-float-delay,
    .mf-shimmer-text,
    .mf-sheen::after,
    .mf-fire-shell::before,
    .mf-fire-ember,
    .mf-pulse-bar,
    .mf-wave-ping {
      animation: none !important;
    }
    .mf-scroll-card {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
`;

export default function MindraInteractiveStage({
  latestArticles,
  partnerMarquee,
}: MindraInteractiveStageProps) {
  const [activeIndex, setActiveIndex] = useState<number>(2); // Center: Tools
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [dragTilt, setDragTilt] = useState<number>(0);

  const activeIndexRef = useRef<number>(2);
  const compassDomeRef = useRef<HTMLDivElement | null>(null);
  const dialScrollRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScroll = useRef<boolean>(false);

  // Mouse-wheel smoothing refs
  const wheelAccumRef = useRef<number>(0);
  const lastWheelStepRef = useRef<number>(0);

  // Smartphone left/right swipe tracking ref
  const touchStateRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    axis: "x" | "y" | null;
  } | null>(null);

  const activeStation = COMPASS_STATIONS[activeIndex];
  const ActiveIcon = activeStation.Icon;
  const displayNeedleAngle = Math.max(
    -78,
    Math.min(78, activeStation.angle + dragTilt)
  );

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Select a compass station (supports wrap-around for arrows or clamped for wheel/swipe)
  const selectStation = useCallback((index: number, wrap = false) => {
    const total = COMPASS_STATIONS.length;
    const nextIdx = wrap
      ? ((index % total) + total) % total
      : Math.max(0, Math.min(total - 1, index));

    setAutoCycle(false);
    setActiveIndex(nextIdx);
    activeIndexRef.current = nextIdx;

    const scroller = dialScrollRef.current;
    if (scroller) {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll > 0) {
        isProgrammaticScroll.current = true;
        const targetLeft = (nextIdx / (total - 1)) * maxScroll;
        scroller.scrollTo({ left: targetLeft, behavior: "smooth" });
        window.setTimeout(() => {
          isProgrammaticScroll.current = false;
        }, 420);
      }
    }
  }, []);

  // Desktop mouse wheel / trackpad scroll rotation directly over the half-circle compass
  useEffect(() => {
    const domeEl = compassDomeRef.current;
    if (!domeEl) return;

    const handleWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const primaryDelta = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(primaryDelta) < 2) return;

      const direction = primaryDelta > 0 ? 1 : -1;
      const current = activeIndexRef.current;
      const canStep =
        (direction > 0 && current < COMPASS_STATIONS.length - 1) ||
        (direction < 0 && current > 0);

      // At the first or last station during vertical wheel scroll, let the page scroll naturally
      if (!canStep && !isHorizontal) {
        wheelAccumRef.current = 0;
        return;
      }

      e.preventDefault();

      const now = Date.now();
      if (now - lastWheelStepRef.current < 260) {
        return;
      }

      wheelAccumRef.current += primaryDelta;
      if (Math.abs(wheelAccumRef.current) >= 28) {
        const step = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        lastWheelStepRef.current = now;
        selectStation(current + step, false);
      }
    };

    domeEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => domeEl.removeEventListener("wheel", handleWheel);
  }, [selectStation]);

  // Lightweight IntersectionObserver for scroll-up Glass Fire Cards
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal-card]");
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Gentle auto-orbit on the compass until user interacts
  useEffect(() => {
    if (!autoCycle) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % COMPASS_STATIONS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [autoCycle]);

  // Sync compass when user scrolls the bottom horizontal pill dial
  const handleDialScroll = () => {
    if (isProgrammaticScroll.current) return;
    const scroller = dialScrollRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 0) return;

    const ratio = scroller.scrollLeft / maxScroll;
    const nextIdx = Math.round(ratio * (COMPASS_STATIONS.length - 1));
    if (
      nextIdx !== activeIndex &&
      nextIdx >= 0 &&
      nextIdx < COMPASS_STATIONS.length
    ) {
      setAutoCycle(false);
      setActiveIndex(nextIdx);
    }
  };

  // Smartphone left/right swipe directly on the half-circle compass with live needle tilt
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStateRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      axis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchStateRef.current;
    if (!state) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;
    state.lastX = touch.clientX;

    if (state.axis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      state.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }

    // Only tilt needle on horizontal left/right gesture; vertical swipes scroll page normally
    if (state.axis === "x") {
      setAutoCycle(false);
      const liveTilt = Math.max(-28, Math.min(28, dx * 0.24));
      setDragTilt(liveTilt);
    }
  };

  const handleTouchEnd = () => {
    const state = touchStateRef.current;
    if (state && state.axis === "x") {
      const totalDx = state.lastX - state.startX;
      if (Math.abs(totalDx) > 30) {
        // Dragging right rotates needle clockwise (+1); dragging left rotates counter-clockwise (-1)
        selectStation(activeIndex + (totalDx > 0 ? 1 : -1), false);
      }
    }
    setDragTilt(0);
    touchStateRef.current = null;
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: interactiveStyles }} />

      {/* =====================================================
          HERO — MINIMAL TEXT + LIVING KINETIC AI CORE (0 VIDEO)
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 md:pb-16 md:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Punchy Royal Typography + Action Pills */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold tracking-wider text-indigo-900 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-indigo-600 to-amber-500" />
              </span>
              AI • CAREERS • TOOLS • SHOP
            </div>

            <h1 className="mt-5 text-5xl font-black leading-[1.02] tracking-tight text-[#0B1226] sm:text-6xl xl:text-7xl">
              Learn.{" "}
              <span className="mf-shimmer-text bg-gradient-to-r from-indigo-600 via-orange-500 to-cyan-500 bg-clip-text text-transparent">
                Build.
              </span>{" "}
              Grow.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-base font-medium text-slate-600 sm:text-lg lg:mx-0">
              Your futuristic hub for AI tools, jobs, career roadmaps &amp;
              business launches.
            </p>

            {/* Compact High-Impact Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/articles"
                className="mf-sheen group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#0B1226] via-[#1E293B] to-[#312E81] px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_rgba(30,41,59,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(79,70,229,0.3)] sm:text-base"
              >
                <FaBolt className="text-amber-400" />
                <span>Explore</span>
                <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/career"
                className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-5 py-3.5 text-sm font-bold text-[#0B1226] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md sm:text-base"
              >
                <FaRocket className="text-indigo-600" />
                <span>Career</span>
              </Link>

              <Link
                href="/business-consulting"
                className="group inline-flex items-center gap-2 rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-3.5 text-sm font-bold text-amber-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-md sm:text-base"
              >
                <FaFire className="text-orange-500" />
                <span>Pitch Idea</span>
              </Link>
            </div>
          </div>

          {/* Right: Pure CSS/SVG Kinetic AI Hologram Core (GIF-like smooth loop, 0KB media) */}
          <div className="relative flex items-center justify-center lg:col-span-6">
            <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]">
              {/* Soft Ambient Aura */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full opacity-80"
                style={{
                  background:
                    "radial-gradient(circle, rgba(79,70,229,0.16) 0%, rgba(249,115,22,0.12) 45%, transparent 72%)",
                }}
              />

              {/* Outer Dashed Orbit Ring with Floating Satellite Icons */}
              <div className="mf-spin-slow absolute inset-0 rounded-full border border-dashed border-indigo-300/70">
                <Link
                  href="/career"
                  aria-label="Career"
                  className="absolute -top-5 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-2xl border border-white bg-white text-indigo-600 shadow-lg shadow-indigo-500/20 transition hover:scale-110"
                >
                  <FaRocket className="h-4 w-4" />
                </Link>
                <Link
                  href="/jobs"
                  aria-label="Jobs"
                  className="absolute -bottom-5 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-2xl border border-white bg-white text-orange-500 shadow-lg shadow-orange-500/20 transition hover:scale-110"
                >
                  <FaBriefcase className="h-4 w-4" />
                </Link>
                <Link
                  href="/tools"
                  aria-label="Tools"
                  className="absolute -left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-2xl border border-white bg-white text-cyan-600 shadow-lg shadow-cyan-500/20 transition hover:scale-110"
                >
                  <FaTools className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  aria-label="Shop"
                  className="absolute -right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-2xl border border-white bg-white text-violet-600 shadow-lg shadow-violet-500/20 transition hover:scale-110"
                >
                  <FaShoppingBag className="h-4 w-4" />
                </Link>
              </div>

              {/* Inner Counter-Rotating Gold Ring */}
              <div className="mf-spin-reverse absolute inset-10 rounded-full border-2 border-amber-400/35 border-t-amber-500 border-r-indigo-500" />

              {/* Pulsing Radar Waves */}
              <div
                aria-hidden="true"
                className="mf-wave-ping absolute h-32 w-32 rounded-full border border-indigo-400/40"
              />

              {/* Central Glass Medallion */}
              <div className="mf-float relative z-10 flex h-36 w-36 flex-col items-center justify-center rounded-[2rem] border border-white/90 bg-white/85 shadow-[0_22px_50px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:h-40 sm:w-40">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-amber-500 text-white shadow-lg shadow-indigo-500/30">
                  <FaCompass className="h-6 w-6" />
                </div>
                <span className="mt-2.5 text-xs font-black uppercase tracking-[0.22em] text-[#0B1226]">
                  MindraInfo
                </span>
                {/* Live Equalizer / Pulse Bars */}
                <div className="mt-2 flex h-3.5 items-end gap-1">
                  {[
                    { dur: "1.1s", del: "0s" },
                    { dur: "1.4s", del: "0.2s" },
                    { dur: "0.95s", del: "0.4s" },
                    { dur: "1.3s", del: "0.15s" },
                    { dur: "1.05s", del: "0.35s" },
                  ].map((bar, idx) => (
                    <span
                      key={idx}
                      className="mf-pulse-bar h-full w-1 rounded-full bg-gradient-to-t from-indigo-600 to-amber-500"
                      style={
                        {
                          "--dur": bar.dur,
                          "--del": bar.del,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Partner Marquee Dock */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200/80 bg-[#0B1226] px-4 py-3.5 text-white shadow-[0_14px_38px_rgba(11,18,38,0.12)] sm:px-6">
          {partnerMarquee}
        </div>
      </section>

      {/* =====================================================
          HALF-CIRCLE SCROLLABLE ROYAL COMPASS NAVIGATOR
          (Supports Mouse Wheel + Mobile Left/Right Swipe + Tap)
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-indigo-600">
              <FaCompass className="animate-spin [animation-duration:10s]" />
              Interactive Compass
            </p>
            <h2 className="mt-1.5 text-3xl font-black tracking-tight text-[#0B1226] sm:text-4xl">
              Spin to Explore.
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 font-mono text-xs font-bold text-slate-600 shadow-sm sm:inline-flex">
              {activeStation.angle > 0
                ? `+${activeStation.angle}°`
                : `${activeStation.angle}°`}
            </span>
            <button
              type="button"
              onClick={() => selectStation(activeIndex - 1, true)}
              aria-label="Previous compass station"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1226] shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white"
            >
              <FaChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => selectStation(activeIndex + 1, true)}
              aria-label="Next compass station"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1226] shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white"
            >
              <FaChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Compass Stage Card */}
        <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200/85 bg-white/85 px-4 pb-8 pt-6 shadow-[0_24px_70px_rgba(15,23,42,0.07)] backdrop-blur-xl sm:px-8 sm:pt-10">
          {/* Gesture Guidance Pill */}
          <div className="mb-5 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/75 px-3.5 py-1 text-[11px] font-bold tracking-wide text-indigo-700">
              <span className="hidden sm:inline">
                Scroll mouse wheel on compass or click icons
              </span>
              <span className="sm:hidden">
                Swipe left or right on compass
              </span>
            </span>
          </div>

          {/* Ambient dynamic glow synced to active compass station */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700"
            style={{
              background: `radial-gradient(circle, ${activeStation.glow} 0%, transparent 70%)`,
            }}
          />

          {/* HALF-CIRCLE COMPASS GEOMETRY (2:1 exact aspect box, Wheel + Left/Right Touch Active) */}
          <div
            ref={compassDomeRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="relative mx-auto aspect-[2/1] w-full max-w-[580px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
          >
            {/* SVG Semicircle Arc & Precision Degree Ticks */}
            <svg
              viewBox="0 0 400 200"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="compassArcGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#4F46E5" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>

              {/* Outer Halo Arc */}
              <path
                d="M 16 200 A 184 184 0 0 1 384 200"
                fill="none"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />

              {/* Main Calibrated Compass Arc (R = 168) */}
              <path
                d="M 32 200 A 168 168 0 0 1 368 200"
                fill="none"
                stroke="url(#compassArcGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Inner Decorative Arc */}
              <path
                d="M 88 200 A 112 112 0 0 1 312 200"
                fill="none"
                stroke="rgba(99,102,241,0.16)"
                strokeWidth="1.5"
              />

              {/* Precomputed Hydration-Safe Degree Tick Marks */}
              {COMPASS_TICKS.map((tick) => (
                <line
                  key={tick.deg}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  stroke={tick.isMajor ? "#F59E0B" : "rgba(100,116,139,0.35)"}
                  strokeWidth={tick.isMajor ? "2.4" : "1.2"}
                  strokeLinecap="round"
                />
              ))}
            </svg>

            {/* Rotating Royal Compass Needle (Tracks Touch Drag Live) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 left-1/2 z-10 h-[72%] w-1.5 origin-bottom ${
                dragTilt === 0
                  ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : "transition-none"
              }`}
              style={{
                transform: `translateX(-50%) rotate(${displayNeedleAngle}deg)`,
              }}
            >
              <div className="h-full w-full rounded-full bg-gradient-to-t from-[#0B1226] via-indigo-600 to-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.75)]" />
              <div className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-amber-500 shadow-md" />
            </div>

            {/* Center Compass Pivot Hub */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-16px] left-1/2 z-20 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-[#0B1226] text-amber-400 shadow-xl"
            >
              <ActiveIcon className="h-4 w-4" />
            </div>

            {/* 5 Interactive Orbital Stations along the Half-Circle */}
            {COMPASS_STATIONS.map((station, idx) => {
              const Icon = station.Icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => selectStation(idx, false)}
                  style={{ left: station.leftPct, top: station.topPct }}
                  aria-label={`Select ${station.name}`}
                  className={`group absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-300 ${
                    isActive ? "scale-110" : "hover:scale-105"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all duration-300 sm:h-14 sm:w-14 ${
                      isActive
                        ? `border-white bg-gradient-to-br ${station.gradient} text-white shadow-[0_12px_28px_rgba(79,70,229,0.35)]`
                        : "border-slate-200 bg-white/95 text-slate-600 shadow-md hover:border-indigo-300 hover:text-indigo-700"
                    }`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <span
                    className={`mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition-all sm:text-xs ${
                      isActive
                        ? "bg-[#0B1226] text-white shadow-sm"
                        : "bg-white/85 text-slate-600"
                    }`}
                  >
                    {station.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Station Live HUD Card */}
          <div className="relative z-20 mx-auto mt-10 max-w-2xl rounded-3xl border border-slate-200/90 bg-gradient-to-r from-[#F8FAFD] via-white to-amber-50/50 p-5 shadow-md sm:p-6">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${activeStation.gradient} text-white shadow-lg`}
                >
                  <ActiveIcon className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-indigo-600">
                    {activeStation.badge}
                  </span>
                  <h3 className="text-xl font-black text-[#0B1226] sm:text-2xl">
                    {activeStation.name}
                  </h3>
                  <p className="text-sm font-medium text-slate-600">
                    {activeStation.shortLine}
                  </p>
                </div>
              </div>

              <Link
                href={activeStation.href}
                className={`mf-sheen inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r ${activeStation.gradient} px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5`}
              >
                <span>{activeStation.cta}</span>
                <FaArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Horizontal Scrollable Dial Scrubber (Swipe / Trackpad Scrollable) */}
          <div className="mx-auto mt-6 max-w-xl">
            <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
              ← Scroll Left / Right or Tap Dial →
            </p>
            <div
              ref={dialScrollRef}
              onScroll={handleDialScroll}
              className="mf-no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2"
            >
              {COMPASS_STATIONS.map((station, idx) => {
                const Icon = station.Icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => selectStation(idx, false)}
                    className={`flex min-w-[130px] shrink-0 snap-center items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
                      isActive
                        ? "bg-[#0B1226] text-white shadow-md"
                        : "bg-white text-slate-600 hover:text-indigo-700"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{station.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SCROLL-UP GLASS FIRE CARDS — ARTICLES + LIVE MOTION
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-orange-600">
              <FaFire className="animate-bounce" />
              Glass Fire Hub
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#0B1226] sm:text-4xl md:text-5xl">
              Trending Reads.
            </h2>
          </div>

          <Link
            href="/articles"
            className="group inline-flex items-center gap-2 self-start rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-bold text-[#0B1226] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:bg-gradient-to-r hover:from-orange-500 hover:to-amber-500 hover:text-white sm:self-auto"
          >
            <FaBookOpen className="h-3.5 w-3.5" />
            <span>All Articles</span>
            <FaArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Scroll-Up Glass Fire Cards Grid (Live Supabase Articles) */}
        {latestArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {latestArticles.map((article, idx) => (
              <div
                key={article.id}
                data-reveal-card
                style={{ transitionDelay: `${idx * 110}ms` }}
                className="mf-scroll-card"
              >
                <Link
                  href={`/articles/${article.slug}`}
                  className="mf-fire-shell group block h-full"
                >
                  <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[1.72rem] bg-white/88 p-6 backdrop-blur-xl sm:p-7">
                    {/* Subtle Molten Glow at bottom of glass */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-52 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(251,191,36,0.12) 45%, transparent 72%)",
                      }}
                    />

                    {/* Rising Fire Embers */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      {EMBER_SPARKS.map((spark, sIdx) => (
                        <span
                          key={sIdx}
                          className="mf-fire-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-1 text-xs font-extrabold text-orange-700 ring-1 ring-orange-200/80">
                          <FaFire className="h-3 w-3 text-orange-500" />
                          {article.category || "MindraInfo"}
                        </span>
                        <span className="font-mono text-xs font-black text-slate-300 group-hover:text-orange-500">
                          0{idx + 1}
                        </span>
                      </div>

                      <h3 className="mt-5 text-xl font-black leading-snug text-[#0B1226] transition-colors duration-300 group-hover:text-indigo-700">
                        {article.title}
                      </h3>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                        {article.description || article.excerpt || ""}
                      </p>
                    </div>

                    <div className="relative z-10 mt-7 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 group-hover:text-orange-600">
                        Read Now
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 group-hover:text-white">
                        <FaArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-8 text-center">
            <p className="text-sm font-bold text-slate-600">
              New articles dropping soon.
            </p>
            <Link
              href="/articles"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-indigo-600"
            >
              Browse Knowledge Hub <FaArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </section>

      {/* =====================================================
          ANIMATED LIVING SHOWCASE TILES (REPLACES HEAVY VIDEOS)
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* Tile 1: Business Launchpad Glass Fire Card */}
          <div data-reveal-card className="mf-scroll-card">
            <div className="mf-fire-shell h-full">
              <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[1.72rem] bg-gradient-to-br from-white via-[#FFFDF7] to-orange-50/70 p-7 backdrop-blur-xl sm:p-9">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30">
                    <FaLightbulb className="h-6 w-6" />
                  </div>
                  {/* Animated Growth Chart Micro-Loop */}
                  <div className="flex h-12 items-end gap-1.5 rounded-2xl border border-amber-200/80 bg-white/90 px-3.5 py-2 shadow-sm">
                    {[
                      { h: "40%", dur: "1.5s", del: "0s" },
                      { h: "65%", dur: "1.8s", del: "0.2s" },
                      { h: "55%", dur: "1.4s", del: "0.4s" },
                      { h: "90%", dur: "1.7s", del: "0.1s" },
                      { h: "100%", dur: "1.3s", del: "0.3s" },
                    ].map((b, i) => (
                      <span
                        key={i}
                        className="mf-pulse-bar w-1.5 rounded-full bg-gradient-to-t from-orange-500 to-amber-300"
                        style={
                          {
                            height: b.h,
                            "--dur": b.dur,
                            "--del": b.del,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-7">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.24em] text-orange-600">
                    <FaChartLine /> Startup Blueprint
                  </span>
                  <h3 className="mt-2 text-2xl font-black text-[#0B1226] sm:text-3xl">
                    Start Building Your Business.
                  </h3>
                  <p className="mt-2 max-w-md text-sm font-medium text-slate-600">
                    Got an idea? Plan, structure &amp; scale step by step with
                    MindraInfo.
                  </p>
                </div>

                <div className="mt-7">
                  <Link
                    href="/business-consulting"
                    className="mf-sheen inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5"
                  >
                    <span>Submit Your Idea</span>
                    <FaArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Tile 2: MindraInfo Products & Digital Forge */}
          <div
            data-reveal-card
            style={{ transitionDelay: "120ms" }}
            className="mf-scroll-card"
          >
            <div className="mf-fire-shell h-full">
              <div className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[1.72rem] bg-gradient-to-br from-white via-[#F8FAFF] to-indigo-50/75 p-7 backdrop-blur-xl sm:p-9">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
                    <FaCube className="h-6 w-6" />
                  </div>
                  {/* Floating Animated Product Pills Micro-Loop */}
                  <div className="flex items-center gap-2">
                    <span className="mf-float inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm">
                      <FaTools className="h-3 w-3" /> Web Apps
                    </span>
                    <span className="mf-float-delay inline-flex items-center gap-1 rounded-xl border border-cyan-200 bg-white px-3 py-1.5 text-xs font-bold text-cyan-700 shadow-sm">
                      <FaStar className="h-3 w-3 text-amber-500" /> Smart Gear
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.24em] text-indigo-600">
                    <FaBolt /> MindraInfo Products
                  </span>
                  <h3 className="mt-2 text-2xl font-black text-[#0B1226] sm:text-3xl">
                    Useful Products. Real Solutions.
                  </h3>
                  <p className="mt-2 max-w-md text-sm font-medium text-slate-600">
                    Smart software, online tools &amp; crafted physical products
                    built for everyday impact.
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="mf-sheen inline-flex items-center gap-2.5 rounded-2xl bg-[#0B1226] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-700"
                  >
                    <FaShoppingBag className="h-3.5 w-3.5 text-amber-400" />
                    <span>Explore Shop</span>
                  </Link>
                  <Link
                    href="/tools"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-extrabold text-[#0B1226] transition hover:-translate-y-0.5 hover:border-indigo-300"
                  >
                    <FaTools className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Free Tools</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          COMPACT ROYAL CROWN CTA
      ====================================================== */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16">
        <div
          data-reveal-card
          className="mf-scroll-card relative overflow-hidden rounded-[2.4rem] border border-amber-300/30 bg-gradient-to-br from-[#0B1226] via-[#172144] to-[#0E1630] px-6 py-12 text-center text-white shadow-[0_26px_80px_rgba(11,18,38,0.25)] sm:px-12 md:py-16"
        >
          <div
            aria-hidden="true"
            className="mf-spin-slow pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-dashed border-amber-400/20"
          />
          <div
            aria-hidden="true"
            className="mf-spin-reverse pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full border border-indigo-400/20"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.26em] text-amber-300">
              <FaFire /> Start Today
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              Your next leap starts here.
            </h2>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/articles"
                className="mf-sheen inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 px-8 py-4 text-sm font-black text-[#0B1226] shadow-xl transition hover:-translate-y-1 sm:text-base"
              >
                <span>Explore MindraInfo</span>
                <FaArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}