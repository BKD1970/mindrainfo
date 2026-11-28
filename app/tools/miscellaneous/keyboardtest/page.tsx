"use client";

import React, { useState, useEffect, useCallback, useRef, memo } from "react";

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================

export type OSLayout = "windows" | "mac";
export type Theme = "dark" | "light";

export interface KeyConfig {
  code: string;
  label: string;
  macLabel?: string;
  widthClass?: string;
  gridClass?: string;
}

interface KeyEventInfo {
  code: string;
  key: string;
  label: string;
}

// ==========================================
// 2. KEYBOARD LAYOUT DEFINITIONS
// ==========================================

const MAIN_LAYOUT: KeyConfig[][] = [
  [
    { code: "Escape", label: "Esc" },
    { code: "F1", label: "F1" },
    { code: "F2", label: "F2" },
    { code: "F3", label: "F3" },
    { code: "F4", label: "F4" },
    { code: "F5", label: "F5" },
    { code: "F6", label: "F6" },
    { code: "F7", label: "F7" },
    { code: "F8", label: "F8" },
    { code: "F9", label: "F9" },
    { code: "F10", label: "F10" },
    { code: "F11", label: "F11" },
    { code: "F12", label: "F12" },
  ],
  [
    { code: "Backquote", label: "` ~" },
    { code: "Digit1", label: "1 !" },
    { code: "Digit2", label: "2 @" },
    { code: "Digit3", label: "3 #" },
    { code: "Digit4", label: "4 $" },
    { code: "Digit5", label: "5 %" },
    { code: "Digit6", label: "6 ^" },
    { code: "Digit7", label: "7 &" },
    { code: "Digit8", label: "8 *" },
    { code: "Digit9", label: "9 (" },
    { code: "Digit0", label: "0 )" },
    { code: "Minus", label: "- _" },
    { code: "Equal", label: "= +" },
    { code: "Backspace", label: "Backspace", widthClass: "w-28" },
  ],
  [
    { code: "Tab", label: "Tab", widthClass: "w-20" },
    { code: "KeyQ", label: "Q" },
    { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" },
    { code: "KeyR", label: "R" },
    { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" },
    { code: "KeyU", label: "U" },
    { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" },
    { code: "KeyP", label: "P" },
    { code: "BracketLeft", label: "[ {" },
    { code: "BracketRight", label: "] }" },
    { code: "Backslash", label: "\\ |", widthClass: "w-20" },
  ],
  [
    { code: "CapsLock", label: "Caps Lock", widthClass: "w-24" },
    { code: "KeyA", label: "A" },
    { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" },
    { code: "KeyF", label: "F" },
    { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" },
    { code: "KeyJ", label: "J" },
    { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" },
    { code: "Semicolon", label: "; :" },
    { code: "Quote", label: "' \"" },
    { code: "Enter", label: "Enter", widthClass: "w-[6.5rem]" },
  ],
  [
    { code: "ShiftLeft", label: "Shift", widthClass: "w-32" },
    { code: "KeyZ", label: "Z" },
    { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" },
    { code: "KeyV", label: "V" },
    { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" },
    { code: "KeyM", label: "M" },
    { code: "Comma", label: ", <" },
    { code: "Period", label: ". >" },
    { code: "Slash", label: "/ ?" },
    { code: "ShiftRight", label: "Shift", widthClass: "w-36" },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", macLabel: "control", widthClass: "w-16" },
    { code: "MetaLeft", label: "Win", macLabel: "command", widthClass: "w-16" },
    { code: "AltLeft", label: "Alt", macLabel: "option", widthClass: "w-16" },
    { code: "Space", label: "Space", widthClass: "w-[22rem]" },
    { code: "AltRight", label: "Alt", macLabel: "option", widthClass: "w-16" },
    { code: "MetaRight", label: "Win", macLabel: "command", widthClass: "w-16" },
    { code: "ContextMenu", label: "Menu", macLabel: "fn", widthClass: "w-16" },
    { code: "ControlRight", label: "Ctrl", macLabel: "control", widthClass: "w-16" },
  ],
];

const NAV_LAYOUT: KeyConfig[][] = [
  [
    { code: "PrintScreen", label: "PrtSc" },
    { code: "ScrollLock", label: "ScrLk" },
    { code: "Pause", label: "Pause" },
  ],
  [
    { code: "Insert", label: "Ins" },
    { code: "Home", label: "Home" },
    { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "Delete", label: "Del" },
    { code: "End", label: "End" },
    { code: "PageDown", label: "PgDn" },
  ],
  [
    { code: "Spacer1", label: "", widthClass: "w-12 opacity-0 pointer-events-none" },
    { code: "ArrowUp", label: "↑" },
    { code: "Spacer2", label: "", widthClass: "w-12 opacity-0 pointer-events-none" },
  ],
  [
    { code: "ArrowLeft", label: "←" },
    { code: "ArrowDown", label: "↓" },
    { code: "ArrowRight", label: "→" },
  ],
];

const NUMPAD_KEYS: KeyConfig[] = [
  { code: "NumLock", label: "Num" },
  { code: "NumpadDivide", label: "/" },
  { code: "NumpadMultiply", label: "*" },
  { code: "NumpadSubtract", label: "-" },
  { code: "Numpad7", label: "7" },
  { code: "Numpad8", label: "8" },
  { code: "Numpad9", label: "9" },
  { code: "NumpadAdd", label: "+", gridClass: "row-span-2 h-full" },
  { code: "Numpad4", label: "4" },
  { code: "Numpad5", label: "5" },
  { code: "Numpad6", label: "6" },
  { code: "Numpad1", label: "1" },
  { code: "Numpad2", label: "2" },
  { code: "Numpad3", label: "3" },
  { code: "NumpadEnter", label: "Ent", gridClass: "row-span-2 h-full" },
  { code: "Numpad0", label: "0", gridClass: "col-span-2 w-full" },
  { code: "NumpadDecimal", label: "." },
];

const ALL_KEYS: KeyConfig[] = [
  ...MAIN_LAYOUT.flat(),
  ...NAV_LAYOUT.flat().filter((k) => !k.code.startsWith("Spacer")),
  ...NUMPAD_KEYS,
];

const KEY_LABEL_MAP = new Map<string, KeyConfig>(
  ALL_KEYS.map((k) => [k.code, k])
);

const TOTAL_TESTABLE_KEYS = ALL_KEYS.length;

// ==========================================
// 3. LIGHTWEIGHT MEMOIZED KEY COMPONENT
// ==========================================

interface KeyProps {
  config: KeyConfig;
  isPressed: boolean;
  isTested: boolean;
  os: OSLayout;
  theme: Theme;
}

const Key = memo(function Key({
  config,
  isPressed,
  isTested,
  os,
  theme,
}: KeyProps) {
  const label = os === "mac" && config.macLabel ? config.macLabel : config.label;
  const sizeClass = config.gridClass
    ? config.gridClass
    : `${config.widthClass || "w-12"} h-12`;

  let stateClass = "";

  if (isPressed) {
    stateClass =
      "bg-cyan-500 text-white border-cyan-400 translate-y-[3px] shadow-none ring-2 ring-cyan-400/50";
  } else if (isTested) {
    stateClass =
      theme === "dark"
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_3px_0_0_rgba(16,185,129,0.45)]"
        : "bg-emerald-100 text-emerald-800 border-emerald-400 shadow-[0_3px_0_0_rgba(52,211,153,0.7)]";
  } else {
    stateClass =
      theme === "dark"
        ? "bg-slate-800 text-slate-300 border-slate-700 shadow-[0_3px_0_0_rgba(15,23,42,1)]"
        : "bg-white text-slate-700 border-slate-300 shadow-[0_3px_0_0_rgba(203,213,225,1)]";
  }

  return (
    <div
      className={`
        relative flex items-center justify-center rounded-lg border text-xs font-semibold select-none
        transition-transform duration-75 will-change-transform
        ${sizeClass} ${stateClass}
      `}
    >
      <span className="truncate px-1">{label}</span>
      {isTested && !isPressed && (
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
      )}
    </div>
  );
});

// ==========================================
// 4. MAIN KEYBOARD & TOUCHPAD TESTER
// ==========================================

export default function KeyboardTester() {
  const [osLayout, setOsLayout] = useState<OSLayout>("windows");
  const [theme, setTheme] = useState<Theme>("dark");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Keyboard state
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set());
  const [testedKeys, setTestedKeys] = useState<Set<string>>(() => new Set());
  const [lastKey, setLastKey] = useState<KeyEventInfo | null>(null);
  const [recentKeys, setRecentKeys] = useState<string[]>([]);

  // Touchpad / Mouse click state
  const [leftMousePressed, setLeftMousePressed] = useState(false);
  const [rightMousePressed, setRightMousePressed] = useState(false);
  const [leftClickCount, setLeftClickCount] = useState(0);
  const [rightClickCount, setRightClickCount] = useState(0);

  // Reusable Web Audio API context for mechanical switch clicks
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playMechanicalClick = useCallback(
    (pitch: "key" | "space" | "mouse" = "key") => {
      if (!soundEnabled || typeof window === "undefined") return;

      try {
        if (!audioCtxRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          if (!AudioCtx) return;
          audioCtxRef.current = new AudioCtx();
        }

        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume();
        }

        const now = ctx.currentTime;

        // 1. Crisp switch click (short high-frequency burst)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";

        const startFreq =
          pitch === "space" ? 190 : pitch === "mouse" ? 520 : 340;
        const endFreq = pitch === "space" ? 65 : pitch === "mouse" ? 140 : 95;

        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.028);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.035);
      } catch {
        // Ignore audio errors if blocked by browser policy
      }
    },
    [soundEnabled]
  );

  const getDisplayName = useCallback(
    (code: string, fallbackKey?: string) => {
      const cfg = KEY_LABEL_MAP.get(code);
      if (cfg) {
        return osLayout === "mac" && cfg.macLabel ? cfg.macLabel : cfg.label;
      }
      return fallbackKey || code;
    },
    [osLayout]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const code = e.code;

      if (!e.repeat) {
        playMechanicalClick(code === "Space" ? "space" : "key");

        const label = getDisplayName(code, e.key);

        setPressedKeys((prev) => {
          if (prev.has(code)) return prev;
          const next = new Set(prev);
          next.add(code);
          return next;
        });

        setTestedKeys((prev) => {
          if (prev.has(code)) return prev;
          const next = new Set(prev);
          next.add(code);
          return next;
        });

        setLastKey({ code, key: e.key === " " ? "Space" : e.key, label });
        setRecentKeys((prev) => [label, ...prev].slice(0, 10));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const code = e.code;
      setPressedKeys((prev) => {
        if (!prev.has(code)) return prev;
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
    };

    const handleBlur = () => {
      setPressedKeys(new Set());
      setLeftMousePressed(false);
      setRightMousePressed(false);
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("keyup", handleKeyUp, { passive: false });
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [getDisplayName, playMechanicalClick]);

  // Touchpad / Mouse Click Handlers
  const handleMousePadDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (e.button === 0) {
      setLeftMousePressed(true);
      setLeftClickCount((c) => c + 1);
      setLastKey({ code: "MouseLeft", key: "Left Click", label: "Left Click" });
      setRecentKeys((prev) => ["L-Click", ...prev].slice(0, 10));
      playMechanicalClick("mouse");
    } else if (e.button === 2) {
      setRightMousePressed(true);
      setRightClickCount((c) => c + 1);
      setLastKey({
        code: "MouseRight",
        key: "Right Click",
        label: "Right Click",
      });
      setRecentKeys((prev) => ["R-Click", ...prev].slice(0, 10));
      playMechanicalClick("mouse");
    }
  };

  const handleMousePadUp = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (e.button === 0) setLeftMousePressed(false);
    if (e.button === 2) setRightMousePressed(false);
  };

  const handleReset = useCallback(() => {
    setPressedKeys(new Set());
    setTestedKeys(new Set());
    setLastKey(null);
    setRecentKeys([]);
    setLeftMousePressed(false);
    setRightMousePressed(false);
    setLeftClickCount(0);
    setRightClickCount(0);
  }, []);

  const activeKeyList = Array.from(pressedKeys);
  const testedCount = Array.from(testedKeys).filter((c) =>
    KEY_LABEL_MAP.has(c)
  ).length;

  return (
    <div
      className={`min-h-screen font-sans overflow-x-hidden transition-colors duration-200 flex flex-col items-center py-8 px-4 ${
        theme === "dark"
          ? "bg-[#0f172a] text-slate-200"
          : "bg-slate-100 text-slate-800"
      }`}
    >
      {/* Header & Controls */}
      <div className="mb-6 flex flex-col items-center gap-4 text-center max-w-4xl w-full">
        <h1
          className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
            theme === "dark" ? "text-white" : "text-slate-900"
          }`}
        >
          Keyboard &amp; Touchpad Tester
        </h1>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* OS Toggle */}
          <div
            className={`flex items-center gap-1 p-1 rounded-full border ${
              theme === "dark"
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <button
              type="button"
              onClick={() => setOsLayout("windows")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                osLayout === "windows"
                  ? "bg-cyan-500 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Windows
            </button>
            <button
              type="button"
              onClick={() => setOsLayout("mac")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                osLayout === "mac"
                  ? "bg-purple-500 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              MacBook
            </button>
          </div>

          {/* Theme Toggle */}
          <div
            className={`flex items-center gap-1 p-1 rounded-full border ${
              theme === "dark"
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                theme === "dark"
                  ? "bg-slate-700 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Dark
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                theme === "light"
                  ? "bg-slate-200 text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Light
            </button>
          </div>

          {/* Mechanical Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
              soundEnabled
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
                : theme === "dark"
                ? "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                : "bg-white text-slate-500 border-slate-300 hover:text-slate-900"
            }`}
          >
            {soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF"}
          </button>

          {/* Reset Test Button */}
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-colors"
          >
            Reset Test
          </button>
        </div>

        {/* Real-Time Pressed Key Preview Panel */}
        <div
          className={`w-full max-w-5xl rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-left ${
            theme === "dark"
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          {/* Currently Pressed Keys */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Currently Pressing ({activeKeyList.length})
            </p>
            <div className="flex flex-wrap gap-1.5 min-h-[28px] items-center">
              {activeKeyList.length > 0 ? (
                activeKeyList.map((code) => (
                  <span
                    key={code}
                    className="px-2.5 py-1 rounded-md bg-cyan-500 text-white text-xs font-bold"
                  >
                    {getDisplayName(code)}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">
                  Press any key or touchpad button...
                </span>
              )}
            </div>
          </div>

          {/* Last Key Details */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Last Input Detected
            </p>
            {lastKey ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  {lastKey.label}
                </span>
                <span className="text-slate-400 font-mono">
                  code:{" "}
                  <strong
                    className={
                      theme === "dark" ? "text-white" : "text-slate-900"
                    }
                  >
                    {lastKey.code}
                  </strong>
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-500">
                Waiting for input...
              </span>
            )}
          </div>

          {/* Test Progress & Recent History */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Keys Tested
              </p>
              <span className="text-xs font-bold text-emerald-400">
                {testedCount} / {TOTAL_TESTABLE_KEYS}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 min-h-[24px]">
              {recentKeys.map((k, idx) => (
                <span
                  key={`${k}-${idx}`}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                    theme === "dark"
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Visual State Legend */}
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-3.5 w-3.5 rounded border ${
                theme === "dark"
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white border-slate-300"
              }`}
            />
            <span className="text-slate-400">Not Pressed</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded bg-cyan-500" />
            <span className="text-slate-400">Pressing Now</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded bg-emerald-500/30 border border-emerald-500" />
            <span className="text-slate-400">Tested &amp; Working</span>
          </div>
        </div>
      </div>

      {/* Full-Size Keyboard */}
      <div
        className={`flex gap-5 p-5 rounded-2xl shadow-xl w-full max-w-[1280px] mx-auto overflow-x-auto border ${
          theme === "dark"
            ? "bg-slate-900 border-slate-800"
            : "bg-slate-200 border-slate-300"
        }`}
      >
        {/* Main Block */}
        <div className="flex flex-col gap-2 min-w-max">
          {MAIN_LAYOUT.map((row, i) => (
            <div key={`main-${i}`} className="flex gap-2">
              {row.map((keyConfig) => (
                <Key
                  key={keyConfig.code}
                  config={keyConfig}
                  isPressed={pressedKeys.has(keyConfig.code)}
                  isTested={testedKeys.has(keyConfig.code)}
                  os={osLayout}
                  theme={theme}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Navigation Cluster */}
        <div className="flex flex-col gap-2 min-w-max">
          {NAV_LAYOUT.map((row, i) => (
            <div
              key={`nav-${i}`}
              className={`flex gap-2 ${i === 1 || i === 3 ? "mt-2" : ""}`}
            >
              {row.map((keyConfig) => (
                <Key
                  key={keyConfig.code}
                  config={keyConfig}
                  isPressed={pressedKeys.has(keyConfig.code)}
                  isTested={testedKeys.has(keyConfig.code)}
                  os={osLayout}
                  theme={theme}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Numpad Cluster */}
        <div className="grid grid-cols-4 gap-2 min-w-max self-end">
          {NUMPAD_KEYS.map((keyConfig) => (
            <Key
              key={keyConfig.code}
              config={keyConfig}
              isPressed={pressedKeys.has(keyConfig.code)}
              isTested={testedKeys.has(keyConfig.code)}
              os={osLayout}
              theme={theme}
            />
          ))}
        </div>
      </div>

      {/* Laptop Touchpad / Mouse Left & Right Click Tester */}
      <div className="mt-6 w-full max-w-md">
        <p className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Touchpad &amp; Mouse Click Test (Left &amp; Right)
        </p>

        <div
          className={`grid grid-cols-2 gap-2 p-2 rounded-2xl border shadow-lg ${
            theme === "dark"
              ? "bg-slate-900 border-slate-800"
              : "bg-slate-200 border-slate-300"
          }`}
        >
          {/* Left Click Button */}
          <button
            type="button"
            onMouseDown={handleMousePadDown}
            onMouseUp={handleMousePadUp}
            onMouseLeave={() => setLeftMousePressed(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative flex flex-col items-center justify-center h-24 rounded-xl border font-semibold select-none transition-transform duration-75 ${
              leftMousePressed
                ? "bg-cyan-500 text-white border-cyan-400 translate-y-[3px] shadow-none ring-2 ring-cyan-400/50"
                : leftClickCount > 0
                ? theme === "dark"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_3px_0_0_rgba(16,185,129,0.45)]"
                  : "bg-emerald-100 text-emerald-800 border-emerald-400 shadow-[0_3px_0_0_rgba(52,211,153,0.7)]"
                : theme === "dark"
                ? "bg-slate-800 text-slate-300 border-slate-700 shadow-[0_3px_0_0_rgba(15,23,42,1)]"
                : "bg-white text-slate-700 border-slate-300 shadow-[0_3px_0_0_rgba(203,213,225,1)]"
            }`}
          >
            <span className="text-sm font-bold">Left Click</span>
            <span className="mt-1 text-[11px] opacity-80">
              {leftMousePressed
                ? "Pressing..."
                : leftClickCount > 0
                ? `Working (${leftClickCount})`
                : "Click to test"}
            </span>
            {leftClickCount > 0 && !leftMousePressed && (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-emerald-400" />
            )}
          </button>

          {/* Right Click Button */}
          <button
            type="button"
            onMouseDown={handleMousePadDown}
            onMouseUp={handleMousePadUp}
            onMouseLeave={() => setRightMousePressed(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative flex flex-col items-center justify-center h-24 rounded-xl border font-semibold select-none transition-transform duration-75 ${
              rightMousePressed
                ? "bg-cyan-500 text-white border-cyan-400 translate-y-[3px] shadow-none ring-2 ring-cyan-400/50"
                : rightClickCount > 0
                ? theme === "dark"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_3px_0_0_rgba(16,185,129,0.45)]"
                  : "bg-emerald-100 text-emerald-800 border-emerald-400 shadow-[0_3px_0_0_rgba(52,211,153,0.7)]"
                : theme === "dark"
                ? "bg-slate-800 text-slate-300 border-slate-700 shadow-[0_3px_0_0_rgba(15,23,42,1)]"
                : "bg-white text-slate-700 border-slate-300 shadow-[0_3px_0_0_rgba(203,213,225,1)]"
            }`}
          >
            <span className="text-sm font-bold">Right Click</span>
            <span className="mt-1 text-[11px] opacity-80">
              {rightMousePressed
                ? "Pressing..."
                : rightClickCount > 0
                ? `Working (${rightClickCount})`
                : "Right-click to test"}
            </span>
            {rightClickCount > 0 && !rightMousePressed && (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}