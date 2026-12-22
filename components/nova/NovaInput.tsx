"use client";

import React, { useState } from "react";

interface NovaInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
  isListening?: boolean;
  isVoiceSupported?: boolean;
  onToggleVoice?: () => void;
}

export default function NovaInput({
  onSendMessage,
  disabled,
  isListening,
  isVoiceSupported,
  onToggleVoice,
}: NovaInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    onSendMessage(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 border-t border-purple-500/20 bg-[#07050e]/90 relative z-10 font-mono"
    >
      <div className="flex items-center gap-2">
        {/* Terminal Indicator */}
        <span className="text-cyan-400 font-bold text-sm pl-1 select-none">&gt;</span>

        {/* Text Input */}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={isListening ? "Listening to your voice..." : "Ask NOVA about skills, projects, background..."}
          className="flex-1 bg-purple-950/30 border border-purple-500/30 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.25)] rounded-lg px-3 py-2.5 text-xs text-purple-100 placeholder:text-purple-400/50 focus:outline-none transition-all font-sans"
          aria-label="Ask NOVA AI Assistant"
        />

        {/* Optional Voice Mic Button */}
        {isVoiceSupported && onToggleVoice && (
          <button
            type="button"
            onClick={onToggleVoice}
            disabled={disabled}
            className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
              isListening
                ? "bg-emerald-950/70 border-emerald-400 text-emerald-300 shadow-[0_0_15px_rgba(52,211,153,0.5)] animate-pulse"
                : "bg-purple-950/40 border-purple-500/30 text-purple-300 hover:text-cyan-300 hover:border-cyan-400/50"
            }`}
            title={isListening ? "Stop listening" : "Voice input"}
            aria-label={isListening ? "Stop voice listening" : "Start voice listening"}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </button>
        )}

        {/* Send Button */}
        <button
          type="submit"
          disabled={!input.trim() || disabled}
          className="px-3.5 py-2.5 rounded-lg border border-cyan-400/60 bg-gradient-to-r from-cyan-950/70 to-purple-950/70 hover:from-cyan-900/90 hover:to-purple-900/90 text-cyan-200 hover:text-white font-bold text-xs tracking-wider transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95 flex items-center gap-1"
          aria-label="Send message to NOVA"
        >
          <span>SEND</span>
          <span className="text-cyan-400">▹</span>
        </button>
      </div>
    </form>
  );
}
