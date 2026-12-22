"use client";

import React from "react";
import { NOVA_SUGGESTIONS } from "@/data/novaKnowledge";

interface NovaQuickActionsProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
}

export default function NovaQuickActions({ onSelectPrompt, disabled }: NovaQuickActionsProps) {
  return (
    <div className="py-2 px-1">
      <div className="text-[10px] font-mono text-purple-400/70 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        <span>SUGGESTED QUERIES:</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {NOVA_SUGGESTIONS.map((suggestion, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(suggestion.replace(/^[^\w\s]+/, "").trim())}
            className="group px-3 py-1.5 rounded-lg border border-purple-500/25 bg-purple-950/30 hover:border-cyan-400/60 hover:bg-purple-900/40 text-purple-200 hover:text-white font-mono text-[11px] tracking-wide transition-all duration-200 cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-left"
          >
            <span className="group-hover:text-cyan-300 transition-colors">
              {suggestion}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
