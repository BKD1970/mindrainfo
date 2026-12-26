"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBars,
  FaTimes,
  FaCompass,
  FaBookOpen,
  FaRocket,
  FaBriefcase,
  FaBrain,
  FaChartBar,
  FaTools,
  FaShoppingBag,
  FaLightbulb,
  FaArrowRight,
  FaHome,
} from "react-icons/fa";

interface NavItem {
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface RouteAccent {
  brandText: string;
  logoBg: string;
  activePill: string;
  ctaGradient: string;
  ctaShadow: string;
  borderLine: string;
  hoverText: string;
  iconBg: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Articles", href: "/articles", Icon: FaBookOpen },
  { label: "Career", href: "/career", Icon: FaRocket },
  { label: "Jobs", href: "/jobs", Icon: FaBriefcase },
  { label: "AI", href: "/ai", Icon: FaBrain },
  { label: "Data", href: "/data-analytics", Icon: FaChartBar },
  { label: "Tools", href: "/tools", Icon: FaTools },
  { label: "Shop", href: "/shop", Icon: FaShoppingBag },
];

function getRouteAccent(pathname: string): RouteAccent {
  if (pathname.startsWith("/career")) {
    return {
      brandText: "text-red-700",
      logoBg: "from-red-600 via-orange-500 to-amber-500",
      activePill:
        "bg-red-50/95 text-red-700 ring-1 ring-red-200/90 shadow-sm",
      ctaGradient: "from-red-600 via-orange-500 to-amber-500",
      ctaShadow: "shadow-[0_8px_22px_rgba(239,68,68,0.28)]",
      borderLine:
        "linear-gradient(90deg, rgba(255,255,255,0.2), rgba(239,68,68,0.85), rgba(249,115,22,0.9), rgba(251,191,36,0.8), rgba(255,255,255,0.2))",
      hoverText: "hover:text-red-700 hover:bg-red-50/70",
      iconBg: "bg-red-50 text-red-600",
    };
  }

  if (pathname.startsWith("/data-analytics")) {
    return {
      brandText: "text-emerald-700",
      logoBg: "from-emerald-700 via-green-600 to-lime-500",
      activePill:
        "bg-emerald-50/95 text-emerald-800 ring-1 ring-emerald-200/90 shadow-sm",
      ctaGradient: "from-emerald-700 via-green-600 to-lime-500",
      ctaShadow: "shadow-[0_8px_22px_rgba(5,150,105,0.26)]",
      borderLine:
        "linear-gradient(90deg, rgba(255,255,255,0.2), rgba(16,185,129,0.85), rgba(34,197,94,0.9), rgba(132,204,22,0.85), rgba(255,255,255,0.2))",
      hoverText: "hover:text-emerald-800 hover:bg-emerald-50/70",
      iconBg: "bg-emerald-50 text-emerald-700",
    };
  }

  if (pathname.startsWith("/ai")) {
    return {
      brandText: "text-violet-700",
      logoBg: "from-violet-700 via-purple-600 to-indigo-600",
      activePill:
        "bg-violet-50/95 text-violet-800 ring-1 ring-violet-200/90 shadow-sm",
      ctaGradient: "from-violet-700 via-purple-600 to-indigo-600",
      ctaShadow: "shadow-[0_8px_22px_rgba(124,58,237,0.28)]",
      borderLine:
        "linear-gradient(90deg, rgba(255,255,255,0.2), rgba(139,92,246,0.85), rgba(124,58,237,0.9), rgba(56,189,248,0.8), rgba(255,255,255,0.2))",
      hoverText: "hover:text-violet-800 hover:bg-violet-50/70",
      iconBg: "bg-violet-50 text-violet-700",
    };
  }

  if (pathname.startsWith("/shop")) {
    return {
      brandText: "text-amber-700",
      logoBg: "from-amber-500 via-orange-500 to-red-600",
      activePill:
        "bg-amber-50/95 text-amber-900 ring-1 ring-amber-300/90 shadow-sm",
      ctaGradient: "from-amber-500 via-orange-500 to-red-600",
      ctaShadow: "shadow-[0_8px_22px_rgba(234,88,12,0.28)]",
      borderLine:
        "linear-gradient(90deg, rgba(186,230,253,0.7), rgba(250,204,21,0.95), rgba(249,115,22,0.95), rgba(239,68,68,0.85), rgba(186,230,253,0.7))",
      hoverText: "hover:text-red-700 hover:bg-amber-50/80",
      iconBg: "bg-amber-50 text-amber-700",
    };
  }

  // Default: Royal MindraInfo Light Theme (Homepage, Articles, Jobs, Tools, etc.)
  return {
    brandText: "text-indigo-700",
    logoBg: "from-indigo-600 via-blue-600 to-amber-500",
    activePill:
      "bg-indigo-50/95 text-indigo-800 ring-1 ring-indigo-200/90 shadow-sm",
    ctaGradient: "from-[#0B1226] via-[#1E293B] to-[#4F46E5]",
    ctaShadow: "shadow-[0_8px_22px_rgba(79,70,229,0.22)]",
    borderLine:
      "linear-gradient(90deg, rgba(255,255,255,0.2), rgba(79,70,229,0.8), rgba(245,158,11,0.85), rgba(6,182,212,0.8), rgba(255,255,255,0.2))",
    hoverText: "hover:text-indigo-700 hover:bg-indigo-50/70",
    iconBg: "bg-indigo-50 text-indigo-700",
  };
}

const headerStyles = `
  @keyframes shPrismGlide {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes shSheenSweep {
    0% { transform: translate3d(-145%, 0, 0) skewX(-20deg); opacity: 0; }
    25% { opacity: 0.48; }
    55% { opacity: 0.48; }
    100% { transform: translate3d(260%, 0, 0) skewX(-20deg); opacity: 0; }
  }

  @keyframes shDrawerIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: none; }
  }

  .sh-glass-bar {
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.78) 0%,
      rgba(255, 255, 255, 0.62) 100%
    );
    backdrop-filter: blur(18px) saturate(180%);
    -webkit-backdrop-filter: blur(18px) saturate(180%);
    box-shadow:
      0 8px 30px rgba(15, 23, 42, 0.05),
      inset 0 1px 0 rgba(255, 255, 255, 0.96);
    transition: background 0.28s ease, box-shadow 0.28s ease;
  }

  .sh-glass-bar[data-scrolled="true"] {
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.88) 0%,
      rgba(255, 255, 255, 0.76) 100%
    );
    box-shadow:
      0 12px 34px rgba(15, 23, 42, 0.09),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  .sh-prism-hairline {
    background-size: 240% 240%;
    animation: shPrismGlide 6s ease-in-out infinite;
  }

  .sh-cta-sheen {
    position: relative;
    overflow: hidden;
  }
  .sh-cta-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 40%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
    animation: shSheenSweep 5.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
  }

  .sh-mobile-panel {
    background: linear-gradient(
      160deg,
      rgba(255, 255, 255, 0.94) 0%,
      rgba(248, 250, 253, 0.88) 100%
    );
    backdrop-filter: blur(22px) saturate(180%);
    -webkit-backdrop-filter: blur(22px) saturate(180%);
    animation: shDrawerIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @media (prefers-reduced-motion: reduce) {
    .sh-prism-hairline,
    .sh-cta-sheen::after,
    .sh-mobile-panel {
      animation: none !important;
    }
  }
`;

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const accent = getRouteAccent(pathname);

  // Subtle elevation increase after scrolling down
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className="sh-glass-bar sticky top-0 z-50 w-full text-slate-950 antialiased"
    >
      <style dangerouslySetInnerHTML={{ __html: headerStyles }} />

      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* BRAND LOGO */}
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
         <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl shadow-md transition-transform duration-300 group-hover:rotate-12">
          <img
          src="/favicon.ico"
          alt="MindraInfo"
          className="h-full w-full object-cover"
          />
          </span>
          <span className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
          <span className={accent.brandText}>Mindra</span>
          <span>Info</span>
          </span>
        </Link>
        {/* DESKTOP CRYSTAL PILL NAVIGATION */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/65 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition-all duration-200 ${
                  active
                    ? accent.activePill
                    : `text-slate-700 ${accent.hoverText}`
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT DESKTOP ACTION + MOBILE MENU TRIGGER */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/business-consulting"
            className={`sh-cta-sheen hidden items-center gap-2 rounded-xl bg-gradient-to-r ${accent.ctaGradient} px-4 py-2.5 text-xs font-extrabold text-white ${accent.ctaShadow} transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex`}
          >
            <FaLightbulb className="h-3.5 w-3.5 text-amber-200" />
            <span>Pitch Idea</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mindra-mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white/85 text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-white lg:hidden"
          >
            {mobileOpen ? (
              <FaTimes className="h-4 w-4" />
            ) : (
              <FaBars className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* ADAPTIVE LIQUID-CRYSTAL BOTTOM HAIRLINE */}
      <div
        aria-hidden="true"
        className="sh-prism-hairline h-[2px] w-full opacity-85"
        style={{ backgroundImage: accent.borderLine }}
      />

      {/* MOBILE FROSTED GLASS DRAWER */}
      {mobileOpen && (
        <>
          {/* Click-outside backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[70px] z-40 bg-slate-950/20 backdrop-blur-[2px] lg:hidden"
          />

          <nav
            id="mindra-mobile-nav"
            aria-label="Mobile navigation"
            className="sh-mobile-panel absolute left-0 right-0 top-full z-50 border-b border-slate-200/80 px-4 pb-6 pt-4 shadow-[0_24px_60px_rgba(15,23,42,0.16)] lg:hidden"
          >
            <div className="mx-auto max-w-2xl">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-sm font-extrabold transition ${
                    isLinkActive("/")
                      ? `${accent.activePill} border-transparent`
                      : "border-slate-200/80 bg-white/80 text-slate-800 hover:bg-white"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent.iconBg}`}
                  >
                    <FaHome className="h-4 w-4" />
                  </span>
                  <span>Home</span>
                </Link>

                {NAV_ITEMS.map((item) => {
                  const Icon = item.Icon;
                  const active = isLinkActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl border p-3.5 text-sm font-extrabold transition ${
                        active
                          ? `${accent.activePill} border-transparent`
                          : "border-slate-200/80 bg-white/80 text-slate-800 hover:bg-white"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent.iconBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Business Consulting CTA */}
              <Link
                href="/business-consulting"
                onClick={() => setMobileOpen(false)}
                className={`sh-cta-sheen mt-4 flex w-full items-center justify-between rounded-2xl bg-gradient-to-r ${accent.ctaGradient} px-5 py-3.5 text-sm font-black text-white ${accent.ctaShadow}`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <FaLightbulb className="h-4 w-4 text-amber-200" />
                  <span>Start Building Your Business</span>
                </span>
                <FaArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}