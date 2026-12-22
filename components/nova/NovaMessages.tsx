"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import NovaCore from "./NovaCore";
import NovaMarkdown from "./NovaMarkdown";

export interface ChatMessage {
  id: string;
  sender: "user" | "nova";
  text: string;
  timestamp: string;
  actionLabel?: string;
  actionTarget?: string;
  /** "notice": no answer or request refused. "error": the request failed and can be retried. */
  tone?: "notice" | "error";
}

interface NovaMessagesProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onNavigateAction?: (target: string) => void;
  onRetry?: (messageId: string) => void;
}

const BUBBLE_STYLES = {
  default: "border-purple-400/20 bg-[#110b20] text-purple-50",
  notice: "border-amber-300/30 bg-[#17110f] text-amber-50",
  error: "border-rose-400/35 bg-[#1b0b16] text-rose-50",
};

const TONE_LABEL = { notice: "Heads up", error: "Connection problem" };

function ThinkingIndicator() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="nova-message-in flex items-center gap-3" role="status">
      <NovaCore state="thinking" size="sm" />
      <div className="flex h-10 items-center gap-3 rounded-2xl rounded-tl-md border border-purple-400/20 bg-[#110b20] px-4">
        <span className="nova-thinking-text text-[13px] font-medium">
          {isSlow ? "Still working on it" : "Thinking"}
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((n) => (
            <span
              key={n}
              className="nova-thinking-dot h-1.5 w-1.5 rounded-full bg-cyan-300"
              style={{ animationDelay: `${n * 160}ms` }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

export default function NovaMessages({ messages, isThinking, onNavigateAction, onRetry }: NovaMessagesProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [isAwayFromEnd, setIsAwayFromEnd] = useState(false);
  // Whether the list should stay at its end; also true while it is still gliding there
  const followEndRef = useRef(true);
  const lastTopRef = useRef(0);

  // Scrolls this list only; scrollIntoView could also move the page behind it
  const scrollTo = useCallback((top: number) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollerRef.current?.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distance < 24) followEndRef.current = true;
    else if (el.scrollTop < lastTopRef.current) followEndRef.current = false; // scrolled up
    lastTopRef.current = el.scrollTop;
    setIsAwayFromEnd(distance > 96);
  };

  // Keep the last message in view when the voice bar or a phone keyboard shrinks the list
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (followEndRef.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const last = el.querySelector<HTMLElement>("[data-message]:last-of-type");
    const lastMessage = messages[messages.length - 1];

    // Start a reply taller than the view at its first line instead of its last
    if (last && !isThinking && lastMessage?.sender === "nova" && last.offsetHeight > el.clientHeight - 32) {
      followEndRef.current = false;
      scrollTo(last.offsetTop - 16);
    } else {
      followEndRef.current = true;
      scrollTo(el.scrollHeight);
    }
  }, [messages, isThinking, scrollTo]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        data-lenis-prevent="true"
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        role="log"
        aria-label="Conversation with NOVA"
        tabIndex={0}
        className="custom-scrollbar relative min-h-0 flex-1 touch-pan-y space-y-5 overflow-y-auto overscroll-contain px-4 py-5 font-sans focus:outline-none"
      >
        {messages.map((msg) => {
          const isUser = msg.sender === "user";

          return (
            <div
              key={msg.id}
              data-message
              className={`flex flex-col ${
                isUser ? "nova-message-in nova-message-in--user items-end" : "nova-message-in items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-2xl border px-4 py-3 text-[14px] leading-[1.6] [overflow-wrap:anywhere] ${
                  isUser
                    ? "rounded-tr-md border-violet-400/30 bg-violet-600/25 text-white"
                    : `rounded-tl-md ${BUBBLE_STYLES[msg.tone ?? "default"]}`
                }`}
              >
                {msg.tone && (
                  <div
                    className={`mb-1.5 flex items-center gap-2 text-[12px] font-semibold ${
                      msg.tone === "error" ? "text-rose-300" : "text-amber-200"
                    }`}
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                    {TONE_LABEL[msg.tone]}
                  </div>
                )}

                {isUser ? <p className="whitespace-pre-wrap">{msg.text}</p> : <NovaMarkdown text={msg.text} />}

                {msg.tone === "error" && onRetry && (
                  <button
                    type="button"
                    onClick={() => onRetry(msg.id)}
                    disabled={isThinking}
                    className="mt-3 min-h-9 cursor-pointer rounded-lg border border-rose-300/40 px-3 text-[13px] font-medium text-rose-100 transition-colors hover:bg-rose-400/15 disabled:opacity-50"
                  >
                    Try again
                  </button>
                )}

                {msg.actionTarget && onNavigateAction && (
                  <button
                    type="button"
                    onClick={() => onNavigateAction(msg.actionTarget!)}
                    className="group mt-3 flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3 text-[13px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/70 hover:bg-cyan-400/20"
                  >
                    <span>{msg.actionLabel || "Go to section"}</span>
                    <span
                      aria-hidden="true"
                      className="text-cyan-300 transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      ▹
                    </span>
                  </button>
                )}
              </div>
              <span className="mt-1.5 px-1 text-[11px] text-purple-300/60">
                {isUser ? "You" : "NOVA"}
                {msg.timestamp && ` · ${msg.timestamp}`}
              </span>
            </div>
          );
        })}

        {isThinking && <ThinkingIndicator />}
      </div>

      {isAwayFromEnd && (
        <button
          type="button"
          onClick={() => scrollerRef.current && scrollTo(scrollerRef.current.scrollHeight)}
          className="animate-fadeIn absolute bottom-3 left-1/2 flex min-h-9 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-purple-400/40 bg-[#1a1030] px-4 text-[12px] font-medium text-purple-100 shadow-[0_6px_20px_rgba(0,0,0,0.6)] hover:border-cyan-300/60"
        >
          <span aria-hidden="true">↓</span> Latest
        </button>
      )}
    </div>
  );
}
