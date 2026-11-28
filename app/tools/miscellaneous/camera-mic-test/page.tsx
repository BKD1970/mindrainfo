"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

interface MediaDeviceOption {
  deviceId: string;
  label: string;
}

function getSupportedMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }

  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4",
  ];

  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

export default function CameraMicSpeakerTester() {
  // Stream & Recording States
  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedMime, setRecordedMime] = useState<string>("video/webm");
  const [error, setError] = useState<string>("");

  // Device Selection States
  const [cameras, setCameras] = useState<MediaDeviceOption[]>([]);
  const [mics, setMics] = useState<MediaDeviceOption[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>("");
  const [selectedMic, setSelectedMic] = useState<string>("");

  // Live Hardware Status States
  const [micLevel, setMicLevel] = useState<number>(0);
  const [micDetected, setMicDetected] = useState<boolean>(false);
  const [speakerTested, setSpeakerTested] = useState<boolean>(false);

  // Refs
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stop mic volume analyzer
  const stopAudioMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  }, []);

  // Start live mic volume analyzer
  const startAudioMeter = useCallback(
    (stream: MediaStream) => {
      stopAudioMeter();
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) return;

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        audioCtxRef.current = ctx;

        const updateMeter = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;
          const normalized = Math.min(100, Math.round((average / 128) * 100));
          setMicLevel(normalized);
          if (normalized > 8) {
            setMicDetected(true);
          }
          rafRef.current = requestAnimationFrame(updateMeter);
        };

        updateMeter();
      } catch {
        // Ignore if AudioContext is blocked
      }
    },
    [stopAudioMeter]
  );

  // Load available cameras & microphones
  const loadDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices
        .filter((d) => d.kind === "videoinput")
        .map((d, i) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${i + 1}`,
        }));
      const audioInputs = devices
        .filter((d) => d.kind === "audioinput")
        .map((d, i) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${i + 1}`,
        }));

      setCameras(videoInputs);
      setMics(audioInputs);

      if (!selectedCamera && videoInputs[0]) {
        setSelectedCamera(videoInputs[0].deviceId);
      }
      if (!selectedMic && audioInputs[0]) {
        setSelectedMic(audioInputs[0].deviceId);
      }
    } catch {
      // Ignore enumeration errors before permission
    }
  }, [selectedCamera, selectedMic]);

  // Stop active camera + mic stream
  const stopStream = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    stopAudioMeter();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setIsRecording(false);
  }, [stopAudioMeter]);

  // Start camera + mic stream
  const startStream = useCallback(
    async (camId?: string, micId?: string) => {
      setError("");
      stopStream();

      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Your browser does not support camera/mic access (requires HTTPS or localhost)."
        );
        return;
      }

      try {
        const constraints: MediaStreamConstraints = {
          video: camId
            ? { deviceId: { exact: camId }, width: { ideal: 1280 }, height: { ideal: 720 } }
            : { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: micId
            ? {
                deviceId: { exact: micId },
                echoCancellation: true,
                noiseSuppression: true,
              }
            : {
                echoCancellation: true,
                noiseSuppression: true,
              },
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          await liveVideoRef.current.play().catch(() => {});
        }

        setIsStreaming(true);
        startAudioMeter(stream);
        await loadDevices();
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Permission denied or hardware not found.";
        setError(`Could not access Camera/Mic: ${msg}`);
      }
    },
    [loadDevices, startAudioMeter, stopStream]
  );

  // Start recording video + audio
  const startRecording = () => {
    setError("");
    if (!streamRef.current) {
      setError("Start the camera first before recording.");
      return;
    }

    if (typeof MediaRecorder === "undefined") {
      setError("Video recording is not supported in this browser.");
      return;
    }

    // Clear previous recording URL to free memory
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }

    try {
      const mimeType = getSupportedMimeType();
      const options = mimeType ? { mimeType } : undefined;
      const recorder = new MediaRecorder(streamRef.current, options);

      chunksRef.current = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || "video/webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          setRecordedMime(finalMime);
          setRecordedUrl(url);
        } else {
          setError("Recording was empty. Please record for at least 1 second.");
        }
        setIsRecording(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      recorder.onerror = () => {
        setError("An error occurred while recording.");
        setIsRecording(false);
      };

      // Collect chunks every 250ms so short clips never end up empty
      recorder.start(250);
      recorderRef.current = recorder;
      setRecordSeconds(0);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Unable to start recorder.";
      setError(`Recording error: ${msg}`);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  };

  // Standalone Speaker Test (Left / Right / Both)
  const playSpeakerTest = (channel: "left" | "right" | "both") => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(
        channel === "left" ? 440 : channel === "right" ? 587.33 : 523.25,
        ctx.currentTime
      );

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value =
          channel === "left" ? -1 : channel === "right" ? 1 : 0;
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        osc.connect(gain);
        gain.connect(ctx.destination);
      }

      osc.start();
      osc.stop(ctx.currentTime + 0.65);
      osc.onended = () => ctx.close().catch(() => {});
      setSpeakerTested(true);
    } catch {
      setError("Could not play speaker test sound.");
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFD] text-slate-900 py-8 px-4">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
              Hardware Check
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Camera, Mic &amp; Speaker Tester
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Record a quick video clip and replay it with sound to verify all
              three devices work properly.
            </p>
          </div>

          {/* Hardware Status Pills */}
          <div className="flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold border ${
                isStreaming
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              📷 Camera: {isStreaming ? "Active" : "Off"}
            </span>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold border ${
                micDetected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              🎙️ Mic: {micDetected ? "Working" : "Waiting"}
            </span>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold border ${
                speakerTested
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              🔊 Speaker: {speakerTested ? "Tested" : "Untested"}
            </span>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* Main 2-Column Workspace */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* LEFT: LIVE CAMERA & MIC RECORDING */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                1. Live Preview &amp; Record
              </h2>
              {isRecording && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                  <span className="h-2 w-2 rounded-full bg-rose-600 animate-pulse" />
                  REC {formatTimer(recordSeconds)}
                </span>
              )}
            </div>

            {/* Live Video Box (always mounted so ref is never null) */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-950 border border-slate-200">
              <video
                ref={liveVideoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover ${
                  isStreaming ? "opacity-100" : "opacity-0"
                }`}
              />
              {!isStreaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                  <span className="text-4xl">📷</span>
                  <p className="mt-2 text-sm font-semibold text-slate-300">
                    Camera is currently off
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Click &quot;Start Camera &amp; Mic&quot; below to begin.
                  </p>
                </div>
              )}
            </div>

            {/* Live Microphone Volume Meter */}
            <div className="rounded-2xl bg-[#F8FAFD] border border-slate-200/80 p-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
                <span>🎙️ Live Microphone Input</span>
                <span>{isStreaming ? `${micLevel}%` : "Off"}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#4F46E5] transition-all duration-75"
                  style={{ width: `${micLevel}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Speak normally—the bar should bounce if your microphone works.
              </p>
            </div>

            {/* Device Selectors (shown once camera starts) */}
            {isStreaming && (cameras.length > 1 || mics.length > 1) && (
              <div className="grid gap-2 sm:grid-cols-2">
                {cameras.length > 0 && (
                  <select
                    value={selectedCamera}
                    onChange={(e) => {
                      setSelectedCamera(e.target.value);
                      startStream(e.target.value, selectedMic);
                    }}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFD] px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#4F46E5]"
                  >
                    {cameras.map((cam) => (
                      <option key={cam.deviceId} value={cam.deviceId}>
                        📷 {cam.label}
                      </option>
                    ))}
                  </select>
                )}
                {mics.length > 0 && (
                  <select
                    value={selectedMic}
                    onChange={(e) => {
                      setSelectedMic(e.target.value);
                      startStream(selectedCamera, e.target.value);
                    }}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFD] px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#4F46E5]"
                  >
                    {mics.map((mic) => (
                      <option key={mic.deviceId} value={mic.deviceId}>
                        🎙️ {mic.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap gap-2.5">
              {!isStreaming ? (
                <button
                  type="button"
                  onClick={() => startStream()}
                  className="flex-1 rounded-full bg-[#4F46E5] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-[#4338CA]"
                >
                  Start Camera &amp; Mic
                </button>
              ) : (
                <>
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="flex-1 rounded-full bg-rose-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
                    >
                      ● Record Test Video
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="flex-1 rounded-full bg-slate-900 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
                    >
                      ■ Stop Recording
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={stopStream}
                    className="rounded-full border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Turn Off
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: RECORDED PLAYBACK & SPEAKER TEST */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  2. Replay Video &amp; Check Audio
                </h2>
                {recordedUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(recordedUrl);
                      setRecordedUrl(null);
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    Clear Clip
                  </button>
                )}
              </div>

              {/* Playback Video Box (UNMUTED for speaker + mic check) */}
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-950 border border-slate-200">
                {recordedUrl ? (
                  <video
                    key={recordedUrl}
                    src={recordedUrl}
                    controls
                    playsInline
                    onPlay={() => setSpeakerTested(true)}
                    className="h-full w-full object-contain bg-black"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <span className="text-4xl">🎬</span>
                    <p className="mt-2 text-sm font-semibold text-slate-300">
                      No recording yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500 max-w-xs">
                      Record a 3–5 second clip while speaking, then press Play
                      here to verify your camera, mic, and speakers.
                    </p>
                  </div>
                )}
              </div>

              {recordedUrl && (
                <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5">
                  <span className="text-xs font-bold text-emerald-800">
                    ✅ Clip ready! Press Play to hear your voice.
                  </span>
                  <a
                    href={recordedUrl}
                    download={`camera-test.${
                      recordedMime.includes("mp4") ? "mp4" : "webm"
                    }`}
                    className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  >
                    Download
                  </a>
                </div>
              )}
            </div>

            {/* Quick Stereo Speaker Test */}
            <div className="rounded-2xl bg-[#F8FAFD] border border-slate-200/80 p-4">
              <p className="text-xs font-extrabold text-slate-800 mb-2">
                🔊 Quick Speaker Test (Left / Right Stereo)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => playSpeakerTest("left")}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
                >
                  Left Ear
                </button>
                <button
                  type="button"
                  onClick={() => playSpeakerTest("both")}
                  className="rounded-full bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#4338CA]"
                >
                  Both
                </button>
                <button
                  type="button"
                  onClick={() => playSpeakerTest("right")}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
                >
                  Right Ear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}