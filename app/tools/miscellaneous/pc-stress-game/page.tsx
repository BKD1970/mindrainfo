"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

// ==========================================
// 1. TYPES & WORKLOAD PRESETS
// ==========================================

type PresetKey = "esports" | "aaa" | "extreme";
type CameraMode = "chase" | "hood" | "drone";

interface PresetConfig {
  label: string;
  subtitle: string;
  buildings: number;
  trees: number;
  trafficCount: number;
  pixelRatioCap: number;
  shadows: boolean;
  cpuThreadRatio: number;
  ramAllocMb: number;
  diskStreamMb: number;
}

interface TelemetryState {
  fps: number;
  avgFps: number;
  low1PctFps: number;
  frameTimeMs: number;
  lagSpikes: number;
  severeFreezes: number;
  cpuWorkersActive: number;
  cpuOpsPerSec: number;
  mainThreadLagMs: number;
  ramAllocatedMb: number;
  jsHeapUsedMb: number | null;
  diskWriteMbps: number;
  diskReadMbps: number;
  diskLatencyMs: number;
  elapsedSec: number;
}

interface CarHudState {
  speedKmh: number;
  rpm: number;
  gear: string;
  nitro: number;
  drifting: boolean;
  braking: boolean;
  distanceKm: number;
}

interface LagLogEntry {
  timeSec: number;
  frameMs: number;
  causeHint: string;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

const PRESETS: Record<PresetKey, PresetConfig> = {
  esports: {
    label: "Street Cruise (Light)",
    subtitle: "High FPS · No extra RAM/Disk stress",
    buildings: 120,
    trees: 140,
    trafficCount: 6,
    pixelRatioCap: 1,
    shadows: false,
    cpuThreadRatio: 0,
    ramAllocMb: 0,
    diskStreamMb: 0,
  },
  aaa: {
    label: "AAA Ultra (Heavy)",
    subtitle: "Dynamic Shadows · 50% CPU · 256 MB RAM · SSD Stream",
    buildings: 520,
    trees: 600,
    trafficCount: 14,
    pixelRatioCap: 1.5,
    shadows: true,
    cpuThreadRatio: 0.5,
    ramAllocMb: 256,
    diskStreamMb: 16,
  },
  extreme: {
    label: "4K Extreme Stress",
    subtitle: "Ultra Dense City · 100% CPU · 512 MB RAM · Heavy Disk I/O",
    buildings: 1200,
    trees: 1400,
    trafficCount: 22,
    pixelRatioCap: 2,
    shadows: true,
    cpuThreadRatio: 1.0,
    ramAllocMb: 512,
    diskStreamMb: 32,
  },
};

const INITIAL_TELEMETRY: TelemetryState = {
  fps: 0,
  avgFps: 0,
  low1PctFps: 0,
  frameTimeMs: 0,
  lagSpikes: 0,
  severeFreezes: 0,
  cpuWorkersActive: 0,
  cpuOpsPerSec: 0,
  mainThreadLagMs: 0,
  ramAllocatedMb: 0,
  jsHeapUsedMb: null,
  diskWriteMbps: 0,
  diskReadMbps: 0,
  diskLatencyMs: 0,
  elapsedSec: 0,
};

const INITIAL_CAR_HUD: CarHudState = {
  speedKmh: 0,
  rpm: 900,
  gear: "N",
  nitro: 100,
  drifting: false,
  braking: false,
  distanceKm: 0,
};

const CPU_WORKER_CODE = `
  let running = true;
  self.onmessage = (e) => { if (e.data === 'stop') running = false; };
  function burn() {
    if (!running) return;
    const start = performance.now();
    let ops = 0;
    let acc = 0;
    while (performance.now() - start < 80) {
      for (let i = 0; i < 4000; i++) {
        acc += Math.sqrt(i * 1.12345) * Math.sin(i);
      }
      ops += 4000;
    }
    self.postMessage({ ops, acc });
    setTimeout(burn, 15);
  }
  burn();
`;

function getPerformanceVerdict(t: TelemetryState, preset: PresetKey) {
  if (t.elapsedSec < 3) {
    return {
      title: "COLLECTING TELEMETRY...",
      tone: "indigo" as const,
      summary:
        "Drive around the city for at least 10 seconds to measure accurate 1% Low FPS, CPU saturation, and SSD/HDD streaming.",
    };
  }
  if (t.avgFps >= 55 && t.low1PctFps >= 40 && t.severeFreezes === 0) {
    return {
      title: "PRO-GRADE — READY FOR HEAVY GAMING & 4K EDITING",
      tone: "emerald" as const,
      summary: `Smooth frame pacing (${t.avgFps} AVG FPS / ${t.low1PctFps} 1% Low) under ${PRESETS[preset].label} with zero severe freezes.`,
    };
  }
  if (t.mainThreadLagMs > 28 || t.severeFreezes >= 3) {
    return {
      title: "CPU / MAIN-THREAD STUTTER BOTTLENECK",
      tone: "rose" as const,
      summary: `Logged ${t.lagSpikes} lag spikes (${t.severeFreezes} freezes > 65ms) and ${t.mainThreadLagMs}ms main-thread jitter under heavy thread load.`,
    };
  }
  if (t.diskWriteMbps > 0 && t.diskWriteMbps < 80) {
    return {
      title: "STORAGE STREAMING BOTTLENECK (HDD / SLOW SSD)",
      tone: "amber" as const,
      summary: `Sequential disk streaming averaged ${t.diskWriteMbps} MB/s write. Open-world games and 4K timelines may stutter during asset loads.`,
    };
  }
  return {
    title: "GPU-BOUND UNDER HEAVY 3D CITY LOAD",
    tone: "amber" as const,
    summary: `Averaged ${t.avgFps} FPS (1% Low: ${t.low1PctFps} FPS). Lowering shadows or switching to Street Cruise preset will improve frame pacing.`,
  };
}

// ==========================================
// 2. MAIN COMPONENT
// ==========================================

export default function RealCarStressGamePage() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const frametimeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [preset, setPreset] = useState<PresetKey>("aaa");
  const [isRunning, setIsRunning] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>("chase");
  const [isNight, setIsNight] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [carHud, setCarHud] = useState<CarHudState>(INITIAL_CAR_HUD);
  const [lagLog, setLagLog] = useState<LagLogEntry[]>([]);
  const [hardwareMeta, setHardwareMeta] = useState({
    cores: 4,
    memoryGb: "Unknown",
    gpuRenderer: "Detecting WebGL GPU...",
  });

  // Mutable refs for real-time loops
  const cameraModeRef = useRef<CameraMode>("chase");
  const isNightRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineGainRef = useRef<GainNode | null>(null);

  const workersRef = useRef<Worker[]>([]);
  const ramBuffersRef = useRef<Uint8Array[]>([]);
  const diskLoopActiveRef = useRef(false);
  const frameTimesRef = useRef<number[]>([]);
  const lagSpikesRef = useRef(0);
  const severeFreezesRef = useRef(0);
  const lagLogRef = useRef<LagLogEntry[]>([]);
  const cpuOpsBucketRef = useRef(0);
  const mainThreadLagRef = useRef(0);
  const diskMetricsRef = useRef({ writeMbps: 0, readMbps: 0, latencyMs: 0 });

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    isNightRef.current = isNight;
  }, [isNight]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    if (engineGainRef.current && audioCtxRef.current) {
      engineGainRef.current.gain.setTargetAtTime(
        soundEnabled ? 0.045 : 0,
        audioCtxRef.current.currentTime,
        0.08
      );
    }
  }, [soundEnabled]);

  // Probe hardware once
  useEffect(() => {
    if (typeof window === "undefined") return;
    const nav = navigator as Navigator & { deviceMemory?: number };
    let gpuName = "Standard WebGL GPU";
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (gl && "getExtension" in gl) {
        const webgl = gl as WebGLRenderingContext;
        const dbg = webgl.getExtension("WEBGL_debug_renderer_info");
        if (dbg) {
          gpuName = webgl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || gpuName;
        }
      }
    } catch {
      // Ignore probe errors
    }
    setHardwareMeta({
      cores: nav.hardwareConcurrency || 4,
      memoryGb: nav.deviceMemory ? `${nav.deviceMemory} GB (Approx)` : "N/A",
      gpuRenderer: gpuName,
    });
  }, []);

  const stopStressEngines = useCallback(async () => {
    workersRef.current.forEach((w) => {
      w.postMessage("stop");
      w.terminate();
    });
    workersRef.current = [];
    cpuOpsBucketRef.current = 0;
    ramBuffersRef.current = [];
    diskLoopActiveRef.current = false;

    if (engineOscRef.current) {
      try {
        engineOscRef.current.stop();
      } catch {
        // Already stopped
      }
      engineOscRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    try {
      if (navigator.storage?.getDirectory) {
        const root = await navigator.storage.getDirectory();
        await root.removeEntry("mindrainfo_drive_stream.bin").catch(() => {});
      }
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  const startStressEngines = useCallback((cfg: PresetConfig) => {
    // 1. CPU Multi-Core Workers
    const maxThreads = navigator.hardwareConcurrency || 4;
    const targetWorkers = Math.round(maxThreads * cfg.cpuThreadRatio);
    if (targetWorkers > 0) {
      const blob = new Blob([CPU_WORKER_CODE], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      for (let i = 0; i < targetWorkers; i++) {
        const worker = new Worker(url);
        worker.onmessage = (e) => {
          cpuOpsBucketRef.current += e.data?.ops || 0;
        };
        workersRef.current.push(worker);
      }
      URL.revokeObjectURL(url);
    }

    // 2. Real RAM Buffers
    const buffers: Uint8Array[] = [];
    const chunkSize = 32 * 1024 * 1024;
    const chunks = Math.floor(cfg.ramAllocMb / 32);
    try {
      for (let i = 0; i < chunks; i++) {
        const arr = new Uint8Array(chunkSize);
        for (let p = 0; p < arr.length; p += 4096) arr[p] = (p + i) & 255;
        buffers.push(arr);
      }
    } catch {
      // Browser memory cap reached
    }
    ramBuffersRef.current = buffers;

    // 3. OPFS Storage Streaming
    if (cfg.diskStreamMb > 0) {
      diskLoopActiveRef.current = true;
      const runDiskCycle = async () => {
        if (!navigator.storage?.getDirectory) return;
        const payload = new Uint8Array(cfg.diskStreamMb * 1024 * 1024);
        for (let i = 0; i < payload.length; i += 4096) payload[i] = i & 255;

        while (diskLoopActiveRef.current) {
          try {
            const root = await navigator.storage.getDirectory();
            const fh = await root.getFileHandle("mindrainfo_drive_stream.bin", {
              create: true,
            });

            const t0 = performance.now();
            const w = await fh.createWritable();
            await w.write(payload);
            await w.close();
            const writeMs = Math.max(1, performance.now() - t0);

            const t1 = performance.now();
            const f = await fh.getFile();
            await f.arrayBuffer();
            const readMs = Math.max(1, performance.now() - t1);

            diskMetricsRef.current = {
              writeMbps:
                Math.round((cfg.diskStreamMb / (writeMs / 1000)) * 10) / 10,
              readMbps:
                Math.round((cfg.diskStreamMb / (readMs / 1000)) * 10) / 10,
              latencyMs: Math.round(writeMs + readMs),
            };
          } catch {
            break;
          }
          await new Promise((r) => setTimeout(r, 900));
        }
      };
      runDiskCycle();
    } else {
      diskMetricsRef.current = { writeMbps: 0, readMbps: 0, latencyMs: 0 };
    }
  }, []);

  // ==========================================
  // 3. THREE.JS OPEN-WORLD CAR SIMULATOR
  // ==========================================
  useEffect(() => {
    if (!isRunning || !mountRef.current) return;

    const container = mountRef.current;
    const cfg = PRESETS[preset];

    frameTimesRef.current = [];
    lagSpikesRef.current = 0;
    severeFreezesRef.current = 0;
    lagLogRef.current = [];
    setLagLog([]);
    setCarHud(INITIAL_CAR_HUD);

    startStressEngines(cfg);

    // Synthesized Engine Sound (Web Audio API)
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 55;
      filter.type = "lowpass";
      filter.frequency.value = 260;
      gain.gain.value = soundEnabledRef.current ? 0.045 : 0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      engineOscRef.current = osc;
      engineGainRef.current = gain;
    } catch {
      // Ignore if audio blocked
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93c5fd);
    scene.fog = new THREE.FogExp2(0x93c5fd, 0.0038);

    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 450);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, cfg.pixelRatioCap)
    );
    renderer.shadowMap.enabled = cfg.shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // --- LIGHTING (DYNAMIC DAY / NIGHT) ---
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    sunLight.position.set(80, 120, 60);
    if (cfg.shadows) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.left = -120;
      sunLight.shadow.camera.right = 120;
      sunLight.shadow.camera.top = 120;
      sunLight.shadow.camera.bottom = -120;
    }
    scene.add(sunLight);

    // --- OPEN-WORLD CITY GROUND & ROAD GRID ---
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = cfg.shadows;
    scene.add(ground);

    // Build crisp asphalt road grid (every 60m)
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
      metalness: 0.1,
    });
    const roadCoords = [-180, -120, -60, 0, 60, 120, 180];
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    for (const c of roadCoords) {
      const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(16, 420), roadMat);
      roadNS.rotation.x = -Math.PI / 2;
      roadNS.position.set(c, 0.03, 0);
      roadNS.receiveShadow = cfg.shadows;
      scene.add(roadNS);

      const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(420, 16), roadMat);
      roadEW.rotation.x = -Math.PI / 2;
      roadEW.position.set(0, 0.035, c);
      roadEW.receiveShadow = cfg.shadows;
      scene.add(roadEW);

      // Center yellow dashes
      for (let d = -190; d <= 190; d += 14) {
        const dashNS = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 5), lineMat);
        dashNS.rotation.x = -Math.PI / 2;
        dashNS.position.set(c, 0.045, d);
        scene.add(dashNS);

        const dashEW = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.25), lineMat);
        dashEW.rotation.x = -Math.PI / 2;
        dashEW.position.set(d, 0.045, c);
        scene.add(dashEW);
      }
    }

    // Helper: check if (x, z) is on a road so buildings don't block streets
    const isNearRoad = (x: number, z: number, margin: number) =>
      roadCoords.some(
        (c) => Math.abs(x - c) < margin || Math.abs(z - c) < margin
      );

    // --- INSTANCED CITY BUILDINGS (HEAVY GPU STRESS) ---
    const bGeo = new THREE.BoxGeometry(1, 1, 1);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.5,
      metalness: 0.35,
    });
    const cityMesh = new THREE.InstancedMesh(bGeo, bMat, cfg.buildings);
    cityMesh.castShadow = cfg.shadows;
    cityMesh.receiveShadow = cfg.shadows;

    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    const buildingPalette = [0x334155, 0x475569, 0x64748b, 0x1e293b, 0x3b4d6b];
    const buildingColliders: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];

    let placed = 0;
    let attempts = 0;
    while (placed < cfg.buildings && attempts < cfg.buildings * 6) {
      attempts++;
      const x = (Math.random() - 0.5) * 400;
      const z = (Math.random() - 0.5) * 400;
      if (isNearRoad(x, z, 12.5)) continue;

      const sx = 6 + Math.random() * 10;
      const sy = 10 + Math.random() * 44;
      const sz = 6 + Math.random() * 10;

      dummy.position.set(x, sy / 2, z);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      cityMesh.setMatrixAt(placed, dummy.matrix);
      colorTmp.setHex(buildingPalette[placed % buildingPalette.length]);
      cityMesh.setColorAt(placed, colorTmp);

      if (buildingColliders.length < 300) {
        buildingColliders.push({
          minX: x - sx / 2 - 1.2,
          maxX: x + sx / 2 + 1.2,
          minZ: z - sz / 2 - 1.2,
          maxZ: z + sz / 2 + 1.2,
        });
      }
      placed++;
    }
    cityMesh.count = placed;
    scene.add(cityMesh);

    // --- INSTANCED TREES ---
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.38, 2.6, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const leavesGeo = new THREE.ConeGeometry(1.8, 4.4, 7);
    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x166534 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, cfg.trees);
    const leaves = new THREE.InstancedMesh(leavesGeo, leavesMat, cfg.trees);
    trunks.castShadow = cfg.shadows;
    leaves.castShadow = cfg.shadows;

    let tPlaced = 0;
    for (let i = 0; i < cfg.trees * 3 && tPlaced < cfg.trees; i++) {
      const x = (Math.random() - 0.5) * 400;
      const z = (Math.random() - 0.5) * 400;
      if (isNearRoad(x, z, 10)) continue;
      dummy.position.set(x, 1.3, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunks.setMatrixAt(tPlaced, dummy.matrix);
      dummy.position.set(x, 4.1, z);
      dummy.updateMatrix();
      leaves.setMatrixAt(tPlaced, dummy.matrix);
      tPlaced++;
    }
    trunks.count = tPlaced;
    leaves.count = tPlaced;
    scene.add(trunks, leaves);

    // --- DETAILED 3D SPORTS CAR WITH ROTATING WHEELS ---
    const carRoot = new THREE.Group();
    const carBodyGroup = new THREE.Group();
    carRoot.add(carBodyGroup);

    const paintMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      roughness: 0.22,
      metalness: 0.8,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.7,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.9,
    });

    // Lower chassis
    const lowerBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.58, 4.6),
      paintMat
    );
    lowerBody.position.y = 0.62;
    lowerBody.castShadow = cfg.shadows;
    carBodyGroup.add(lowerBody);

    // Cabin + Windshield
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.54, 2.25),
      glassMat
    );
    cabin.position.set(0, 1.12, 0.15);
    cabin.castShadow = cfg.shadows;
    carBodyGroup.add(cabin);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.08, 1.5),
      paintMat
    );
    roof.position.set(0, 1.4, 0.2);
    carBodyGroup.add(roof);

    // Rear Spoiler
    const spoilerWing = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.08, 0.38),
      darkTrimMat
    );
    spoilerWing.position.set(0, 1.18, 2.08);
    carBodyGroup.add(spoilerWing);

    // Headlights & Dynamic Brake Lights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.08), headMat);
    hlL.position.set(-0.72, 0.68, -2.31);
    const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.08), headMat);
    hlR.position.set(0.72, 0.68, -2.31);
    carBodyGroup.add(hlL, hlR);

    const brakeMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
    const blL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.08), brakeMat);
    blL.position.set(-0.68, 0.7, 2.31);
    const blR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.08), brakeMat);
    blR.position.set(0.68, 0.7, 2.31);
    carBodyGroup.add(blL, blR);

    // Headlight SpotLight
    const headSpot = new THREE.SpotLight(0xe0f2fe, 0, 75, Math.PI / 4.5, 0.5);
    headSpot.position.set(0, 0.9, -2.2);
    headSpot.target.position.set(0, 0, -35);
    carBodyGroup.add(headSpot, headSpot.target);

    // 4 Wheels (Front wheels pivot for steering, all 4 spin)
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.85,
    });

    const wheelPositions: [number, number, number, boolean][] = [
      [-1.08, 0.38, -1.42, true],
      [1.08, 0.38, -1.42, true],
      [-1.08, 0.38, 1.42, false],
      [1.08, 0.38, 1.42, false],
    ];
    const frontWheelPivots: THREE.Group[] = [];
    const wheelMeshes: THREE.Mesh[] = [];

    for (const [wx, wy, wz, isFront] of wheelPositions) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wy, wz);
      const wMesh = new THREE.Mesh(wheelGeo, wheelMat);
      wMesh.castShadow = cfg.shadows;
      pivot.add(wMesh);
      carRoot.add(pivot);
      wheelMeshes.push(wMesh);
      if (isFront) frontWheelPivots.push(pivot);
    }

    carRoot.position.set(0, 0, 0);
    scene.add(carRoot);

    // --- MOVING AI TRAFFIC CARS ---
    interface TrafficCar {
      mesh: THREE.Mesh;
      axis: "x" | "z";
      dir: number;
      speed: number;
    }
    const traffic: TrafficCar[] = [];
    const trafficGeo = new THREE.BoxGeometry(2.0, 1.15, 4.3);
    const tColors = [0xf59e0b, 0x10b981, 0xef4444, 0x38bdf8, 0xe2e8f0];

    for (let i = 0; i < cfg.trafficCount; i++) {
      const axis = i % 2 === 0 ? "z" : "x";
      const lane = roadCoords[i % roadCoords.length];
      const dir = i % 4 < 2 ? 1 : -1;
      const offset = dir * 3.8;
      const tMesh = new THREE.Mesh(
        trafficGeo,
        new THREE.MeshStandardMaterial({
          color: tColors[i % tColors.length],
          roughness: 0.35,
          metalness: 0.6,
        })
      );
      tMesh.castShadow = cfg.shadows;
      if (axis === "z") {
        tMesh.position.set(lane + offset, 0.62, (Math.random() - 0.5) * 340);
      } else {
        tMesh.rotation.y = Math.PI / 2;
        tMesh.position.set((Math.random() - 0.5) * 340, 0.62, lane + offset);
      }
      scene.add(tMesh);
      traffic.push({
        mesh: tMesh,
        axis,
        dir,
        speed: 10 + Math.random() * 10,
      });
    }

    // --- KEYBOARD CONTROLS ---
    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
      keys[e.code] = true;
      if (e.code === "KeyC") {
        setCameraMode((prev) =>
          prev === "chase" ? "hood" : prev === "hood" ? "drone" : "chase"
        );
      }
      if (e.code === "KeyN") {
        setIsNight((prev) => !prev);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // Event-loop jitter monitor
    let lastTimerCheck = performance.now();
    const jitterInterval = window.setInterval(() => {
      const now = performance.now();
      mainThreadLagRef.current =
        Math.round(Math.max(0, now - lastTimerCheck - 100) * 10) / 10;
      lastTimerCheck = now;
    }, 100);

    // --- CAR PHYSICS STATE (STARTS AT 0 KM/H!) ---
    let speed = 0; // m/s
    let heading = 0; // radians
    let steerAngle = 0;
    let nitro = 100;
    let totalDistanceM = 0;

    let animId = 0;
    let lastFrameTime = performance.now();
    const startTime = lastFrameTime;
    let lastUiSync = startTime;
    const recentFrameGraph: number[] = [];

    const drawFrametimeGraph = () => {
      const canvas = frametimeCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
      ctx.fillRect(0, 0, w, h);

      const y60 = h - (16.6 / 55) * h;
      ctx.strokeStyle = "rgba(52, 211, 153, 0.4)";
      ctx.beginPath();
      ctx.moveTo(0, y60);
      ctx.lineTo(w, y60);
      ctx.stroke();

      ctx.beginPath();
      const step = w / 90;
      recentFrameGraph.forEach((ms, idx) => {
        const x = idx * step;
        const y = h - (Math.min(55, ms) / 55) * h;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dtMs = Math.max(1, now - lastFrameTime);
      const dt = Math.min(dtMs / 1000, 0.06);
      lastFrameTime = now;

      // Record Frame Timing & Lag Spikes
      frameTimesRef.current.push(dtMs);
      if (frameTimesRef.current.length > 3600) frameTimesRef.current.shift();
      recentFrameGraph.push(dtMs);
      if (recentFrameGraph.length > 90) recentFrameGraph.shift();

      if (dtMs > 33.4) {
        lagSpikesRef.current += 1;
        if (dtMs > 65) severeFreezesRef.current += 1;
        if (lagLogRef.current.length < 40) {
          lagLogRef.current.unshift({
            timeSec: Math.round(((now - startTime) / 1000) * 10) / 10,
            frameMs: Math.round(dtMs * 10) / 10,
            causeHint:
              mainThreadLagRef.current > 20
                ? "CPU / Main-Thread Spike"
                : dtMs > 65
                ? "GC / Severe Frame Freeze"
                : "GPU Shadow / City Draw Drop",
          });
        }
      }

      // Day / Night Environment Lighting
      if (isNightRef.current) {
        scene.background = new THREE.Color(0x090d1a);
        (scene.fog as THREE.FogExp2).color.setHex(0x090d1a);
        hemiLight.intensity = 0.25;
        sunLight.intensity = 0.25;
        headSpot.intensity = 16;
      } else {
        scene.background = new THREE.Color(0x93c5fd);
        (scene.fog as THREE.FogExp2).color.setHex(0x93c5fd);
        hemiLight.intensity = 0.85;
        sunLight.intensity = 1.45;
        headSpot.intensity = 0;
      }

      // --- REAL CAR PHYSICS (100% MANUAL) ---
      const accelInput = keys["KeyW"] || keys["ArrowUp"];
      const brakeInput = keys["KeyS"] || keys["ArrowDown"];
      const leftInput = keys["KeyA"] || keys["ArrowLeft"];
      const rightInput = keys["KeyD"] || keys["ArrowRight"];
      const handbrake = keys["Space"];
      const nitroActive =
        (keys["ShiftLeft"] || keys["ShiftRight"]) && nitro > 2 && accelInput;

      const maxForwardSpeed = nitroActive ? 74 : 54; // m/s (~265 km/h with nitro)
      const maxReverseSpeed = -18;

      if (accelInput) {
        const accelPower = nitroActive ? 34 : 21;
        speed = Math.min(maxForwardSpeed, speed + accelPower * dt);
      } else if (brakeInput) {
        if (speed > 0.5) {
          speed = Math.max(0, speed - 36 * dt); // Strong braking
        } else {
          speed = Math.max(maxReverseSpeed, speed - 14 * dt); // Reverse gear
        }
      } else {
        // Natural rolling resistance & air drag
        const drag = speed > 0 ? 5.5 : -5.5;
        if (Math.abs(speed) < 0.2) speed = 0;
        else speed -= drag * dt;
      }

      if (handbrake) {
        speed *= Math.max(0, 1 - 1.8 * dt);
      }

      // Nitro recharge / drain
      if (nitroActive) nitro = Math.max(0, nitro - 28 * dt);
      else nitro = Math.min(100, nitro + 10 * dt);

      // Steering input & front-wheel visual angle
      const targetSteer = (leftInput ? 1 : 0) - (rightInput ? 1 : 0);
      steerAngle += (targetSteer * 0.45 - steerAngle) * Math.min(1, 10 * dt);
      frontWheelPivots.forEach((p) => {
        p.rotation.y = steerAngle;
      });

      // Turn car based on speed (car cannot turn while parked at 0 km/h!)
      const turnFactor = handbrake ? 2.4 : 1.75;
      if (Math.abs(speed) > 0.25) {
        const dirSign = speed >= 0 ? 1 : -1;
        const speedDamp = Math.min(1, Math.abs(speed) / 8);
        heading += steerAngle * turnFactor * speedDamp * dirSign * dt;
      }

      // Move car & check building collisions
      const dx = -Math.sin(heading) * speed * dt;
      const dz = -Math.cos(heading) * speed * dt;
      const nextX = Math.max(-205, Math.min(205, carRoot.position.x + dx));
      const nextZ = Math.max(-205, Math.min(205, carRoot.position.z + dz));

      const hitBuilding = buildingColliders.some(
        (b) =>
          nextX > b.minX && nextX < b.maxX && nextZ > b.minZ && nextZ < b.maxZ
      );
      if (hitBuilding) {
        speed = -speed * 0.35; // Bounce back
      } else {
        carRoot.position.x = nextX;
        carRoot.position.z = nextZ;
        totalDistanceM += Math.hypot(dx, dz);
      }

      carRoot.rotation.y = heading;

      // Suspension body roll & brake lights
      carBodyGroup.rotation.z = -steerAngle * Math.min(1, Math.abs(speed) / 30) * 0.14;
      carBodyGroup.rotation.x = brakeInput && speed > 1 ? 0.04 : accelInput ? -0.025 : 0;
      brakeMat.color.setHex(brakeInput || handbrake ? 0xff1e42 : 0x7f1d1d);

      // Spin all 4 wheels proportional to speed
      wheelMeshes.forEach((w) => {
        w.rotation.x -= (speed * dt) / 0.38;
      });

      // Update AI Traffic
      for (const tc of traffic) {
        if (tc.axis === "z") {
          tc.mesh.position.z += tc.dir * tc.speed * dt;
          if (tc.mesh.position.z > 205) tc.mesh.position.z = -205;
          if (tc.mesh.position.z < -205) tc.mesh.position.z = 205;
        } else {
          tc.mesh.position.x += tc.dir * tc.speed * dt;
          if (tc.mesh.position.x > 205) tc.mesh.position.x = -205;
          if (tc.mesh.position.x < -205) tc.mesh.position.x = 205;
        }
      }

      // Engine Audio Pitch
      const speedKmh = Math.abs(speed) * 3.6;
      const gearNum =
        speed < -0.5
          ? 0
          : speedKmh < 1
          ? -1
          : Math.min(6, Math.floor(speedKmh / 38) + 1);
      const gearLabel =
        gearNum === 0 ? "R" : gearNum === -1 ? "N" : String(gearNum);
      const rpm =
        gearNum <= 0
          ? 900 + Math.min(2500, speedKmh * 60)
          : Math.min(7800, 1800 + ((speedKmh % 38) / 38) * 5600);

      if (engineOscRef.current && audioCtxRef.current) {
        engineOscRef.current.frequency.setTargetAtTime(
          48 + (rpm / 7800) * 165,
          audioCtxRef.current.currentTime,
          0.06
        );
      }

      // --- 3 CAMERA MODES ---
      const forwardX = -Math.sin(heading);
      const forwardZ = -Math.cos(heading);

      if (cameraModeRef.current === "hood") {
        camera.position.set(
          carRoot.position.x + forwardX * 0.6,
          1.55,
          carRoot.position.z + forwardZ * 0.6
        );
        camera.lookAt(
          carRoot.position.x + forwardX * 30,
          1.2,
          carRoot.position.z + forwardZ * 30
        );
      } else if (cameraModeRef.current === "drone") {
        camera.position.lerp(
          new THREE.Vector3(carRoot.position.x, 38, carRoot.position.z + 24),
          0.1
        );
        camera.lookAt(carRoot.position.x, 0, carRoot.position.z);
      } else {
        // Dynamic Chase Camera
        const chaseDist = nitroActive ? 9.5 : 8.2;
        const targetCam = new THREE.Vector3(
          carRoot.position.x - forwardX * chaseDist,
          3.4,
          carRoot.position.z - forwardZ * chaseDist
        );
        camera.position.lerp(targetCam, Math.min(1, 8 * dt));
        camera.lookAt(
          carRoot.position.x + forwardX * 8,
          1.1,
          carRoot.position.z + forwardZ * 8
        );
      }

      renderer.render(scene, camera);

      // Sync React HUD every 250ms
      if (now - lastUiSync >= 250) {
        const frames = frameTimesRef.current;
        const avgMs =
          frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length);
        const sorted = [...frames].sort((a, b) => b - a);
        const low1Ms =
          sorted[Math.max(0, Math.floor(sorted.length * 0.01))] || avgMs;

        const perfMem = (performance as PerformanceWithMemory).memory;
        const jsHeapMb = perfMem
          ? Math.round(perfMem.usedJSHeapSize / (1024 * 1024))
          : null;

        const opsPerSec = Math.round(
          cpuOpsBucketRef.current / ((now - lastUiSync) / 1000) / 1000
        );
        cpuOpsBucketRef.current = 0;
        lastUiSync = now;

        drawFrametimeGraph();

        setTelemetry({
          fps: Math.round(1000 / dtMs),
          avgFps: Math.round(1000 / avgMs),
          low1PctFps: Math.round(1000 / low1Ms),
          frameTimeMs: Math.round(dtMs * 10) / 10,
          lagSpikes: lagSpikesRef.current,
          severeFreezes: severeFreezesRef.current,
          cpuWorkersActive: workersRef.current.length,
          cpuOpsPerSec: opsPerSec,
          mainThreadLagMs: mainThreadLagRef.current,
          ramAllocatedMb: ramBuffersRef.current.length * 32,
          jsHeapUsedMb: jsHeapMb,
          diskWriteMbps: diskMetricsRef.current.writeMbps,
          diskReadMbps: diskMetricsRef.current.readMbps,
          diskLatencyMs: diskMetricsRef.current.latencyMs,
          elapsedSec: Math.round((now - startTime) / 1000),
        });

        setCarHud({
          speedKmh: Math.round(speedKmh),
          rpm: Math.round(rpm),
          gear: gearLabel,
          nitro: Math.round(nitro),
          drifting: Boolean(handbrake && speedKmh > 25),
          braking: Boolean(brakeInput && speed > 0.5),
          distanceKm: Math.round((totalDistanceM / 1000) * 100) / 100,
        });
        setLagLog([...lagLogRef.current]);
      }
    };

    animId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.clearInterval(jitterInterval);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      stopStressEngines();
      renderer.dispose();
    };
  }, [isRunning, preset, startStressEngines, stopStressEngines]);

  const verdict = getPerformanceVerdict(telemetry, preset);

  return (
    <main
      className="min-h-screen bg-[#F8FAFD] text-[#111827] antialiased py-8 px-4 sm:px-6 print:bg-white print:p-0"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="mx-auto max-w-6xl space-y-5">
        {/* TOP HEADER */}
        <section className="rounded-[28px] border border-slate-200/80 bg-white/95 p-5 shadow-sm sm:p-6 print:hidden">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
                Open-World 3D Car Simulator · PC Stress Benchmark
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Apex City Drive — Hardware Stress &amp; Lag Lab
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Full manual-control 3D driving simulator. Stress-test your{" "}
                <strong>GPU, CPU, RAM, and SSD/HDD</strong> while driving freely
                through an open-world city.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowReport(false);
                    setIsRunning(true);
                  }}
                  className="rounded-full bg-[#4F46E5] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md shadow-[#4F46E5]/25 transition hover:bg-[#4338CA]"
                >
                  ▶ Start Engine &amp; Drive
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setShowReport(true);
                  }}
                  className="rounded-full bg-rose-600 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition hover:bg-rose-700"
                >
                  ■ Park &amp; View Lag Report
                </button>
              )}

              {telemetry.elapsedSec > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowReport(true);
                    setTimeout(() => window.print(), 150);
                  }}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
                >
                  📄 Export PDF Report
                </button>
              )}
            </div>
          </div>

          {/* PRESET SELECTOR */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(Object.keys(PRESETS) as PresetKey[]).map((key) => {
              const p = PRESETS[key];
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? "border-[#4F46E5] bg-[#EEF2FF]/70 ring-1 ring-[#4F46E5]"
                      : "border-slate-200 bg-[#F8FAFD] hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-extrabold text-slate-900">
                    {p.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    {p.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3D DRIVING VIEWPORT */}
        <section className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-[#090D1A] shadow-lg print:hidden">
          <div ref={mountRef} className="h-[500px] w-full sm:h-[560px]" />

          {/* Start Overlay */}
          {!isRunning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090D1A]/85 p-6 text-center backdrop-blur-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4F46E5]/20 text-3xl ring-1 ring-[#4F46E5]/40">
                🏎️
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-white">
                100% Manual Open-World Driving Controls
              </h2>
              <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-300">
                <strong>W / ↑</strong> Accelerate · <strong>S / ↓</strong> Brake
                &amp; Reverse · <strong>A / D</strong> Steer ·{" "}
                <strong>Space</strong> Handbrake Drift · <strong>Shift</strong>{" "}
                Nitro · <strong>C</strong> Camera · <strong>N</strong> Day/Night
              </p>
              <p className="mt-2 font-mono text-[11px] text-sky-400">
                GPU: {hardwareMeta.gpuRenderer} · {hardwareMeta.cores} CPU
                Threads
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowReport(false);
                  setIsRunning(true);
                }}
                className="mt-5 rounded-full bg-[#4F46E5] px-7 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#4F46E5]/30 transition hover:bg-[#4338CA]"
              >
                ▶ Start Engine ({PRESETS[preset].label})
              </button>
            </div>
          )}

          {/* LIVE HARDWARE TELEMETRY HUD (TOP LEFT) */}
          {isRunning && (
            <div
              className="pointer-events-none absolute left-4 top-4 w-64 rounded-2xl border border-slate-700/80 bg-slate-950/80 p-3.5 text-xs text-slate-100 backdrop-blur-md"
              style={{ fontFamily: "'Roboto Mono', monospace" }}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-sky-400">SYSTEM MONITOR</span>
                <span className="text-[10px] text-slate-400">
                  {telemetry.elapsedSec}s
                </span>
              </div>
              <div className="mt-2 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">GPU FPS:</span>
                  <span
                    className={`font-bold ${
                      telemetry.fps >= 50
                        ? "text-emerald-400"
                        : telemetry.fps >= 30
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}
                  >
                    {telemetry.fps} ({telemetry.frameTimeMs}ms)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">1% LOW / AVG:</span>
                  <span className="font-bold">
                    {telemetry.low1PctFps} / {telemetry.avgFps}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CPU LOAD:</span>
                  <span className="font-bold text-indigo-300">
                    {telemetry.cpuWorkersActive}T · {telemetry.cpuOpsPerSec}k/s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">RAM BUFFER:</span>
                  <span className="font-bold text-amber-300">
                    {telemetry.ramAllocatedMb} MB
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">SSD/HDD I/O:</span>
                  <span className="font-bold text-sky-300">
                    {telemetry.diskWriteMbps > 0
                      ? `W:${telemetry.diskWriteMbps} R:${telemetry.diskReadMbps}`
                      : "Idle"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">LAG SPIKES:</span>
                  <span
                    className={`font-bold ${
                      telemetry.lagSpikes > 0
                        ? "text-rose-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {telemetry.lagSpikes} ({telemetry.severeFreezes} freezes)
                  </span>
                </div>
              </div>
              <canvas
                ref={frametimeCanvasRef}
                width={220}
                height={42}
                className="mt-2 w-full rounded-lg border border-slate-800"
              />
            </div>
          )}

          {/* QUICK CONTROLS (TOP RIGHT) */}
          {isRunning && (
            <div className="absolute right-4 top-4 flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setCameraMode((prev) =>
                    prev === "chase"
                      ? "hood"
                      : prev === "hood"
                      ? "drone"
                      : "chase"
                  )
                }
                className="rounded-full border border-slate-700 bg-slate-950/80 px-3.5 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur-md hover:border-sky-400"
              >
                📷 {cameraMode.toUpperCase()} (C)
              </button>
              <button
                type="button"
                onClick={() => setIsNight((prev) => !prev)}
                className="rounded-full border border-slate-700 bg-slate-950/80 px-3.5 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur-md hover:border-amber-400"
              >
                {isNight ? "🌙 Night (N)" : "☀️ Day (N)"}
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="rounded-full border border-slate-700 bg-slate-950/80 px-3.5 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur-md"
              >
                {soundEnabled ? "🔊 Engine" : "🔇 Muted"}
              </button>
            </div>
          )}

          {/* REAL CAR DASHBOARD CLUSTER (BOTTOM RIGHT) */}
          {isRunning && (
            <div
              className="pointer-events-none absolute bottom-4 right-4 w-64 rounded-2xl border border-slate-700/80 bg-slate-950/85 p-3.5 text-white backdrop-blur-md"
              style={{ fontFamily: "'Roboto Mono', monospace" }}
            >
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-extrabold leading-none">
                    {carHud.speedKmh}
                  </p>
                  <p className="mt-0.5 text-[10px] text-sky-400">
                    KM/H · {carHud.distanceKm} KM
                  </p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="rounded-lg bg-[#4F46E5] px-2.5 py-0.5 text-sm font-extrabold">
                    {carHud.gear}
                  </span>
                  <span className="mt-1 text-[10px] text-slate-400">
                    {carHud.rpm} RPM
                  </span>
                </div>
              </div>

              {/* RPM Bar */}
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-100 ${
                    carHud.rpm > 6400
                      ? "bg-rose-500"
                      : carHud.rpm > 4500
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                  }`}
                  style={{ width: `${Math.min(100, (carHud.rpm / 7800) * 100)}%` }}
                />
              </div>

              {/* Nitro Bar & Status */}
              <div className="mt-2 flex items-center justify-between text-[10px]">
                <span className="text-sky-400">NITRO (SHIFT)</span>
                <span className="font-bold">
                  {carHud.drifting
                    ? "🔥 DRIFT"
                    : carHud.braking
                    ? "🛑 BRAKE"
                    : `${carHud.nitro}%`}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-sky-400 transition-all duration-100"
                  style={{ width: `${carHud.nitro}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* COMPONENT UTILIZATION & LAG REPORT (PRINTABLE PDF) */}
        {(showReport || telemetry.elapsedSec > 0) && (
          <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-6 print:shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4F46E5]"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  MindraInfo Hardware Stress Report
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950">
                  System Utilization &amp; Lag Diagnostic
                </h2>
              </div>
              <div
                className="text-right text-xs text-slate-500"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                <p>Preset: {PRESETS[preset].label}</p>
                <p>
                  Duration: {telemetry.elapsedSec}s · Driven:{" "}
                  {carHud.distanceKm} km
                </p>
              </div>
            </div>

            <div
              className={`mt-5 rounded-2xl border p-4 ${
                verdict.tone === "emerald"
                  ? "border-emerald-200 bg-emerald-50/70"
                  : verdict.tone === "rose"
                  ? "border-rose-200 bg-rose-50/70"
                  : verdict.tone === "amber"
                  ? "border-amber-200 bg-amber-50/70"
                  : "border-indigo-200 bg-[#EEF2FF]/70"
              }`}
            >
              <p
                className="text-[11px] font-bold uppercase tracking-wider text-slate-700"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Bottleneck Verdict: {verdict.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {verdict.summary}
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  GPU Frame Delivery
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-950">
                  {telemetry.avgFps} AVG FPS
                </p>
                <p className="text-xs text-slate-500">
                  1% Low: {telemetry.low1PctFps} FPS
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  CPU Multi-Core Load
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-950">
                  {telemetry.cpuWorkersActive} / {hardwareMeta.cores} Threads
                </p>
                <p className="text-xs text-slate-500">
                  Jitter: {telemetry.mainThreadLagMs} ms
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  RAM Allocation
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-950">
                  {telemetry.ramAllocatedMb} MB Buffers
                </p>
                <p className="text-xs text-slate-500">
                  System RAM: {hardwareMeta.memoryGb}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  SSD / HDD Streaming
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-950">
                  {telemetry.diskWriteMbps > 0
                    ? `${telemetry.diskWriteMbps} MB/s`
                    : "Not Active"}
                </p>
                <p className="text-xs text-slate-500">
                  Read: {telemetry.diskReadMbps} MB/s · Latency:{" "}
                  {telemetry.diskLatencyMs}ms
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Detected Lag Spikes ({telemetry.lagSpikes} Total ·{" "}
                {telemetry.severeFreezes} Severe Freezes)
              </h3>
              {lagLog.length === 0 ? (
                <p className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs font-semibold text-emerald-700">
                  Zero frame drops below 30 FPS detected during this drive.
                </p>
              ) : (
                <div className="mt-2 max-h-48 overflow-y-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFD] text-slate-600">
                      <tr>
                        <th className="px-4 py-2 font-bold">Time</th>
                        <th className="px-4 py-2 font-bold">Frame Spike</th>
                        <th className="px-4 py-2 font-bold">Likely Cause</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {lagLog.slice(0, 12).map((entry, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 font-mono text-slate-700">
                            {entry.timeSec}s
                          </td>
                          <td className="px-4 py-2 font-mono font-bold text-rose-600">
                            {entry.frameMs} ms
                          </td>
                          <td className="px-4 py-2 text-slate-700">
                            {entry.causeHint}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}