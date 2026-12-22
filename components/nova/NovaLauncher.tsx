"use client";

import React from "react";
import NovaCore from "./NovaCore";

interface NovaLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function NovaLauncher({ isOpen, onToggle }: NovaLauncherProps) {
  if (isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] group">
      {/* Volumetric Radial Aura */}
      <div className="absolute -inset-2 bg-gradient-to-r from-violet-600/30 via-cyan-500/20 to-purple-600/30 rounded-full blur-lg opacity-70 group-hover:opacity-100 transition-opacity duration-500 animate-pulse pointer-events-none" />

      <button
        type="button"
        onClick={onToggle}
        className="relative flex items-center gap-3 px-4 py-2.5 rounded-full border border-purple-400/40 bg-[#0c0817]/90 backdrop-blur-xl hover:border-cyan-400 hover:bg-[#120c24]/95 text-purple-100 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.7)] hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] hover:-translate-y-1 active:scale-95 cursor-pointer"
        aria-label="Open NOVA Holographic AI Assistant"
      >
        {/* Holographic AI Core Icon */}
        <NovaCore state="idle" size="sm" />

        {/* NOVA Typography & Status */}
        <div className="text-left font-mono">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold tracking-wider text-white group-hover:text-cyan-300 transition-colors">
              NOVA
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] animate-pulse" />
          </div>
          <div className="text-[9px] text-purple-300/60 tracking-widest uppercase">
            AI ASSISTANT
          </div>
        </div>
      </button>
    </div>
  );
}
