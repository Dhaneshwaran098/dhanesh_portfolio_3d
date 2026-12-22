"use client";

import React, { useState, useCallback, useRef, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import NovaLauncher from "./NovaLauncher";
import NovaPanel from "./NovaPanel";
import type { ChatMessage } from "./NovaMessages";
import type { NovaState } from "./NovaCore";
import type { VoiceStatus } from "./NovaVoiceStatus";
import { useNovaVoice } from "./useNovaVoice";

const emptySubscribe = () => () => {};

const INITIAL_MESSAGE: ChatMessage = {
  id: "init-1",
  sender: "nova",
  text: "Hi, I'm **NOVA**. I know Dhaneshwaran's portfolio well: his projects, skills, internship and cybersecurity studies.\n\nWhat would you like to know?",
  timestamp: "",
  actionLabel: "View Projects",
  actionTarget: "projects",
};

// Recent messages sent with each question so NOVA can follow the conversation.
// They live in this component only and are gone after a reload.
const HISTORY_LIMIT = 10;
const HISTORY_TEXT_LIMIT = 1500; // same as the server

function createMessage(
  sender: ChatMessage["sender"],
  text: string,
  extra?: Pick<ChatMessage, "actionLabel" | "actionTarget" | "tone">
): ChatMessage {
  return {
    id: `${sender}-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`}`,
    sender,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    ...extra,
  };
}

function getRecentHistory(messages: ChatMessage[]) {
  return messages
    // The greeting, errors and "I don't know" notices add nothing to the context
    .filter((m) => m.id !== INITIAL_MESSAGE.id && !m.tone)
    .slice(-HISTORY_LIMIT)
    .map((m) => ({ role: m.sender, text: m.text.slice(0, HISTORY_TEXT_LIMIT) }));
}

export default function NovaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isThinking, setIsThinking] = useState(false);
  const [novaState, setNovaState] = useState<NovaState>("idle");

  // The request in progress, if any
  const requestRef = useRef<AbortController | null>(null);
  const sendRef = useRef<(text: string) => void>(() => {});

  const handleTranscriptCallback = useCallback((text: string) => {
    if (text.trim()) {
      sendRef.current(text);
    }
  }, []);

  const {
    isVoiceSupported,
    isListening,
    isTranscribing,
    voiceError,
    isSpeaking,
    isSpeechEnabled,
    startListening,
    stopListening,
    cancelListening,
    clearVoiceError,
    speakText,
    stopSpeaking,
    toggleSpeech,
  } = useNovaVoice(handleTranscriptCallback);

  const handleNavigate = useCallback((targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      el.classList.add("ring-1", "ring-cyan-400/40");
      setTimeout(() => {
        el.classList.remove("ring-1", "ring-cyan-400/40");
      }, 1600);
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string, conversation: ChatMessage[]) => {
      const userText = text.trim();
      // A ref, because voice and a tap can both arrive before the next render
      if (!userText || requestRef.current) return;

      const request = new AbortController();
      requestRef.current = request;
      stopSpeaking();
      clearVoiceError();

      setMessages([...conversation, createMessage("user", userText)]);
      setIsThinking(true);
      setNovaState("thinking");

      try {
        // Query Server API route (with built-in local fallback engine)
        const res = await fetch("/api/nova", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userText, history: getRecentHistory(conversation) }),
          signal: request.signal,
        });
        const data = await res.json();
        if (requestRef.current !== request) return;

        if (!data.reply) throw new Error(`No reply (HTTP ${res.status})`);
        if (res.status >= 500) throw new Error(`HTTP ${res.status}`);

        const reply = createMessage("nova", data.reply, {
          actionLabel: data.actionLabel,
          actionTarget: data.actionTarget,
          // Rate limits, rejected messages and questions nobody could answer
          tone: !res.ok || data.source === "fallback" ? "notice" : undefined,
        });
        setMessages((prev) => [...prev, reply]);
        setNovaState("responding");
        speakText(data.reply);

        // Execute navigation if requested
        if (data.navigateTo) {
          setTimeout(() => handleNavigate(data.navigateTo), 300);
        }
      } catch (err) {
        // Cancelled by "Reset conversation"
        if (requestRef.current !== request) return;
        console.error("[NOVA] Request failed:", err);
        setMessages((prev) => [
          ...prev,
          createMessage("nova", "I couldn't get a reply through. Check your connection and try again.", {
            tone: "error",
          }),
        ]);
        setNovaState("error");
      } finally {
        if (requestRef.current === request) {
          requestRef.current = null;
          setIsThinking(false);
          // Return smoothly to idle, unless a new question has started
          setTimeout(() => {
            if (!requestRef.current) setNovaState("idle");
          }, 1600);
        }
      }
    },
    [stopSpeaking, clearVoiceError, speakText, handleNavigate]
  );

  const handleSendMessage = useCallback(
    (text: string) => sendMessage(text, messages),
    [sendMessage, messages]
  );

  // Asks the failed question again in place of the failed attempt
  const handleRetry = (errorId: string) => {
    const index = messages.findIndex((m) => m.id === errorId);
    const question = messages[index - 1];
    if (question?.sender !== "user") return;
    sendMessage(question.text, messages.filter((m) => m !== question && m.id !== errorId));
  };

  useEffect(() => {
    sendRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const handleClearChat = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    cancelListening();
    clearVoiceError();
    stopSpeaking();
    setIsThinking(false);
    setNovaState("idle");
    setMessages([INITIAL_MESSAGE]);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Derived effective state for core animation
  const effectiveNovaState: NovaState = isListening
    ? "listening"
    : isThinking || isTranscribing
      ? "thinking"
      : isSpeaking
        ? "speaking"
        : novaState;

  const voiceStatus: VoiceStatus = isListening
    ? "listening"
    : isTranscribing
      ? "processing"
      : isSpeaking
        ? "speaking"
        : null;

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) return null;

  return createPortal(
    <>
      {/* Floating Entry Trigger Button */}
      <NovaLauncher isOpen={isOpen} onToggle={() => setIsOpen(true)} />

      {/* Holographic Assistant Window */}
      <NovaPanel
        isOpen={isOpen}
        onClose={() => {
          cancelListening();
          stopSpeaking();
          setIsOpen(false);
        }}
        messages={messages}
        isThinking={isThinking}
        novaState={effectiveNovaState}
        onSendMessage={handleSendMessage}
        onRetry={handleRetry}
        onClearChat={handleClearChat}
        onNavigateAction={handleNavigate}
        isVoiceSupported={isVoiceSupported}
        isListening={isListening}
        voiceStatus={voiceStatus}
        voiceError={voiceError}
        onStopSpeaking={stopSpeaking}
        isSpeechEnabled={isSpeechEnabled}
        onToggleVoice={handleToggleVoice}
        onToggleSpeech={toggleSpeech}
      />
    </>,
    document.body
  );
}
