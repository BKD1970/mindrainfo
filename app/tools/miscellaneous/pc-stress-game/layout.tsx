import type { Metadata } from "next";
import React from "react";

const PAGE_URL = "https://mindrainfo.in/tools/miscellaneous/pc-stress-game";
const PAGE_TITLE =
  "Apex City Drive — 3D PC Stress Test Game & Lag Benchmark | MindraInfo";
const PAGE_DESCRIPTION =
  "Play a real-time 3D open-world car driving simulator while stress-testing your GPU, CPU threads, RAM buffers, and SSD/HDD streaming. Monitor live FPS, 1% Low FPS, frametime graphs, and export a printable PDF bottleneck & lag report.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "PC stress test game",
    "online GPU benchmark 3D",
    "browser CPU RAM SSD stress test",
    "FPS and 1% low lag test",
    "WebGL 3D car driving benchmark",
    "PC bottleneck checker online",
    "4K video editing PC test",
    "MindraInfo hardware tools",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    siteName: "MindraInfo",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Apex City Drive — MindraInfo PC Stress Lab",
  url: PAGE_URL,
  applicationCategory: "UtilitiesApplication, GameApplication",
  operatingSystem: "Windows, macOS, Linux, Web Browser",
  browserRequirements: "Requires WebGL and JavaScript",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
  publisher: {
    "@type": "Organization",
    name: "MindraInfo",
    url: "https://mindrainfo.in",
  },
  description: PAGE_DESCRIPTION,
  featureList: [
    "Full manual-control 3D open-world car driving simulator with 6-speed gears, drifting, and nitro",
    "Real-time GPU WebGL stress with dynamic shadows, instanced city buildings, and day/night lighting",
    "Multi-core CPU saturation via Web Workers and main-thread jitter tracking",
    "Real RAM buffer allocation and OPFS SSD/HDD sequential read/write streaming benchmark",
    "Live FPS, 1% Low FPS, scrolling frametime graph, and printable PDF lag & bottleneck report",
  ],
};

export default function PCStressGameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}