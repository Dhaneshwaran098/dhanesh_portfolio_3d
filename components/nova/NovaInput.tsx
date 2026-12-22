"use client";

import React, { useState } from "react";

interface NovaInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
  isListening?: boolean;
  isTranscribing?: boolean;
  isVoiceSupported?: boolean;
  onToggleVoice?: () => void;
}

export default function NovaInput({
  onSendMessage,
  disabled,
  isListening,
  isTranscribing,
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
      className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-line bg-ink/90 relative z-10"
    >
      <div className="flex items-center gap-2">
        {/* Terminal Indicator */}
        <span className="text-violet-300 font-bold text-sm pl-1 select-none">&gt;</span>

        {/* Text Input */}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={isListening ? "Listening..." : "Ask NOVA anything"}
          className="min-w-0 h-11 flex-1 bg-white/[0.03] border border-line focus:border-violet-400/50 focus:shadow-[0_0_15px_rgba(139,92,246,0.25)] rounded-lg px-3 text-base sm:text-sm text-body placeholder:text-muted focus:outline-none transition-all font-sans"
          aria-label="Ask NOVA AI Assistant"
        />

        {/* Optional Voice Mic Button */}
        {isVoiceSupported && onToggleVoice && (
          <button
            type="button"
            onClick={onToggleVoice}
            disabled={disabled || isTranscribing}
            aria-pressed={isListening}
            className={`h-11 w-11 shrink-0 disabled:opacity-50 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
              isListening
                ? "bg-gold-400/10 border-gold-400/30 text-gold-300 shadow-[0_0_15px_rgba(220,183,120,0.5)]"
                : "bg-white/[0.03] border-line text-body hover:text-violet-300 hover:border-violet-400/50"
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
          className="h-11 shrink-0 px-3.5 rounded-lg border border-violet-400/50 bg-gradient-to-r from-violet-950/70 to-violet-950/70 hover:from-violet-900/90 hover:to-violet-900/90 text-violet-300 hover:text-white font-bold text-xs tracking-wider transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] active:scale-95 flex items-center gap-1.5"
          aria-label="Send message to NOVA"
        >
          <span className="hidden sm:inline">SEND</span>
          <svg className="h-4 w-4 text-violet-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19V5m0 0l-6 6m6-6l6 6" />
          </svg>
        </button>
      </div>
    </form>
  );
}
