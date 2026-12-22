"use client";

import React, { useEffect, useRef } from "react";
import NovaCore, { NovaState } from "./NovaCore";
import NovaMessages, { ChatMessage } from "./NovaMessages";
import NovaQuickActions from "./NovaQuickActions";
import NovaInput from "./NovaInput";

interface NovaPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  isThinking: boolean;
  novaState: NovaState;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onNavigateAction: (target: string) => void;
  isVoiceSupported: boolean;
  isListening: boolean;
  isSpeechEnabled: boolean;
  onToggleVoice: () => void;
  onToggleSpeech: () => void;
}

export default function NovaPanel({
  isOpen,
  onClose,
  messages,
  isThinking,
  novaState,
  onSendMessage,
  onClearChat,
  onNavigateAction,
  isVoiceSupported,
  isListening,
  isSpeechEnabled,
  onToggleVoice,
  onToggleSpeech,
}: NovaPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape key or on clicking / touching outside the panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    const handlePointerDownOutside = (e: MouseEvent | TouchEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      // Small timeout prevents instant close if the opening click propagated
      const timer = setTimeout(() => {
        document.addEventListener("mousedown", handlePointerDownOutside);
        document.addEventListener("touchstart", handlePointerDownOutside, { passive: true });
      }, 50);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("mousedown", handlePointerDownOutside);
        document.removeEventListener("touchstart", handlePointerDownOutside);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      data-lenis-prevent="true"
      onWheel={(e) => e.stopPropagation()}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] w-[calc(100vw-32px)] sm:w-[440px] h-[82vh] max-h-[640px] flex flex-col rounded-2xl border border-purple-500/35 bg-[#0a0715]/95 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden animate-modalEnter transition-all overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="NOVA Holographic AI Assistant"
    >
      {/* Top Ambient HUD Light Streak */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] pointer-events-none" />

      {/* Cyber Corner HUD Accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400/70 pointer-events-none rounded-tl-sm" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400/70 pointer-events-none rounded-tr-sm" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400/70 pointer-events-none rounded-bl-sm" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400/70 pointer-events-none rounded-br-sm" />

      {/* 1. Header Area */}
      <header className="px-4 py-3 border-b border-purple-500/25 bg-[#0e091e]/90 flex items-center justify-between select-none relative z-10">
        <div className="flex items-center gap-3">
          <NovaCore state={novaState} size="sm" />
          <div className="font-mono text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-wider text-white">
                NOVA
              </span>
              <span className="px-1.5 py-0.2 rounded bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-[9px] font-bold">
                {novaState.toUpperCase()}
              </span>
            </div>
            <div className="text-[10px] text-purple-300/70 tracking-widest">
              HOLOGRAPHIC AI ASSISTANT
            </div>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          {/* TTS Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSpeech}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isSpeechEnabled
                ? "border-cyan-400/60 bg-cyan-950/50 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                : "border-purple-500/20 bg-purple-950/20 text-purple-400/60 hover:text-purple-200"
            }`}
            title={isSpeechEnabled ? "Voice Output Active (Click to Mute)" : "Voice Output Muted (Click to Enable)"}
            aria-label={isSpeechEnabled ? "Mute voice output" : "Enable voice output"}
          >
            {isSpeechEnabled ? "🔊" : "🔇"}
          </button>

          {/* Clear Chat History */}
          <button
            type="button"
            onClick={onClearChat}
            className="p-1.5 rounded-lg border border-purple-500/20 bg-purple-950/20 hover:border-purple-400/50 text-purple-400 hover:text-purple-200 transition-colors cursor-pointer"
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-purple-500/20 bg-purple-950/20 hover:border-rose-400/60 hover:bg-rose-950/30 text-purple-400 hover:text-rose-300 transition-colors cursor-pointer"
            title="Close NOVA"
            aria-label="Close NOVA"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* 2. Messages List Area */}
      <NovaMessages
        messages={messages}
        isThinking={isThinking}
        onNavigateAction={onNavigateAction}
      />

      {/* 3. Quick Action Chips (Shown when few messages or upon request) */}
      <div className="px-3 border-t border-purple-900/30 bg-[#0c0817]/80">
        <NovaQuickActions onSelectPrompt={onSendMessage} disabled={isThinking} />
      </div>

      {/* 4. Terminal Input Bar */}
      <NovaInput
        onSendMessage={onSendMessage}
        disabled={isThinking}
        isListening={isListening}
        isVoiceSupported={isVoiceSupported}
        onToggleVoice={onToggleVoice}
      />
    </div>
  );
}
