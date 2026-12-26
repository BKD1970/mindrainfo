import Link from "next/link";
import React from "react";

interface AISubpageShellProps {
  currentLabel: string;
  children: React.ReactNode;
}

export default function AISubpageShell({
  currentLabel,
  children,
}: AISubpageShellProps) {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F8F5FF] text-slate-950 selection:bg-violet-600 selection:text-white">
      {/* Crisp Lavender-Porcelain Base & Fine Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #F8F5FF 0%, #FDFBFF 50%, #F3EEFF 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(109,40,217,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(109,40,217,0.045) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* Frosted Purple Crystal Header with Breadcrumb */}
      <header className="sticky top-0 z-40 border-b border-violet-200/75 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl"
            >
              <span className="text-violet-700">Mindra</span>
              <span>Info</span>
            </Link>
            <span className="text-violet-300">/</span>
            <Link
              href="/ai"
              className="text-xs font-extrabold uppercase tracking-wider text-violet-700 hover:text-violet-900 sm:text-sm"
            >
              AI
            </Link>
            <span className="hidden text-violet-300 sm:inline">/</span>
            <span className="hidden text-sm font-bold text-slate-600 sm:inline">
              {currentLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/ai"
              className="rounded-xl border border-violet-200/90 bg-white/85 px-3.5 py-2 text-xs font-bold text-violet-800 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-50 sm:text-sm"
            >
              ← AI Hub
            </Link>
            <Link
              href="/"
              className="hidden rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2 text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 sm:inline-flex"
            >
              Home
            </Link>
          </div>
        </div>
      </header>

      {children}

      {/* Matching Frosted Footer */}
      <footer className="relative border-t border-violet-200/75 bg-white/80 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-transparent via-violet-500/70 to-transparent"
        />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm font-medium text-slate-600 md:flex-row">
          <p>© 2026 MindraInfo. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/ai"
              className="font-bold text-violet-700 transition hover:text-violet-900"
            >
              ← AI Hub
            </Link>
            <Link
              href="/"
              className="font-bold text-slate-700 transition hover:text-violet-800"
            >
              MindraInfo Home →
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}