"use client";

import React from "react";
import { NOVA_SUGGESTIONS } from "@/data/novaKnowledge";

interface NovaQuickActionsProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
  /** Show the prompts as one scrolling row to leave room for the conversation */
  compact?: boolean;
}

export default function NovaQuickActions({ onSelectPrompt, disabled, compact }: NovaQuickActionsProps) {
  return (
    <div className="py-2 px-1">
      <div
        role="group"
        aria-label="Suggested questions"
        // Lets a mouse wheel move the single row sideways
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY;
        }}
        className={`flex gap-2 ${
          compact ? "nova-chip-row overflow-x-auto" : "nova-chip-row overflow-x-auto sm:flex-wrap sm:overflow-visible"
        }`}
      >
        {NOVA_SUGGESTIONS.map((suggestion, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(suggestion.replace(/^[^\w\s]+/, "").trim())}
            className="group shrink-0 whitespace-nowrap min-h-10 sm:min-h-8 px-3 rounded-lg border border-purple-500/25 bg-purple-950/30 hover:border-cyan-400/60 hover:bg-purple-900/40 text-purple-200 hover:text-white text-[13px] transition-all duration-200 cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-left"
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
