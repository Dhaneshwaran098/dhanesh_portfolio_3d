"use client";

import React, { useEffect, useRef } from "react";
import NovaCore from "./NovaCore";

export interface ChatMessage {
  id: string;
  sender: "user" | "nova";
  text: string;
  timestamp: string;
  actionLabel?: string;
  actionTarget?: string;
}

interface NovaMessagesProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onNavigateAction?: (target: string) => void;
}

export default function NovaMessages({
  messages,
  isThinking,
  onNavigateAction,
}: NovaMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const renderFormattedText = (text: string) => {
    // Basic Markdown formatting helper for bold, code, and bullet points
    const lines = text.split("\n");
    return lines.map((line, lineIdx) => {
      if (!line.trim()) {
        return <div key={lineIdx} className="h-2" />;
      }

      // Check if bullet line
      const isBullet = line.trim().startsWith("•") || line.trim().startsWith("-") || /^\d+\./.test(line.trim());

      // Parse bold **text** and code `code` tokens
      const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);

      return (
        <div key={lineIdx} className={`${isBullet ? "pl-2 flex items-start gap-1.5 my-0.5" : "my-1"}`}>
          {isBullet && <span className="text-cyan-400 select-none">▹</span>}
          <div className="flex-1">
            {parts.map((part, partIdx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={partIdx} className="text-white font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("`") && part.endsWith("`")) {
                return (
                  <code
                    key={partIdx}
                    className="px-1.5 py-0.5 rounded bg-purple-950/70 border border-purple-500/30 text-cyan-200 font-mono text-[10px]"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <span key={partIdx}>{part.replace(/^([•\-\d\.]+\s*)/, "")}</span>;
            })}
          </div>
        </div>
      );
    });
  };

  return (
    <div
      data-lenis-prevent="true"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4 font-sans text-xs overscroll-contain touch-pan-y custom-scrollbar"
    >
      {messages.map((msg) => {
        const isUser = msg.sender === "user";

        return (
          <div
            key={msg.id}
            className={`flex flex-col ${isUser ? "items-end" : "items-start"} animate-fadeIn`}
          >
            {/* Sender Meta Header */}
            <div className="flex items-center gap-2 mb-1 px-1 font-mono text-[10px] text-purple-400/60">
              <span>{isUser ? "YOU // TRANSMISSION" : "NOVA // CORE"}</span>
              <span>{msg.timestamp}</span>
            </div>

            {/* Message Bubble Container */}
            <div
              className={`max-w-[88%] p-3.5 rounded-2xl relative overflow-hidden text-sm leading-relaxed ${
                isUser
                  ? "bg-purple-950/50 border border-purple-400/30 text-purple-100 rounded-tr-sm shadow-[0_4px_20px_rgba(168,85,247,0.15)] backdrop-blur-md"
                  : "bg-[#0d091a]/95 border border-cyan-500/30 text-purple-100 rounded-tl-sm shadow-[0_4px_25px_rgba(6,182,212,0.12)] backdrop-blur-md"
              }`}
            >
              {/* Corner HUD accents for NOVA */}
              {!isUser && (
                <>
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/60 rounded-tl-sm pointer-events-none" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-400/60 rounded-tr-sm pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-400/60 rounded-bl-sm pointer-events-none" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/60 rounded-br-sm pointer-events-none" />
                </>
              )}

              {/* Message Content */}
              <div className="text-[13px] leading-relaxed text-purple-100 font-sans">
                {renderFormattedText(msg.text)}
              </div>

              {/* Optional Quick Navigation Action Button */}
              {msg.actionTarget && onNavigateAction && (
                <div className="mt-3 pt-2.5 border-t border-purple-900/40">
                  <button
                    type="button"
                    onClick={() => onNavigateAction(msg.actionTarget!)}
                    className="group px-3 py-1.5 rounded-md border border-cyan-400/60 bg-gradient-to-r from-cyan-950/60 to-purple-950/60 hover:from-cyan-900/80 hover:to-purple-900/80 text-cyan-200 hover:text-white font-mono text-[11px] font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(34,211,238,0.3)] hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] active:scale-95"
                  >
                    <span>{msg.actionLabel || "Navigate Section"}</span>
                    <span className="text-cyan-400 group-hover:translate-x-1 transition-transform duration-200">
                      ▹
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Thinking / Processing State */}
      {isThinking && (
        <div className="flex flex-col items-start animate-fadeIn">
          <div className="flex items-center gap-2 mb-1 px-1 font-mono text-[10px] text-cyan-400/70">
            <span>NOVA // COMPUTING</span>
          </div>
          <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#0d091a]/95 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.2)] flex items-center gap-3">
            <NovaCore state="thinking" size="sm" />
            <div className="space-y-1 font-mono">
              <div className="text-xs text-cyan-300 font-semibold tracking-wider flex items-center gap-1.5">
                <span>SYNTHESIZING KNOWLEDGE</span>
                <span className="animate-pulse">...</span>
              </div>
              <div className="text-[10px] text-purple-300/60">
                PROCESSING PORTFOLIO TELEMETRY
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
