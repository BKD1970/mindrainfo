import type { Metadata } from "next";
import React from "react";

const PAGE_URL = "https://mindrainfo.in/tools/miscellaneous/battery-health";
const PAGE_TITLE =
  "Battery Health Checker — Live Telemetry & Windows Wear Analyzer | MindraInfo";
const PAGE_DESCRIPTION =
  "Check your laptop battery health, wear percentage, cycle count, and design vs. full charge capacity. Analyze Windows powercfg /batteryreport HTML files locally or download our free 1-click Windows desktop diagnostic app with branded PDF export.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "battery health checker",
    "laptop battery wear calculator",
    "powercfg batteryreport analyzer",
    "check battery cycle count windows",
    "design capacity vs full charge capacity",
    "windows battery diagnostic tool",
    "free battery health pdf report",
    "MindraInfo tools",
    "Free batteryhealthcheck",
    "cpucheck",
    "RAMcheck",
    "free tools",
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
  "@type": "SoftwareApplication",
  name: "MindraInfo Battery Health Checker",
  url: PAGE_URL,
  downloadUrl: "https://mindrainfo.in/downloads/battery-health",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Windows 10, Windows 11, Web Browser",
  softwareVersion: "1.0.0",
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
    "Live browser battery level and charging telemetry",
    "Client-side Windows powercfg /batteryreport HTML wear parser",
    "Design capacity vs. full charge capacity and cycle count analysis",
    "1-click standalone Windows desktop app (.exe) with live CPU/RAM telemetry",
    "Printable A4 branded PDF battery diagnostic report",
  ],
};

export default function BatteryHealthLayout({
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