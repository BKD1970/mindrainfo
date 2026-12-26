"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FaLaptopCode,
  FaBoxOpen,
  FaSearch,
  FaFire,
  FaCrown,
  FaTag,
  FaArrowRight,
  FaBolt,
  FaCheckCircle,
  FaShieldAlt,
  FaShoppingBag,
  FaStar,
  FaGem,
  FaSnowflake,
  FaTshirt,
  FaGift,
  FaCube,
  FaSlidersH,
  FaTimes,
  FaLayerGroup,
} from "react-icons/fa";

export type ShopProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  product_type: string | null;
  category: string | null;
  price: number | null;
  compare_price: number | null;
  currency: string | null;
  image_url: string | null;
  stock: number | null;
  sku: string | null;
  external_url: string | null;
  published: boolean;
  featured: boolean;
  status: string | null;
};

interface ShopGoldIceStageProps {
  digitalProducts: ShopProduct[];
  physicalProducts: ShopProduct[];
}

type TypeFilter = "all" | "digital" | "physical";
type SortOption = "featured" | "price-asc" | "price-desc";

// Deterministic Indian number formatter (100% SSR/Client hydration safe)
function formatIndianPrice(value: number | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "0";
  const rounded = Math.round(num * 100) / 100;
  const [intPart, decPart] = String(Math.abs(rounded)).split(".");
  const lastThree = intPart.slice(-3);
  const otherDigits = intPart.slice(0, -3);
  const formattedInt =
    otherDigits !== ""
      ? otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree
      : lastThree;
  const prefix = rounded < 0 ? "-" : "";
  return decPart ? `${prefix}${formattedInt}.${decPart}` : `${prefix}${formattedInt}`;
}

function getDiscountPercent(
  price: number | null,
  comparePrice: number | null
): number | null {
  const p = Number(price ?? 0);
  const c = Number(comparePrice ?? 0);
  if (c > p && c > 0) {
    return Math.round(((c - p) / c) * 100);
  }
  return null;
}

const GOLD_RED_EMBERS = [
  { left: "12%", delay: "0s", duration: "2.6s", size: "5px" },
  { left: "31%", delay: "0.7s", duration: "3.1s", size: "4px" },
  { left: "52%", delay: "0.3s", duration: "2.4s", size: "6px" },
  { left: "73%", delay: "1.0s", duration: "2.9s", size: "4px" },
  { left: "88%", delay: "0.5s", duration: "2.7s", size: "5px" },
];

const ICE_GLINTS = [
  { left: "16%", delay: "0s", duration: "6.0s", size: "10px" },
  { left: "44%", delay: "1.5s", duration: "6.8s", size: "8px" },
  { left: "70%", delay: "0.8s", duration: "6.4s", size: "11px" },
  { left: "87%", delay: "2.1s", duration: "7.2s", size: "9px" },
];

const COMING_SOON_PHYSICAL = [
  {
    title: "Apparel",
    tag: "Drop 01",
    shortDesc: "Clean minimalist tech & creator wear.",
    Icon: FaTshirt,
  },
  {
    title: "Stickers & Merch",
    tag: "Drop 02",
    shortDesc: "Laptop skins, vinyl packs & desk swag.",
    Icon: FaTag,
  },
  {
    title: "Lifestyle Gear",
    tag: "Drop 03",
    shortDesc: "Daily carry & smart utility essentials.",
    Icon: FaGift,
  },
  {
    title: "Special Editions",
    tag: "Drop 04",
    shortDesc: "Limited MindraInfo physical innovations.",
    Icon: FaCube,
  },
];

const STORE_PERKS = [
  {
    title: "Instant Digital Delivery",
    sub: "Access tools & templates right away",
    Icon: FaBolt,
  },
  {
    title: "Curated Quality",
    sub: "Tested digital & physical essentials",
    Icon: FaCrown,
  },
  {
    title: "Transparent Pricing",
    sub: "Clear INR rates, zero hidden fees",
    Icon: FaTag,
  },
  {
    title: "Trusted Storefront",
    sub: "Direct MindraInfo support & updates",
    Icon: FaShieldAlt,
  },
];

const goldIceStyles = `
  @keyframes giPrismFlow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes giOrbFloatA {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(28px, -22px, 0); }
  }

  @keyframes giOrbFloatB {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(-26px, 24px, 0); }
  }

  @keyframes giOrbFloatC {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(20px, 18px, 0); }
  }

  @keyframes giEmberRise {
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

  @keyframes giIceDrift {
    0% {
      transform: translate3d(0, 14px, 0) rotate(0deg);
      opacity: 0;
    }
    25% {
      opacity: 0.9;
    }
    70% {
      opacity: 0.65;
    }
    100% {
      transform: translate3d(22px, -84px, 0) rotate(110deg);
      opacity: 0;
    }
  }

  @keyframes giIceSheen {
    0% { transform: translate3d(-145%, 0, 0) skewX(-22deg); opacity: 0; }
    22% { opacity: 0.62; }
    55% { opacity: 0.62; }
    100% { transform: translate3d(265%, 0, 0) skewX(-22deg); opacity: 0; }
  }

  @keyframes giTickerScroll {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(-50%, 0, 0); }
  }

  @keyframes giSpinSlow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes giLaserFlow {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }

  .gi-orb-a { animation: giOrbFloatA 16s ease-in-out infinite; }
  .gi-orb-b { animation: giOrbFloatB 20s ease-in-out infinite; }
  .gi-orb-c { animation: giOrbFloatC 18s ease-in-out infinite; }
  .gi-spin { animation: giSpinSlow 20s linear infinite; }
  .gi-laser { animation: giLaserFlow 3s linear infinite; }

  .gi-gold-red-text {
    background-size: 230% 230%;
    animation: giPrismFlow 4.8s ease-in-out infinite;
  }

  .gi-ticker-track {
    display: flex;
    width: max-content;
    animation: giTickerScroll 26s linear infinite;
  }
  .gi-ticker-track:hover {
    animation-play-state: paused;
  }

  /* =========================================================
     SUPER GOLD • YELLOWISH-RED • ICE TRANSPARENT GLASS CARD
     - Frosted glacial ice top fading into sunlit gold & ruby warmth
     - Animated CSS-masked gold/yellow/red/ice liquid perimeter
     - Crisp integer hover lift & zero fractional scaling (razor-sharp text)
  ========================================================== */
  .gi-glass-card {
    position: relative;
    overflow: hidden;
    border-radius: 1.8rem;
    background: linear-gradient(
      148deg,
      rgba(255, 255, 255, 0.72) 0%,
      rgba(240, 249, 255, 0.48) 34%,
      rgba(254, 249, 195, 0.36) 70%,
      rgba(254, 226, 226, 0.30) 100%
    );
    backdrop-filter: blur(15px) saturate(175%);
    -webkit-backdrop-filter: blur(15px) saturate(175%);
    box-shadow:
      0 14px 38px rgba(217, 119, 6, 0.10),
      0 4px 14px rgba(239, 68, 68, 0.07),
      inset 0 1px 0 rgba(255, 255, 255, 0.98),
      inset 0 -1px 0 rgba(245, 158, 11, 0.28);
    transition:
      transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.32s ease,
      background 0.32s ease;
  }

  .gi-glass-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1.85px;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(186, 230, 253, 0.94) 18%,
      rgba(250, 204, 21, 0.98) 40%,
      rgba(249, 115, 22, 0.98) 62%,
      rgba(239, 68, 68, 0.96) 80%,
      rgba(255, 255, 255, 0.98) 100%
    );
    background-size: 280% 280%;
    animation: giPrismFlow 4.6s ease-in-out infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
  }

  .gi-glass-card:hover {
    transform: translateY(-6px);
    background: linear-gradient(
      148deg,
      rgba(255, 255, 255, 0.84) 0%,
      rgba(240, 249, 255, 0.58) 34%,
      rgba(254, 249, 195, 0.46) 70%,
      rgba(254, 226, 226, 0.38) 100%
    );
    box-shadow:
      0 24px 54px rgba(217, 119, 6, 0.18),
      0 10px 26px rgba(239, 68, 68, 0.14),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  /* Diamond Ice Sheen Sweep */
  .gi-sheen {
    position: relative;
    overflow: hidden;
  }
  .gi-sheen::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 38%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.65),
      transparent
    );
    animation: giIceSheen 5.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    pointer-events: none;
    z-index: 1;
  }

  /* Rising Gold-Amber-Red Sparks */
  .gi-ember {
    position: absolute;
    bottom: 4px;
    border-radius: 9999px;
    background: radial-gradient(circle, #FEF9C3 0%, #FACC15 40%, #F97316 75%, #EF4444 100%);
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.9);
    animation: giEmberRise var(--dur, 2.7s) ease-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  /* Floating Ice Diamond Prisms */
  .gi-ice-glint {
    position: absolute;
    bottom: 6px;
    border-radius: 2px;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(186, 230, 253, 0.90) 48%,
      rgba(253, 224, 71, 0.85) 100%
    );
    box-shadow: 0 0 10px rgba(125, 211, 252, 0.6);
    animation: giIceDrift var(--dur, 6.2s) ease-in-out var(--del, 0s) infinite;
    pointer-events: none;
  }

  /* Crisp Scroll Reveal — resets transform to NONE when visible */
  .gi-reveal {
    opacity: 0;
    transform: translateY(26px);
    transition:
      opacity 0.58s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.58s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .gi-reveal[data-visible="true"] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .gi-orb-a,
    .gi-orb-b,
    .gi-orb-c,
    .gi-spin,
    .gi-laser,
    .gi-gold-red-text,
    .gi-ticker-track,
    .gi-glass-card::before,
    .gi-sheen::after,
    .gi-ember,
    .gi-ice-glint {
      animation: none !important;
    }
    .gi-reveal {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
`;

function CornerBrackets() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-20 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-amber-400/70 transition-colors duration-300 group-hover:border-red-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 z-20 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-sky-300/80 transition-colors duration-300 group-hover:border-amber-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-sky-300/80 transition-colors duration-300 group-hover:border-amber-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-red-400/70 transition-colors duration-300 group-hover:border-amber-500"
      />
    </>
  );
}

export default function ShopGoldIceStage({
  digitalProducts,
  physicalProducts,
}: ShopGoldIceStageProps) {
  const [activeType, setActiveType] = useState<TypeFilter>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const combinedProducts = useMemo(
    () => [...digitalProducts, ...physicalProducts],
    [digitalProducts, physicalProducts]
  );

  // Pick spotlight featured product (if any exist in Supabase)
  const featuredHeroProduct = useMemo(() => {
    return (
      combinedProducts.find((p) => p.featured) ?? combinedProducts[0] ?? null
    );
  }, [combinedProducts]);

  // Dynamic category pills directly from live Supabase product categories
  const dynamicCategories = useMemo(() => {
    const set = new Set<string>();
    combinedProducts.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [combinedProducts]);

  // Shared filter + sort helper
  const filterAndSort = (list: ShopProduct[]) => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = list.filter((product) => {
      const matchesCat =
        selectedCategory === "all" ||
        (product.category ?? "").trim().toLowerCase() ===
          selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.category ?? "").toLowerCase().includes(q) ||
        (product.short_description ?? "").toLowerCase().includes(q) ||
        (product.description ?? "").toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort(
        (a, b) => Number(a.price ?? 0) - Number(b.price ?? 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort(
        (a, b) => Number(b.price ?? 0) - Number(a.price ?? 0)
      );
    }
    return filtered;
  };

  const visibleDigital = useMemo(
    () => filterAndSort(digitalProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [digitalProducts, selectedCategory, searchQuery, sortBy]
  );

  const visiblePhysical = useMemo(
    () => filterAndSort(physicalProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [physicalProducts, selectedCategory, searchQuery, sortBy]
  );

  const hasActiveFilters =
    activeType !== "all" ||
    selectedCategory !== "all" ||
    searchQuery.trim() !== "" ||
    sortBy !== "featured";

  const resetFilters = () => {
    setActiveType("all");
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  // Crisp Scroll Reveal Observer
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-gi-reveal]");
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
  }, [activeType, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="relative antialiased">
      <style dangerouslySetInnerHTML={{ __html: goldIceStyles }} />

      {/* =====================================================
          SCROLL-REFRACTING GOLD • RUBY • GLACIAL ICE ORBS
      ====================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="gi-orb-a absolute -left-24 top-16 h-[460px] w-[460px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(250,204,21,0.28) 0%, rgba(245,158,11,0.14) 46%, transparent 72%)",
          }}
        />
        <div
          className="gi-orb-b absolute -right-24 top-[34%] h-[500px] w-[500px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0.20) 0%, rgba(249,115,22,0.16) 46%, transparent 72%)",
          }}
        />
        <div
          className="gi-orb-c absolute bottom-[-120px] left-[28%] h-[480px] w-[480px] rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle, rgba(125,211,252,0.26) 0%, rgba(254,240,138,0.16) 50%, transparent 72%)",
          }}
        />
      </div>

      {/* =====================================================
          LIVE E-COMMERCE GOLDEN-ICE MARQUEE RIBBON
      ====================================================== */}
      <div className="overflow-hidden border-b border-amber-300/60 bg-white/65 py-2.5 backdrop-blur-md">
        <div className="gi-ticker-track items-center gap-8 text-xs font-extrabold uppercase tracking-[0.2em] text-slate-900">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span className="inline-flex items-center gap-2">
                <FaCrown className="text-amber-500" /> MindraInfo Official Store
              </span>
              <span className="text-amber-400">✦</span>
              <span className="inline-flex items-center gap-2">
                <FaBolt className="text-orange-500" /> Instant Digital Tools &amp; Templates
              </span>
              <span className="text-red-400">✦</span>
              <span className="inline-flex items-center gap-2">
                <FaSnowflake className="text-sky-500" /> Crafted Physical Products
              </span>
              <span className="text-amber-400">✦</span>
              <span className="inline-flex items-center gap-2">
                <FaFire className="text-red-500" /> Built for Everyday Impact
              </span>
              <span className="text-amber-400">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================
          HERO — E-COMMERCE SHOWCASE + FEATURED DROP CARD
      ====================================================== */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-9 sm:px-6 md:pb-14 md:pt-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: High-Impact Storefront Copy + Department Jump Buttons */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/85 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-900 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-amber-500 to-red-600" />
              </span>
              MindraInfo Shop
            </div>

            <h1 className="mt-5 text-4xl font-black leading-[1.03] tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
              Shop smarter.
              <br />
              <span className="gi-gold-red-text bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 bg-clip-text text-transparent">
                Discover useful drops.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Ready-to-use digital tools &amp; thoughtfully crafted physical
              products built for work, learning, and everyday life.
            </p>

            {/* Instant Shop CTAs */}
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#digital-products"
                onClick={() => setActiveType("all")}
                className="gi-sheen group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 px-6 py-4 text-sm font-black text-white shadow-[0_14px_32px_rgba(234,88,12,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(220,38,38,0.4)] sm:text-base"
              >
                <FaLaptopCode className="h-4 w-4 text-yellow-200" />
                <span>Digital Shop</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-black">
                  {digitalProducts.length}
                </span>
              </a>

              <a
                href="#physical-products"
                onClick={() => setActiveType("all")}
                className="group inline-flex items-center gap-2.5 rounded-2xl border border-amber-300/90 bg-white/80 px-6 py-4 text-sm font-black text-slate-950 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-red-400 hover:bg-white sm:text-base"
              >
                <FaBoxOpen className="h-4 w-4 text-red-600" />
                <span>Physical Shop</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-900">
                  {physicalProducts.length}
                </span>
              </a>
            </div>

            {/* Compact Shop Trust Counters */}
            <div className="mt-7 grid max-w-lg grid-cols-3 gap-3">
              {[
                { val: `${combinedProducts.length}+`, label: "Live Items" },
                { val: "2 Hubs", label: "Digital + Physical" },
                { val: "INR ₹", label: "Clear Pricing" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="gi-glass-card px-3.5 py-3 text-center sm:text-left"
                >
                  <p className="relative z-10 text-lg font-black text-amber-700 sm:text-xl">
                    {stat.val}
                  </p>
                  <p className="relative z-10 text-[11px] font-bold text-slate-700 sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Featured Product Spotlight (or Animated Crystal Showcase if empty) */}
          <div className="lg:col-span-5">
            {featuredHeroProduct ? (
              <Link
                href={`/shop/${featuredHeroProduct.slug}`}
                className="gi-glass-card gi-sheen group block p-5 sm:p-6"
              >
                <CornerBrackets />

                {/* Bottom Amber-Red Refraction Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-80"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(245,158,11,0.38) 0%, rgba(239,68,68,0.18) 52%, transparent 72%)",
                  }}
                />

                {/* Floating Ice Glints & Sparks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  {ICE_GLINTS.slice(0, 2).map((glint, idx) => (
                    <span
                      key={`hero-glint-${idx}`}
                      className="gi-ice-glint"
                      style={
                        {
                          left: glint.left,
                          width: glint.size,
                          height: glint.size,
                          "--del": glint.delay,
                          "--dur": glint.duration,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                  {GOLD_RED_EMBERS.map((spark, idx) => (
                    <span
                      key={`hero-ember-${idx}`}
                      className="gi-ember"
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
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-red-600 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white shadow-sm">
                      <FaCrown className="h-3 w-3 text-yellow-200" />
                      Featured Pick
                    </span>
                    {featuredHeroProduct.category && (
                      <span className="rounded-full border border-amber-200 bg-white/85 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                        {featuredHeroProduct.category}
                      </span>
                    )}
                  </div>

                  {/* Product Preview Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br from-sky-100/70 via-amber-50/80 to-rose-100/70 shadow-inner">
                    {featuredHeroProduct.image_url ? (
                      <img
                        src={featuredHeroProduct.image_url}
                        alt={featuredHeroProduct.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 text-white shadow-lg">
                          {featuredHeroProduct.product_type?.toLowerCase() ===
                          "physical" ? (
                            <FaBoxOpen className="h-8 w-8" />
                          ) : (
                            <FaLaptopCode className="h-8 w-8" />
                          )}
                        </span>
                      </div>
                    )}

                    {getDiscountPercent(
                      featuredHeroProduct.price,
                      featuredHeroProduct.compare_price
                    ) && (
                      <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-black text-white shadow-md">
                        SAVE{" "}
                        {getDiscountPercent(
                          featuredHeroProduct.price,
                          featuredHeroProduct.compare_price
                        )}
                        %
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 text-xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-red-700 sm:text-2xl">
                    {featuredHeroProduct.name}
                  </h2>

                  <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                    {featuredHeroProduct.short_description ||
                      featuredHeroProduct.description ||
                      "Explore this featured product from MindraInfo Shop."}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-amber-200/70 pt-4">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-black text-slate-950">
                        {featuredHeroProduct.currency || "INR"}{" "}
                        {formatIndianPrice(featuredHeroProduct.price)}
                      </span>
                      {Number(featuredHeroProduct.compare_price ?? 0) >
                        Number(featuredHeroProduct.price ?? 0) && (
                        <span className="text-xs font-bold text-slate-400 line-through">
                          {featuredHeroProduct.currency || "INR"}{" "}
                          {formatIndianPrice(featuredHeroProduct.compare_price)}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 px-4 py-2 text-xs font-black text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                      Shop Now <FaArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              /* Animated Golden-Ice Store Showcase when catalog is freshly launching */
              <div className="gi-glass-card gi-sheen group p-6 sm:p-7">
                <CornerBrackets />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-14 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-80"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(245,158,11,0.36) 0%, rgba(239,68,68,0.16) 50%, transparent 72%)",
                  }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white/85 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-amber-900">
                    <FaGem className="text-amber-500" /> Store Highlights
                  </span>
                  <FaSnowflake className="gi-spin h-5 w-5 text-sky-500" />
                </div>

                <div className="relative z-10 mt-5 space-y-3">
                  {[
                    {
                      title: "Digital Toolkit",
                      sub: "Web apps, templates & AI utilities",
                      Icon: FaLaptopCode,
                    },
                    {
                      title: "Physical Drops",
                      sub: "Lifestyle gear & branded merchandise",
                      Icon: FaBoxOpen,
                    },
                    {
                      title: "Direct Quality",
                      sub: "Curated directly by MindraInfo",
                      Icon: FaCheckCircle,
                    },
                  ].map((item) => {
                    const ItemIcon = item.Icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-3.5 rounded-2xl border border-white/85 bg-white/70 p-3.5 shadow-sm backdrop-blur-md"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-white shadow-sm">
                          <ItemIcon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-black text-slate-950">
                            {item.title}
                          </p>
                          <p className="text-xs font-medium text-slate-700">
                            {item.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="relative z-10 mt-5 h-2 w-full overflow-hidden rounded-full bg-amber-100">
                  <div className="gi-laser h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-amber-500 to-red-500" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          2-DEPARTMENT FAST JUMP BENTO CARDS
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Digital Department Card */}
          <a
            href="#digital-products"
            onClick={() => setActiveType("all")}
            className="gi-glass-card gi-sheen group flex items-center justify-between gap-4 p-6 sm:p-7"
          >
            <CornerBrackets />
            <div className="relative z-10 flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-white shadow-md shadow-orange-500/25">
                <FaLaptopCode className="h-6 w-6" />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-900">
                  Instant Access • {digitalProducts.length} Items
                </span>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-red-700">
                  Digital Products
                </h2>
                <p className="mt-1 max-w-md text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                  Software, web apps, AI tools &amp; ready templates.
                </p>
              </div>
            </div>

            <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
              <FaArrowRight className="h-4 w-4" />
            </span>
          </a>

          {/* Physical Department Card */}
          <a
            href="#physical-products"
            onClick={() => setActiveType("all")}
            className="gi-glass-card gi-sheen group flex items-center justify-between gap-4 p-6 sm:p-7"
          >
            <CornerBrackets />
            <div className="relative z-10 flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 via-orange-500 to-amber-400 text-white shadow-md shadow-red-500/25">
                <FaBoxOpen className="h-6 w-6" />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/90 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                  Real-World Gear • {physicalProducts.length} Items
                </span>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-red-700">
                  Physical Products
                </h2>
                <p className="mt-1 max-w-md text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                  Merchandise, daily essentials &amp; lifestyle items.
                </p>
              </div>
            </div>

            <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1">
              <FaArrowRight className="h-4 w-4" />
            </span>
          </a>
        </div>
      </section>

      {/* =====================================================
          INTERACTIVE E-COMMERCE FILTER, SEARCH & SORT BAR
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
        <div className="gi-glass-card p-4 sm:p-5">
          <div className="relative z-10 flex flex-col gap-4">
            {/* Row 1: Type Switcher + Search + Sort */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Department Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: `All (${combinedProducts.length})` },
                    {
                      id: "digital",
                      label: `Digital (${digitalProducts.length})`,
                    },
                    {
                      id: "physical",
                      label: `Physical (${physicalProducts.length})`,
                    },
                  ] as const
                ).map((tab) => {
                  const isActive = activeType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveType(tab.id)}
                      className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                        isActive
                          ? "bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 text-white shadow-md shadow-orange-500/25"
                          : "border border-amber-200/90 bg-white/80 text-slate-800 hover:border-orange-400 hover:text-red-700"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search + Sort Controls */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-600" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    aria-label="Search shop products"
                    className="w-full rounded-xl border border-amber-200/90 bg-white/90 py-2.5 pl-9 pr-8 text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600"
                    >
                      <FaTimes className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="relative flex items-center">
                  <FaSlidersH className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-amber-600" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort products"
                    className="w-full appearance-none rounded-xl border border-amber-200/90 bg-white/90 py-2.5 pl-8 pr-8 text-xs font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none sm:w-auto sm:text-sm"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-extrabold text-red-700 transition hover:bg-red-100"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Auto-Generated Category Filter Pills (shown when categories exist in Supabase) */}
            {dynamicCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-amber-200/60 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  <FaLayerGroup className="h-3 w-3" /> Categories:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                    selectedCategory === "all"
                      ? "bg-slate-950 text-white"
                      : "border border-amber-200/80 bg-white/80 text-slate-700 hover:border-amber-400"
                  }`}
                >
                  All
                </button>
                {dynamicCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                      selectedCategory === cat
                        ? "bg-slate-950 text-white"
                        : "border border-amber-200/80 bg-white/80 text-slate-700 hover:border-amber-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          DIGITAL PRODUCTS SHOWCASE
      ====================================================== */}
      {(activeType === "all" || activeType === "digital") && (
        <section
          id="digital-products"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 md:py-14"
        >
          <div
            data-gi-reveal
            className="gi-reveal mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-amber-700">
                <FaLaptopCode className="text-orange-500" /> Digital Products
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
                Software &amp; digital solutions.
              </h2>
            </div>
            <p className="max-w-xs text-sm font-medium text-slate-700">
              Instant-access tools, templates &amp; AI products.
            </p>
          </div>

          {visibleDigital.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleDigital.map((product, idx) => {
                const discountPct = getDiscountPercent(
                  product.price,
                  product.compare_price
                );
                const isFree = Number(product.price ?? 0) === 0;

                return (
                  <div
                    key={product.id}
                    data-gi-reveal
                    style={{ transitionDelay: `${(idx % 3) * 75}ms` }}
                    className="gi-reveal"
                  >
                    <Link
                      href={`/shop/${product.slug}`}
                      className="gi-glass-card gi-sheen group flex h-full flex-col justify-between"
                    >
                      <CornerBrackets />

                      {/* Bottom Molten Gold-Red Glow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-52 -translate-x-1/2 rounded-full opacity-50 transition-opacity duration-300 group-hover:opacity-95"
                        style={{
                          background:
                            "radial-gradient(circle, rgba(245,158,11,0.34) 0%, rgba(239,68,68,0.16) 50%, transparent 72%)",
                        }}
                      />

                      {/* Hover Ice Glints & Sparks */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                      >
                        {ICE_GLINTS.slice(0, 2).map((glint, gIdx) => (
                          <span
                            key={gIdx}
                            className="gi-ice-glint opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            style={
                              {
                                left: glint.left,
                                width: glint.size,
                                height: glint.size,
                                "--del": glint.delay,
                                "--dur": glint.duration,
                              } as React.CSSProperties
                            }
                          />
                        ))}
                        {GOLD_RED_EMBERS.map((spark, sIdx) => (
                          <span
                            key={sIdx}
                            className="gi-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                        {/* Product Media Frame */}
                        <div className="relative aspect-video overflow-hidden border-b border-amber-200/60 bg-gradient-to-br from-sky-50/90 via-amber-50/75 to-rose-50/75">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 text-white shadow-lg">
                                <FaLaptopCode className="h-8 w-8" />
                              </span>
                            </div>
                          )}

                          {/* Floating Top-Left Badges */}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            {product.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                                <FaCrown className="h-2.5 w-2.5 text-yellow-200" />
                                Featured
                              </span>
                            )}
                            {discountPct && (
                              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                                SAVE {discountPct}%
                              </span>
                            )}
                            {isFree && (
                              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                                FREE
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Product Details */}
                        <div className="p-6">
                          {product.category && (
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-800">
                              {product.category}
                            </p>
                          )}

                          <h3 className="mt-2 text-xl font-black leading-snug tracking-tight text-slate-950 transition-colors group-hover:text-red-700 sm:text-2xl">
                            {product.name}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-sm font-medium leading-relaxed text-slate-700">
                            {product.short_description ||
                              product.description ||
                              "A useful digital product from MindraInfo."}
                          </p>
                        </div>
                      </div>

                      {/* Price + Action Bar */}
                      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-amber-200/60 px-6 py-4">
                        <div>
                          <div className="text-lg font-black text-slate-950 sm:text-xl">
                            {product.currency || "INR"}{" "}
                            {formatIndianPrice(product.price)}
                          </div>
                          {Number(product.compare_price ?? 0) >
                            Number(product.price ?? 0) && (
                            <div className="text-xs font-bold text-slate-400 line-through">
                              {product.currency || "INR"}{" "}
                              {formatIndianPrice(product.compare_price)}
                            </div>
                          )}
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 px-4 py-2.5 text-xs font-black text-white shadow-sm transition-transform duration-300 group-hover:translate-x-1 sm:text-sm">
                          <span>View Details</span>
                          <FaArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="gi-glass-card p-10 text-center">
              <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-red-500 text-white shadow-md">
                <FaLaptopCode className="h-6 w-6" />
              </div>
              <h3 className="relative z-10 mt-4 text-2xl font-black text-slate-950">
                {digitalProducts.length === 0
                  ? "Digital products are launching soon."
                  : "No digital items matched your filter."}
              </h3>
              <p className="relative z-10 mx-auto mt-2 max-w-md text-sm font-medium text-slate-700">
                {digitalProducts.length === 0
                  ? "Software, AI utilities, and ready templates will appear here."
                  : "Try clearing your search or switching category pills."}
              </p>
              {digitalProducts.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="relative z-10 mt-5 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 px-5 py-2.5 text-xs font-black text-white shadow-sm"
                >
                  Show All Products
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          PHYSICAL PRODUCTS SHOWCASE
      ====================================================== */}
      {(activeType === "all" || activeType === "physical") && (
        <section
          id="physical-products"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 md:py-14"
        >
          <div
            data-gi-reveal
            className="gi-reveal mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-red-600">
                <FaBoxOpen className="text-amber-500" /> Physical Products
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
                Real-world gear &amp; drops.
              </h2>
            </div>
            <p className="max-w-xs text-sm font-medium text-slate-700">
              Thoughtfully designed merchandise &amp; daily essentials.
            </p>
          </div>

          {visiblePhysical.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visiblePhysical.map((product, idx) => {
                const discountPct = getDiscountPercent(
                  product.price,
                  product.compare_price
                );
                const stockCount = product.stock;

                return (
                  <div
                    key={product.id}
                    data-gi-reveal
                    style={{ transitionDelay: `${(idx % 4) * 65}ms` }}
                    className="gi-reveal"
                  >
                    <Link
                      href={`/shop/${product.slug}`}
                      className="gi-glass-card gi-sheen group flex h-full flex-col justify-between"
                    >
                      <CornerBrackets />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-12 left-1/2 h-28 w-44 -translate-x-1/2 rounded-full opacity-50 transition-opacity duration-300 group-hover:opacity-95"
                        style={{
                          background:
                            "radial-gradient(circle, rgba(239,68,68,0.30) 0%, rgba(250,204,21,0.18) 52%, transparent 72%)",
                        }}
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                      >
                        {ICE_GLINTS.slice(2, 4).map((glint, gIdx) => (
                          <span
                            key={gIdx}
                            className="gi-ice-glint opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            style={
                              {
                                left: glint.left,
                                width: glint.size,
                                height: glint.size,
                                "--del": glint.delay,
                                "--dur": glint.duration,
                              } as React.CSSProperties
                            }
                          />
                        ))}
                        {GOLD_RED_EMBERS.map((spark, sIdx) => (
                          <span
                            key={sIdx}
                            className="gi-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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
                        {/* Square E-Commerce Product Image */}
                        <div className="relative aspect-square overflow-hidden border-b border-amber-200/60 bg-gradient-to-br from-amber-50/90 via-white/80 to-rose-50/80">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 via-orange-500 to-amber-400 text-white shadow-lg">
                                <FaBoxOpen className="h-8 w-8" />
                              </span>
                            </div>
                          )}

                          {/* Top Badges */}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            {product.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-2.5 py-0.5 text-[10px] font-black uppercase text-white shadow-md">
                                <FaStar className="h-2.5 w-2.5 text-yellow-200" />
                                Top
                              </span>
                            )}
                            {discountPct && (
                              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black uppercase text-white shadow-md">
                                -{discountPct}%
                              </span>
                            )}
                          </div>

                          {/* Stock Pill */}
                          {stockCount !== null && (
                            <span
                              className={`absolute bottom-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase shadow-sm backdrop-blur-md ${
                                stockCount === 0
                                  ? "bg-slate-900/85 text-white"
                                  : stockCount <= 5
                                  ? "bg-red-600/90 text-white"
                                  : "bg-white/90 text-emerald-800"
                              }`}
                            >
                              {stockCount === 0
                                ? "Out of Stock"
                                : stockCount <= 5
                                ? `Only ${stockCount} Left`
                                : "In Stock"}
                            </span>
                          )}
                        </div>

                        <div className="p-5">
                          {product.category && (
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-red-700">
                              {product.category}
                            </p>
                          )}

                          <h3 className="mt-1.5 text-lg font-black leading-snug text-slate-950 transition-colors group-hover:text-red-700">
                            {product.name}
                          </h3>

                          <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-slate-700">
                            {product.short_description ||
                              product.description ||
                              "A useful physical product from MindraInfo."}
                          </p>
                        </div>
                      </div>

                      {/* Price + Full-Width E-Commerce Button */}
                      <div className="relative z-10 border-t border-amber-200/60 px-5 pb-5 pt-4">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-lg font-black text-slate-950">
                            {product.currency || "INR"}{" "}
                            {formatIndianPrice(product.price)}
                          </span>
                          {Number(product.compare_price ?? 0) >
                            Number(product.price ?? 0) && (
                            <span className="text-xs font-bold text-slate-400 line-through">
                              {product.currency || "INR"}{" "}
                              {formatIndianPrice(product.compare_price)}
                            </span>
                          )}
                        </div>

                        <span className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-4 py-2.5 text-xs font-black text-white shadow-sm transition-transform duration-300 group-hover:translate-y-[-1px] sm:text-sm">
                          <span>View Details</span>
                          <FaArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : physicalProducts.length === 0 ? (
            /* Upcoming Physical Collections Teaser Grid */
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {COMING_SOON_PHYSICAL.map((item, idx) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.title}
                    data-gi-reveal
                    style={{ transitionDelay: `${idx * 75}ms` }}
                    className="gi-reveal"
                  >
                    <div className="gi-glass-card gi-sheen group flex h-full flex-col justify-between p-6">
                      <CornerBrackets />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-white shadow-sm">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-full border border-amber-200 bg-white/85 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-900">
                            {item.tag}
                          </span>
                        </div>

                        <h3 className="mt-5 text-xl font-black text-slate-950">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-700">
                          {item.shortDesc}
                        </p>
                      </div>

                      <span className="relative z-10 mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-900">
                        <FaFire className="h-3 w-3 text-red-500" />
                        Coming Soon
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="gi-glass-card p-10 text-center">
              <p className="relative z-10 text-lg font-black text-slate-950">
                No physical products matched your filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="relative z-10 mt-4 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 px-5 py-2.5 text-xs font-black text-white shadow-sm"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          SHOP TRUST PERKS STRIP
      ====================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_PERKS.map((perk, idx) => {
            const Icon = perk.Icon;
            return (
              <div
                key={perk.title}
                data-gi-reveal
                style={{ transitionDelay: `${idx * 65}ms` }}
                className="gi-reveal"
              >
                <div className="gi-glass-card flex h-full items-center gap-4 p-5">
                  <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-white shadow-sm">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="relative z-10">
                    <p className="text-sm font-black text-slate-950">
                      {perk.title}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                      {perk.sub}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          GOLDEN-ICE CRYSTAL CTA
      ====================================================== */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6">
        <div
          data-gi-reveal
          className="gi-reveal gi-glass-card gi-sheen group px-6 py-12 text-center sm:px-12 md:py-16"
        >
          <CornerBrackets />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle, rgba(250,204,21,0.30) 0%, rgba(239,68,68,0.16) 50%, transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {ICE_GLINTS.map((glint, idx) => (
              <span
                key={`cta-glint-${idx}`}
                className="gi-ice-glint"
                style={
                  {
                    left: glint.left,
                    width: glint.size,
                    height: glint.size,
                    "--del": glint.delay,
                    "--dur": glint.duration,
                  } as React.CSSProperties
                }
              />
            ))}
            {GOLD_RED_EMBERS.map((spark, idx) => (
              <span
                key={`cta-ember-${idx}`}
                className="gi-ember"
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
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white/85 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.24em] text-amber-900">
              <FaShoppingBag className="text-red-500" /> MindraInfo Shop
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              More useful drops are coming.
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm font-medium text-slate-700 sm:text-base">
              New digital utilities, templates &amp; physical essentials added
              as the MindraInfo marketplace grows.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="gi-sheen inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 px-8 py-4 text-sm font-black text-white shadow-[0_14px_34px_rgba(234,88,12,0.32)] transition-all duration-300 hover:-translate-y-1 sm:text-base"
              >
                <span>← Back to MindraInfo</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}