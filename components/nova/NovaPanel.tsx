"use client";

import React, { useEffect, useRef, useState } from "react";
import NovaCore, { type NovaState } from "./NovaCore";
import NovaMessages, { type ChatMessage } from "./NovaMessages";
import NovaQuickActions from "./NovaQuickActions";
import NovaInput from "./NovaInput";
import NovaVoiceStatus, { type VoiceStatus } from "./NovaVoiceStatus";

const STATE_LABEL: Record<NovaState, string> = {
  idle: "Ready",
  thinking: "Thinking",
  responding: "Replying",
  listening: "Listening",
  speaking: "Speaking",
  error: "Error",
};

/** Matches the closing animation in globals.css */
const CLOSE_MS = 220;

interface NovaPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  isThinking: boolean;
  novaState: NovaState;
  onSendMessage: (text: string) => void;
  onRetry: (messageId: string) => void;
  onClearChat: () => void;
  onNavigateAction: (target: string) => void;
  isVoiceSupported: boolean;
  isListening: boolean;
  voiceStatus: VoiceStatus;
  voiceError: string | null;
  onStopSpeaking: () => void;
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
  onRetry,
  onClearChat,
  onNavigateAction,
  isVoiceSupported,
  isListening,
  voiceStatus,
  voiceError,
  onStopSpeaking,
  isSpeechEnabled,
  onToggleVoice,
  onToggleSpeech,
}: NovaPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Stays on screen for a moment after closing, so it can shrink back into the launcher
  const [isPresent, setIsPresent] = useState(isOpen);
  if (isOpen && !isPresent) setIsPresent(true);

  useEffect(() => {
    if (isOpen || !isPresent) return;
    const timer = setTimeout(() => setIsPresent(false), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isOpen, isPresent]);

  // Keyboard focus moves into the panel, and back to the launcher afterwards unless the visitor has moved on
  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    panel?.focus({ preventScroll: true });
    return () => {
      if (panel?.contains(document.activeElement) || document.activeElement === document.body) {
        document.querySelector<HTMLElement>("[data-nova-launcher]")?.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  const keepFocusInside = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const stops = e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled), [tabindex='0']");
    const [first, last] = [stops[0], stops[stops.length - 1]];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === e.currentTarget)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first?.focus();
    }
  };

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

  if (!isPresent) return null;

  // The sphere takes the stage before a conversation starts and during a spoken one; otherwise it sits in the header
  const isConversing = messages.length > 1;
  const onStage = !isConversing || voiceStatus !== null || (isThinking && isSpeechEnabled);

  return (
    <div
      ref={panelRef}
      data-lenis-prevent="true"
      onWheel={(e) => e.stopPropagation()}
      onKeyDown={keepFocusInside}
      tabIndex={-1}
      inert={!isOpen}
      data-closing={!isOpen}
      data-stage={onStage}
      className="nova-panel fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-[9999] sm:w-[440px] h-[calc(100dvh-24px)] sm:h-[82dvh] max-h-[680px] flex flex-col rounded-2xl border border-line-strong bg-[#0a0715]/95 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden overscroll-contain focus:outline-none"
      role="dialog"
      aria-modal="true"
      aria-label="NOVA Holographic AI Assistant"
    >
      {/* Top Ambient HUD Light Streak */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-violet-400 to-transparent shadow-[0_0_12px_#a78bfa] pointer-events-none" />

      {/* Cyber Corner HUD Accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-violet-400/50 pointer-events-none rounded-tl-sm" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-violet-400/50 pointer-events-none rounded-tr-sm" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-violet-400/50 pointer-events-none rounded-bl-sm" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-violet-400/50 pointer-events-none rounded-br-sm" />

      {/* 1. Header Area */}
      <header className="px-4 py-3 border-b border-line bg-[#0e091e]/90 flex items-center justify-between select-none relative z-10">
        <div className="flex items-center gap-3">
          <div className="nova-title text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-wider text-white">
                NOVA
              </span>
              <span className="px-1.5 rounded bg-violet-500/10 border border-violet-400/50 text-violet-300 text-xs font-medium">
                {STATE_LABEL[novaState]}
              </span>
            </div>
            <div className="text-xs text-muted">
              Portfolio assistant
            </div>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-1.5 text-xs">
          {/* TTS Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSpeech}
            className={`flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isSpeechEnabled
                ? "border-violet-400/50 bg-violet-500/10 text-violet-300 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                : "border-line bg-white/[0.03] text-muted hover:text-white"
            }`}
            title={isSpeechEnabled ? "Voice Output Active (Click to Mute)" : "Voice Output Muted (Click to Enable)"}
            aria-pressed={isSpeechEnabled}
            aria-label={isSpeechEnabled ? "Mute voice output" : "Enable voice output"}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d={`M11 5L6 9H3v6h3l5 4V5z ${isSpeechEnabled ? "M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" : "M16 9.5l5 5M21 9.5l-5 5"}`}
              />
            </svg>
          </button>

          {/* Clear Chat History */}
          <button
            type="button"
            onClick={onClearChat}
            className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-line bg-white/[0.03] hover:border-violet-400/50 text-muted hover:text-white transition-colors cursor-pointer"
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-line bg-white/[0.03] hover:border-rose-400/60 hover:bg-rose-950/30 text-muted hover:text-rose-300 transition-colors cursor-pointer"
            title="Close NOVA"
            aria-label="Close NOVA"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* The sphere glides between the header and the stage below it */}
      <div className="nova-stage" aria-hidden="true">
        <NovaCore state={novaState} size="lg" className="nova-stage__sphere" />
      </div>

      {/* 2. Messages List Area */}
      <NovaMessages
        messages={messages}
        isThinking={isThinking}
        onNavigateAction={onNavigateAction}
        onRetry={onRetry}
      />

      {/* 3. Quick Action Chips, in one scrolling row */}
      <div className="px-3 border-t border-line bg-surface/80">
        <NovaQuickActions onSelectPrompt={onSendMessage} disabled={isThinking} />
      </div>

      <NovaVoiceStatus
        status={voiceStatus}
        error={voiceError}
        onStopListening={onToggleVoice}
        onStopSpeaking={onStopSpeaking}
      />

      {/* 4. Terminal Input Bar */}
      <NovaInput
        onSendMessage={onSendMessage}
        disabled={isThinking}
        isListening={isListening}
        isTranscribing={voiceStatus === "processing"}
        isVoiceSupported={isVoiceSupported}
        onToggleVoice={onToggleVoice}
      />
    </div>
  );
}
