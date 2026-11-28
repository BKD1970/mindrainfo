"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

// ==========================================
// 1. TYPES
// ==========================================

interface BatteryManager extends EventTarget {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
  onchargingchange: ((this: BatteryManager, ev: Event) => unknown) | null;
  onchargingtimechange: ((this: BatteryManager, ev: Event) => unknown) | null;
  ondischargingtimechange: ((this: BatteryManager, ev: Event) => unknown) | null;
  onlevelchange: ((this: BatteryManager, ev: Event) => unknown) | null;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManager>;
  deviceMemory?: number;
}

interface BatterySnapshot {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  timestamp: string;
}

interface ParsedWindowsReport {
  fileName: string;
  batteryName: string;
  manufacturer: string;
  chemistry: string;
  designCapacityRaw: string;
  fullChargeCapacityRaw: string;
  designCapacityMwh: number;
  fullChargeCapacityMwh: number;
  cycleCount: string;
  healthPercent: number;
  wearPercent: number;
}

// ==========================================
// 2. HELPERS & WINDOWS REPORT PARSER
// ==========================================

function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "Calculating...";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

function getBatteryStatusSummary(snapshot: BatterySnapshot) {
  if (snapshot.charging && snapshot.level === 100) {
    return { label: "Fully Charged", tone: "emerald" as const };
  }
  if (snapshot.charging) {
    return { label: "Charging", tone: "indigo" as const };
  }
  if (snapshot.level <= 20) {
    return { label: "Low Battery", tone: "rose" as const };
  }
  return { label: "Discharging (On Battery)", tone: "amber" as const };
}

function parseMwhNumber(raw: string): number {
  const digits = raw.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function parseWindowsBatteryReportHtml(
  html: string,
  fileName: string
): ParsedWindowsReport | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const rows = Array.from(doc.querySelectorAll("tr"));

  let batteryName = "";
  let manufacturer = "";
  let chemistry = "";
  let designCapacityRaw = "";
  let fullChargeCapacityRaw = "";
  let cycleCount = "";

  for (const row of rows) {
    const cells = row.querySelectorAll("td, th");
    if (cells.length < 2) continue;

    const label = (cells[0].textContent || "").trim().toUpperCase();
    const value = (cells[1].textContent || "").trim();

    if (!value) continue;

    if (label === "NAME" && !batteryName) {
      batteryName = value;
    } else if (label === "MANUFACTURER" && !manufacturer) {
      manufacturer = value;
    } else if (label === "CHEMISTRY" && !chemistry) {
      chemistry = value;
    } else if (label === "DESIGN CAPACITY" && !designCapacityRaw) {
      designCapacityRaw = value;
    } else if (label === "FULL CHARGE CAPACITY" && !fullChargeCapacityRaw) {
      fullChargeCapacityRaw = value;
    } else if (label === "CYCLE COUNT" && !cycleCount) {
      cycleCount = value;
    }
  }

  const designCapacityMwh = parseMwhNumber(designCapacityRaw);
  const fullChargeCapacityMwh = parseMwhNumber(fullChargeCapacityRaw);

  if (designCapacityMwh <= 0 || fullChargeCapacityMwh <= 0) {
    return null;
  }

  const rawHealth = (fullChargeCapacityMwh / designCapacityMwh) * 100;
  const healthPercent = Math.min(100, Math.round(rawHealth * 10) / 10);
  const wearPercent = Math.max(0, Math.round((100 - healthPercent) * 10) / 10);

  return {
    fileName,
    batteryName: batteryName || "Primary Battery",
    manufacturer: manufacturer || "Unknown",
    chemistry: chemistry || "Li-Ion",
    designCapacityRaw,
    fullChargeCapacityRaw,
    designCapacityMwh,
    fullChargeCapacityMwh,
    cycleCount: cycleCount && cycleCount !== "-" ? cycleCount : "Not Reported",
    healthPercent,
    wearPercent,
  };
}

// ==========================================
// 3. MAIN COMPONENT
// ==========================================

export default function BatteryHealthChecker() {
  const [permissionState, setPermissionState] = useState<
    "idle" | "granted" | "unsupported" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [battery, setBattery] = useState<BatterySnapshot | null>(null);
  const [initialLevel, setInitialLevel] = useState<number | null>(null);
  const [scanStartedAt, setScanStartedAt] = useState<string>("");
  const [showReportPreview, setShowReportPreview] = useState(false);

  // Desktop app download feedback state
  const [downloadStarted, setDownloadStarted] = useState(false);

  // Windows battery-report.html parsed state
  const [windowsReport, setWindowsReport] =
    useState<ParsedWindowsReport | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Device metadata for the PDF report
  const [deviceInfo, setDeviceInfo] = useState({
    platform: "Unknown",
    cores: "N/A",
    memory: "N/A",
    browser: "Unknown",
  });

  const batteryRef = useRef<BatteryManager | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nav = navigator as NavigatorWithBattery;
    const ua = nav.userAgent;
    let browserName = "Web Browser";
    if (ua.includes("Edg/")) browserName = "Microsoft Edge";
    else if (ua.includes("Chrome/")) browserName = "Google Chrome";
    else if (ua.includes("Firefox/")) browserName = "Mozilla Firefox";
    else if (ua.includes("Safari/")) browserName = "Apple Safari";

    setDeviceInfo({
      platform: nav.platform || "Unknown OS",
      cores: nav.hardwareConcurrency
        ? `${nav.hardwareConcurrency} Threads`
        : "N/A",
      memory: nav.deviceMemory ? `${nav.deviceMemory} GB` : "N/A",
      browser: browserName,
    });
  }, []);

  const syncBatteryState = useCallback((bm: BatteryManager) => {
    const levelPct = Math.round(bm.level * 100);
    setBattery({
      level: levelPct,
      charging: bm.charging,
      chargingTime: bm.chargingTime,
      dischargingTime: bm.dischargingTime,
      timestamp: new Date().toLocaleTimeString(),
    });
    setInitialLevel((prev) => (prev === null ? levelPct : prev));
  }, []);

  const handleAllowHardware = async () => {
    setErrorMessage("");
    const nav = navigator as NavigatorWithBattery;

    if (typeof nav.getBattery !== "function") {
      setPermissionState("unsupported");
      setErrorMessage(
        "Your current browser (such as Safari or Firefox) blocks direct live battery telemetry. You can download the Windows Desktop App above or upload a Windows battery-report.html file below."
      );
      return;
    }

    try {
      const bm = await nav.getBattery();
      batteryRef.current = bm;
      setScanStartedAt(new Date().toLocaleString());
      syncBatteryState(bm);
      setPermissionState("granted");

      const onUpdate = () => syncBatteryState(bm);
      bm.addEventListener("levelchange", onUpdate);
      bm.addEventListener("chargingchange", onUpdate);
      bm.addEventListener("chargingtimechange", onUpdate);
      bm.addEventListener("dischargingtimechange", onUpdate);
    } catch (err: unknown) {
      setPermissionState("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to read battery hardware from this device."
      );
    }
  };

  const handleReportUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");

    try {
      const text = await file.text();
      const parsed = parseWindowsBatteryReportHtml(text, file.name);

      if (!parsed) {
        setUploadError(
          "Could not find Design Capacity or Full Charge Capacity in this file. Make sure you uploaded the HTML file generated by 'powercfg /batteryreport'."
        );
        return;
      }

      setWindowsReport(parsed);
      if (!scanStartedAt) {
        setScanStartedAt(new Date().toLocaleString());
      }
    } catch {
      setUploadError("Failed to read the uploaded file. Please try again.");
    } finally {
      e.target.value = "";
    }
  };

  const handleCopyCommand = () => {
    navigator.clipboard?.writeText("powercfg /batteryreport").catch(() => {});
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  const handleDesktopDownloadClick = () => {
    setDownloadStarted(true);
    setTimeout(() => setDownloadStarted(false), 8000);
  };

  useEffect(() => {
    return () => {
      const bm = batteryRef.current;
      if (bm) {
        bm.onlevelchange = null;
        bm.onchargingchange = null;
        bm.onchargingtimechange = null;
        bm.ondischargingtimechange = null;
      }
    };
  }, []);

  const canExportReport =
    permissionState === "granted" || Boolean(windowsReport);

  const handleDownloadPdf = () => {
    setShowReportPreview(true);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const status = battery ? getBatteryStatusSummary(battery) : null;
  const levelDelta =
    battery && initialLevel !== null ? battery.level - initialLevel : 0;

  return (
    <main
      className="min-h-screen bg-[#F8FAFD] text-[#111827] antialiased py-8 px-4 sm:px-6 print:bg-white print:p-0"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* HEADER (Hidden when printing PDF) */}
        <section className="rounded-[28px] border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:p-6 print:hidden">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
                Hardware &amp; Wear Diagnostic
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Battery Health Checker
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Inspect live battery telemetry, analyze Windows battery wear
                reports locally, or download our 1-click Windows desktop app.
              </p>
            </div>

            {canExportReport && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportPreview((p) => !p)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
                >
                  {showReportPreview ? "Hide Report Preview" : "Preview Report"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="rounded-full bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#4F46E5]/25 transition hover:bg-[#4338CA]"
                >
                  Download PDF
                </button>
              </div>
            )}
          </div>
        </section>

        {/* WINDOWS DESKTOP APP DOWNLOAD CARD (BRANDED ROUTE) */}
        <section className="rounded-[28px] border border-[#4F46E5]/20 bg-gradient-to-r from-[#EEF2FF] via-white to-[#F0F9FF] p-5 shadow-sm sm:p-6 print:hidden">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Windows Desktop App · v1.0.0
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-950">
                1-Click Automatic Hardware Scan &amp; Branded PDF
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-600">
                Skip manual commands. Download our free Windows utility to
                automatically run{" "}
                <code className="font-mono font-bold text-slate-800">
                  powercfg
                </code>
                , monitor live CPU/RAM/Battery telemetry, and export a full A4
                diagnostic PDF.
              </p>
            </div>

            <a
              href="/downloads/battery-health"
              onClick={handleDesktopDownloadClick}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-6 py-3 text-xs font-extrabold text-white shadow-md shadow-[#4F46E5]/25 transition hover:bg-[#4338CA] active:scale-[0.98] sm:text-sm"
            >
              ⬇ Download for Windows (.exe)
            </a>
          </div>

          {downloadStarted ? (
            <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
              ✅ Download started! When opening the file, if Windows SmartScreen
              appears, click <strong>More info → Run anyway</strong>.
            </div>
          ) : (
            <p className="mt-3 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
              <strong>Note:</strong> Because this is a free indie tool, Windows
              SmartScreen may show a warning. Click{" "}
              <strong>More info → Run anyway</strong> to launch it.
            </p>
          )}
        </section>

        {/* STEP 1: LIVE HARDWARE PERMISSION GATE */}
        {permissionState === "idle" && (
          <section className="rounded-[28px] border border-slate-200/80 bg-white p-6 text-center shadow-sm sm:p-8 print:hidden">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2FF] text-2xl">
              🔋
            </div>
            <h2 className="mt-3 text-lg font-extrabold text-slate-950 sm:text-xl">
              Allow Live Browser Battery Telemetry
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
              Read your device&apos;s real-time charge percentage, AC adapter
              status, and estimated runtime locally in your browser.
            </p>
            <button
              type="button"
              onClick={handleAllowHardware}
              className="mt-5 rounded-full bg-[#4F46E5] px-6 py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#4F46E5]/25 transition hover:bg-[#4338CA] active:scale-[0.98] sm:text-sm"
            >
              Allow &amp; Scan Battery Hardware
            </button>
          </section>
        )}

        {/* UNSUPPORTED / ERROR STATE */}
        {(permissionState === "unsupported" || permissionState === "error") && (
          <section className="rounded-[24px] border border-amber-200 bg-amber-50/80 p-5 shadow-sm print:hidden">
            <h2 className="text-sm font-extrabold text-amber-900">
              Live Telemetry Unavailable in This Browser
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              {errorMessage}
            </p>
          </section>
        )}

        {/* LIVE BATTERY TELEMETRY DASHBOARD */}
        {permissionState === "granted" && battery && status && (
          <section className="grid gap-4 sm:grid-cols-3 print:hidden">
            <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:col-span-2">
              <div className="flex items-center justify-between">
                <p
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Live Charge Level
                </p>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    status.tone === "emerald"
                      ? "bg-emerald-50 text-emerald-700"
                      : status.tone === "indigo"
                      ? "bg-[#EEF2FF] text-[#4F46E5]"
                      : status.tone === "rose"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {status.label}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold tracking-tight text-slate-950">
                  {battery.level}%
                </span>
                <span
                  className="text-xs font-semibold text-slate-500"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Updated {battery.timestamp}
                </span>
              </div>

              <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    battery.charging
                      ? "bg-[#4F46E5]"
                      : battery.level <= 20
                      ? "bg-rose-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${battery.level}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  {battery.charging ? "Time to Full" : "Est. Remaining"}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-950">
                  {battery.charging
                    ? battery.level === 100
                      ? "Fully Charged"
                      : formatSeconds(battery.chargingTime)
                    : formatSeconds(battery.dischargingTime)}
                </p>
              </div>

              <div className="mt-4 rounded-xl bg-[#F8FAFD] p-3 text-xs text-slate-600">
                <span className="font-bold text-slate-800">Session Delta: </span>
                <span
                  className="font-bold"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  {levelDelta > 0 ? `+${levelDelta}%` : `${levelDelta}%`}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* OPTIONAL WINDOWS BATTERY REPORT UPLOADER & WEAR PARSER */}
        <section className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 print:hidden">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Web Wear Analyzer (Optional · Windows)
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-950">
                Upload Windows{" "}
                <code className="text-[#4F46E5]">battery-report.html</code>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Parse exact Design Capacity, Full Charge Capacity, Cycle Count,
                and Battery Wear %—100% locally in your browser.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer rounded-full bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#4F46E5]/20 transition hover:bg-[#4338CA]">
                📄 Upload HTML Report
                <input
                  type="file"
                  accept=".html,.htm,text/html"
                  onChange={handleReportUpload}
                  className="hidden"
                />
              </label>

              {windowsReport && (
                <button
                  type="button"
                  onClick={() => setWindowsReport(null)}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Quick How-To Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFD] px-4 py-3 text-xs text-slate-600">
            <span>
              Open Command Prompt (
              <strong className="text-slate-800">Win + R</strong> →{" "}
              <code className="font-mono font-bold text-slate-800">cmd</code>)
              and run:{" "}
              <code
                className="rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                powercfg /batteryreport
              </code>
            </span>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
            >
              {copiedCmd ? "✓ Copied" : "Copy Command"}
            </button>
          </div>

          {uploadError && (
            <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {uploadError}
            </div>
          )}

          {/* Parsed Hardware Wear Cards */}
          {windowsReport && (
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                  >
                    Design Capacity
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {windowsReport.designCapacityMwh.toLocaleString()} mWh
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                  >
                    Full Charge Cap.
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {windowsReport.fullChargeCapacityMwh.toLocaleString()} mWh
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                  >
                    Cycle Count
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {windowsReport.cycleCount}
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    windowsReport.wearPercent <= 20
                      ? "border-emerald-200 bg-emerald-50/70"
                      : windowsReport.wearPercent <= 40
                      ? "border-amber-200 bg-amber-50/70"
                      : "border-rose-200 bg-rose-50/70"
                  }`}
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-600"
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                  >
                    Battery Wear
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {windowsReport.wearPercent}%{" "}
                    <span className="text-xs font-bold text-slate-600">
                      ({windowsReport.healthPercent}% Health)
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                <span>
                  <strong className="text-slate-700">Battery:</strong>{" "}
                  {windowsReport.batteryName}
                </span>
                <span>
                  <strong className="text-slate-700">Manufacturer:</strong>{" "}
                  {windowsReport.manufacturer}
                </span>
                <span>
                  <strong className="text-slate-700">Chemistry:</strong>{" "}
                  {windowsReport.chemistry}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* STEP 3: PRINTABLE REPORT PREVIEW (LIVE TELEMETRY + WINDOWS WEAR) */}
        {canExportReport && showReportPreview && (
          <section
            id="battery-pdf-report"
            className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-6 print:shadow-none"
          >
            {/* Report Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4F46E5]"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  MindraInfo Hardware Diagnostics
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950">
                  Battery Health Report
                </h2>
              </div>
              <div
                className="text-right text-xs text-slate-500"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                <p>Generated: {new Date().toLocaleString()}</p>
                {scanStartedAt && <p>Scan Started: {scanStartedAt}</p>}
              </div>
            </div>

            {/* Live Telemetry Section */}
            {battery && status && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Current Battery Level
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">
                    {battery.level}% ({status.label})
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Power Adapter Status
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">
                    {battery.charging ? "Plugged In (AC)" : "Unplugged (DC)"}
                  </p>
                </div>
              </div>
            )}

            {/* Parsed Windows Hardware Wear Section */}
            {windowsReport && (
              <div className="mt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Hardware Wear Analysis ({windowsReport.fileName})
                </h3>
                <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <th className="w-1/3 bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                          Design Capacity
                        </th>
                        <td className="px-4 py-2.5 font-bold text-slate-900">
                          {windowsReport.designCapacityMwh.toLocaleString()} mWh
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                          Full Charge Capacity
                        </th>
                        <td className="px-4 py-2.5 font-bold text-slate-900">
                          {windowsReport.fullChargeCapacityMwh.toLocaleString()}{" "}
                          mWh
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                          Battery Health / Wear
                        </th>
                        <td className="px-4 py-2.5 font-bold text-slate-900">
                          {windowsReport.healthPercent}% Health (
                          {windowsReport.wearPercent}% Wear)
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                          Cycle Count
                        </th>
                        <td className="px-4 py-2.5 font-medium text-slate-900">
                          {windowsReport.cycleCount}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                          Battery Model / Chemistry
                        </th>
                        <td className="px-4 py-2.5 font-medium text-slate-900">
                          {windowsReport.batteryName} ({windowsReport.manufacturer}
                          {" · "}
                          {windowsReport.chemistry})
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Device Environment Details */}
            <div className="mt-6">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Device Environment
              </h3>
              <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <th className="w-1/3 bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                        Platform / OS
                      </th>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {deviceInfo.platform}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                        Browser Engine
                      </th>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {deviceInfo.browser}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                        CPU Logical Cores
                      </th>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {deviceInfo.cores}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-[#F8FAFD] px-4 py-2.5 font-bold text-slate-600">
                        Approx. System RAM
                      </th>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {deviceInfo.memory}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Action (Hidden in PDF) */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 print:hidden">
              <p className="text-xs text-slate-500">
                In the print dialog, choose <strong>Save as PDF</strong> to
                download this report.
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full bg-[#4F46E5] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4338CA]"
              >
                Save / Download PDF
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}