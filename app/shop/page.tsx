import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabase";
import ShopGoldIceStage, {
  type ShopProduct,
} from "@/components/ShopGoldIceStage";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop | Products & Useful Items",
  description:
    "Explore products and useful items available through the MindraInfo online shop.",
  alternates: {
    canonical: "/shop",
  },
};

export default async function ShopPage() {
  const { data: products, error } = await supabase
    .from("products")
    .select(
      `
        id,
        name,
        slug,
        description,
        short_description,
        product_type,
        category,
        price,
        compare_price,
        currency,
        image_url,
        stock,
        sku,
        external_url,
        published,
        featured,
        status
      `
    )
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading shop products:", error);
  }

  const allProducts: ShopProduct[] = (products as ShopProduct[]) ?? [];

  const digitalProducts = allProducts.filter(
    (product) => product.product_type?.toLowerCase() === "digital"
  );

  const physicalProducts = allProducts.filter(
    (product) => product.product_type?.toLowerCase() === "physical"
  );

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#FFFBF4] text-slate-950 selection:bg-amber-500 selection:text-white">
      {/* Warm Sunlit Ivory-Ice Base & Fine Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #FFFBF4 0%, #FFFDF9 48%, #FFF6F3 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(180,83,9,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(180,83,9,0.045) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* =====================================================
          HEADER WRAPPER
          (Deep warm-obsidian bar keeps white SiteHeader links sharp;
           swap to bg-white/80 text-slate-950 if SiteHeader is light-themed)
      ====================================================== */}
      <div className="relative z-40 border-b border-amber-400/25 bg-[#120B09]/95 text-white shadow-[0_8px_28px_rgba(18,11,9,0.14)] backdrop-blur-xl">
        <SiteHeader />
      </div>

      {/* =====================================================
          SUPER GOLD • YELLOWISH-RED • ICE GLASS SHOP STAGE
      ====================================================== */}
      <ShopGoldIceStage
        digitalProducts={digitalProducts}
        physicalProducts={physicalProducts}
      />

      {/* =====================================================
          FOOTER
      ====================================================== */}
      <footer className="relative border-t border-amber-200/80 bg-white/85 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-sky-300/70 via-amber-400/90 to-red-500/75"
        />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm font-medium text-slate-600 md:flex-row">
          <p>© 2026 MindraInfo. All rights reserved.</p>

          <Link
            href="/"
            className="font-bold text-amber-800 transition hover:text-red-700"
          >
            MindraInfo Home →
          </Link>
        </div>
      </footer>
    </main>
  );
}