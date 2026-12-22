"use client";

import React from "react";

export type NovaState = "idle" | "thinking" | "responding" | "listening" | "speaking" | "error";

interface NovaCoreProps {
  state?: NovaState;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function NovaCore({ state = "idle", size = "md", className = "" }: NovaCoreProps) {
  const sizeMap = {
    sm: "w-8 h-8",
    md: "w-14 h-14",
    lg: "w-20 h-20",
  };

  // Seconds per turn for the outer and inner rings
  const [outerTurn, innerTurn] = {
    idle: [32, 24],
    thinking: [6, 4],
    responding: [12, 8],
    listening: [10, 7],
    speaking: [12, 8],
    error: [40, 30],
  }[state];

  const coreGlow = {
    idle: "from-cyan-400 via-violet-600 to-purple-950 shadow-[0_0_15px_rgba(168,85,247,0.4)]",
    thinking: "from-cyan-300 via-purple-500 to-fuchsia-950 shadow-[0_0_25px_rgba(34,211,238,0.7)] animate-pulse",
    responding: "from-cyan-400 via-violet-500 to-purple-900 shadow-[0_0_22px_rgba(192,132,252,0.6)] animate-signalOrbPulse",
    speaking: "from-violet-300 via-violet-500 to-fuchsia-900 shadow-[0_0_24px_rgba(192,132,252,0.7)] animate-signalOrbPulse",
    listening: "from-emerald-400 via-cyan-500 to-purple-950 shadow-[0_0_25px_rgba(52,211,153,0.7)] animate-pulse",
    error: "from-rose-400 via-amber-600 to-purple-950 shadow-[0_0_20px_rgba(244,63,94,0.6)]",
  }[state];

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none ${sizeMap[size]} ${className}`}
      aria-hidden="true"
    >
      {/* 1. Volumetric Ambient Glow Behind Core */}
      <div
        className={`absolute inset-0 rounded-full blur-md opacity-70 transition-all duration-500 bg-gradient-to-tr ${coreGlow}`}
      />

      {/* 2. Outer Orbital Ring with Dashed Accents */}
      <svg
        className="absolute inset-0 w-full h-full text-purple-400/50 transition-colors duration-300 animate-signalSpin"
        style={{ animationDuration: `${outerTurn}s` }}
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray={state === "thinking" ? "4 8" : "8 5 2 5"}
        />
        {/* Orbital Beacons */}
        <circle cx="50" cy="5" r="2.5" fill="#22d3ee" className="shadow-[0_0_6px_#22d3ee]" />
        <circle cx="50" cy="95" r="2" fill="#c084fc" />
        <circle cx="95" cy="50" r="1.5" fill="#34d399" />
      </svg>

      {/* 3. Inner Counter-Rotating Ring */}
      <svg
        className="absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)] text-cyan-400/40 transition-colors duration-300 animate-signalSpinReverse"
        style={{ animationDuration: `${innerTurn}s` }}
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="14 6 4 6"
        />
        <circle cx="50" cy="88" r="2" fill="#22d3ee" />
        <circle cx="12" cy="50" r="1.5" fill="#a855f7" />
      </svg>

      {/* 4. Scanning Arc (Active during Thinking / Responding) */}
      {(state === "thinking" || state === "listening") && (
        <div className="absolute inset-0 rounded-full border border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent animate-spin duration-700 pointer-events-none" />
      )}

      {/* 5. Central Luminous Core Sphere */}
      <div
        className={`relative w-[48%] h-[48%] rounded-full bg-gradient-to-tr ${coreGlow} flex items-center justify-center border border-cyan-300/40 transition-all duration-500`}
      >
        {/* Core Center White Point */}
        <div className="w-[35%] h-[35%] rounded-full bg-white/90 shadow-[0_0_8px_#ffffff]" />
      </div>

      {/* 6. Audio Waveform Activity (Listening/Speaking State) */}
      {(state === "speaking" || state === "listening") && (
        <div className="absolute -inset-1 rounded-full border border-cyan-400/40 animate-ping opacity-40 pointer-events-none" />
      )}
    </div>
  );
}
