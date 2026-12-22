"use client";

import React, { useState, useCallback, useRef, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import NovaLauncher from "./NovaLauncher";
import NovaPanel from "./NovaPanel";
import { ChatMessage } from "./NovaMessages";
import { NovaState } from "./NovaCore";
import { useNovaVoice } from "./useNovaVoice";

const emptySubscribe = () => () => {};

const INITIAL_MESSAGE: ChatMessage = {
  id: "init-1",
  sender: "nova",
  text: "Greetings. I am **NOVA**, Dhaneshwaran's holographic AI interface.\n\nAsk me about his **full-stack skills**, **4 featured projects**, **Altruisty internship**, **cybersecurity specialization**, or tell me where to navigate across the portfolio.",
  timestamp: "ONLINE",
  actionLabel: "Explore Projects",
  actionTarget: "projects",
};

export default function NovaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isThinking, setIsThinking] = useState(false);
  const [novaState, setNovaState] = useState<NovaState>("idle");

  const sendRef = useRef<(text: string) => void>(() => {});

  const handleTranscriptCallback = useCallback((text: string) => {
    if (text.trim()) {
      sendRef.current(text);
    }
  }, []);

  const {
    isVoiceSupported,
    isListening,
    isSpeechEnabled,
    startListening,
    stopListening,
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

  const handleSendMessage = useCallback(
    async (text: string) => {
      const userText = text.trim();
      if (!userText || isThinking) return;

      // 1. Add User Message
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: "user",
        text: userText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsThinking(true);
      setNovaState("thinking");

      try {
        // 2. Query Server API route (with built-in local fallback engine)
        const res = await fetch("/api/nova", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userText }),
        });

        const data = await res.json();

        const novaReply = data.reply || "Transmission received, but no output packet was returned.";
        const navigateTo = data.navigateTo;
        const actionLabel = data.actionLabel;
        const actionTarget = data.actionTarget;

        // 3. Add NOVA Response
        const novaMsg: ChatMessage = {
          id: `nova-${Date.now()}`,
          sender: "nova",
          text: novaReply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          actionLabel,
          actionTarget,
        };

        setMessages((prev) => [...prev, novaMsg]);
        setNovaState("responding");

        // Optional text-to-speech
        if (isSpeechEnabled) {
          speakText(novaReply);
        }

        // Execute navigation if requested
        if (navigateTo) {
          setTimeout(() => {
            handleNavigate(navigateTo);
          }, 300);
        }

        // Return smoothly to idle state
        setTimeout(() => {
          setNovaState("idle");
        }, 1400);
      } catch (err) {
        console.error("[NOVA] Dispatch error:", err);
        const errMsg: ChatMessage = {
          id: `err-${Date.now()}`,
          sender: "nova",
          text: "Packet transmission encountered an unexpected anomaly. You can still ask me about Dhaneshwaran's skills, projects, or contact details.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, errMsg]);
        setNovaState("error");
        setTimeout(() => setNovaState("idle"), 2000);
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, isSpeechEnabled, speakText, handleNavigate]
  );

  useEffect(() => {
    sendRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const handleClearChat = () => {
    stopSpeaking();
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
  const effectiveNovaState: NovaState = isListening ? "listening" : novaState;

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
          stopSpeaking();
          setIsOpen(false);
        }}
        messages={messages}
        isThinking={isThinking}
        novaState={effectiveNovaState}
        onSendMessage={handleSendMessage}
        onClearChat={handleClearChat}
        onNavigateAction={handleNavigate}
        isVoiceSupported={isVoiceSupported}
        isListening={isListening}
        isSpeechEnabled={isSpeechEnabled}
        onToggleVoice={handleToggleVoice}
        onToggleSpeech={toggleSpeech}
      />
    </>,
    document.body
  );
}
