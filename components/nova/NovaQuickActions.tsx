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
            className="group shrink-0 whitespace-nowrap min-h-10 sm:min-h-8 px-3 rounded-lg border border-line bg-white/[0.03] hover:border-violet-400/50 hover:bg-white/[0.07] text-body hover:text-white text-sm transition-all duration-200 cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:shadow-[0_0_15px_rgba(139,92,246,0.25)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-left"
          >
            <span className="group-hover:text-violet-300 transition-colors">
              {suggestion}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
