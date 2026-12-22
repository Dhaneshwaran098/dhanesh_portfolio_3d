"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Web Speech API interface declarations
interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultList {
  [index: number]: {
    [index: number]: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onstart: (() => void) | null;
  onspeechend?: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

/** Turns a Markdown reply into something that sounds right when read aloud */
function toSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?(?:```|$)/g, " (code example) ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*[•\-*]\s+/gm, "")
    .replace(/[*_#`~]/g, "")
    // End each line with a pause so list items don't run together
    .replace(/([^\s.!?:,;])\s*\n+/g, "$1. ")
    .replace(/\s+/g, " ")
    .trim();
}

function describeVoiceError(event: unknown): string | null {
  switch ((event as { error?: string } | null)?.error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked. Allow it in your browser settings, or type instead.";
    case "no-speech":
      return "I didn't hear anything. Tap the microphone to try again.";
    case "audio-capture":
      return "No microphone was found. You can type your question instead.";
    case "aborted":
      return null;
    default:
      return "Voice input isn't available right now. You can type your question instead.";
  }
}

export function useNovaVoice(onTranscript?: (text: string) => void) {
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // Between the end of speech and the transcript arriving
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false); // default muted
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isActiveRef = useRef(false);
  // Read when a reply arrives, so muting while NOVA is thinking takes effect
  const speechEnabledRef = useRef(false);
  // The utterance now playing; late events from a cancelled one are ignored
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const win = window as unknown as WindowWithSpeech;
    const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    // Defer state update to avoid cascading render warning
    const timer = setTimeout(() => setIsVoiceSupported(true), 0);
    let recognition: SpeechRecognitionInstance | null = null;
    // Some browsers deliver the final result more than once per session
    let hasTranscript = false;

    const finish = () => {
      isActiveRef.current = false;
      setIsListening(false);
      setIsTranscribing(false);
    };

    try {
      recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        hasTranscript = false;
        setIsListening(true);
      };
      recognition.onspeechend = () => {
        setIsListening(false);
        setIsTranscribing(true);
      };
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (!transcript || hasTranscript) return;
        hasTranscript = true;
        onTranscript?.(transcript);
      };
      recognition.onerror = (event: unknown) => {
        console.warn("[NOVA Voice] Speech recognition error:", (event as { error?: string })?.error ?? event);
        setVoiceError(describeVoiceError(event));
        finish();
      };
      recognition.onend = finish;

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn("[NOVA Voice] Recognition init failed:", err);
    }

    return () => {
      clearTimeout(timer);
      recognitionRef.current = null;
      if (recognition) {
        recognition.onresult = recognition.onerror = recognition.onend = null;
        recognition.abort?.();
      }
    };
  }, [onTranscript]);

  const stopSpeaking = useCallback(() => {
    utteranceRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // Don't keep talking after NOVA is removed from the page
  useEffect(() => stopSpeaking, [stopSpeaking]);

  const startListening = () => {
    if (!recognitionRef.current || isActiveRef.current) return;
    // Otherwise the microphone picks up NOVA's own voice
    stopSpeaking();
    setVoiceError(null);
    isActiveRef.current = true;
    try {
      recognitionRef.current.start();
    } catch (err) {
      isActiveRef.current = false;
      console.warn("[NOVA Voice] Start error:", err);
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current || !isActiveRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.warn("[NOVA Voice] Stop error:", err);
    }
  };

  /** Ends listening and throws away anything heard so far */
  const cancelListening = useCallback(() => {
    if (isActiveRef.current) recognitionRef.current?.abort?.();
  }, []);

  const clearVoiceError = useCallback(() => setVoiceError(null), []);

  const speakText = useCallback(
    (text: string) => {
      if (!("speechSynthesis" in window) || !speechEnabledRef.current) return;

      stopSpeaking();
      const speech = toSpeech(text);
      if (!speech) return;

      try {
        const utterance = new SpeechSynthesisUtterance(speech);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;

        // Select a natural english voice if available
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(
          (v) => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha") || v.name.includes("Siri"))
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        const done = () => {
          if (utteranceRef.current !== utterance) return;
          utteranceRef.current = null;
          setIsSpeaking(false);
        };
        utterance.onstart = () => {
          if (utteranceRef.current === utterance) setIsSpeaking(true);
        };
        utterance.onend = done;
        utterance.onerror = done;

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("[NOVA Voice] Speech synthesis error:", err);
        stopSpeaking();
      }
    },
    [stopSpeaking]
  );

  const toggleSpeech = () => {
    const next = !speechEnabledRef.current;
    speechEnabledRef.current = next;
    setIsSpeechEnabled(next);
    if (!next) stopSpeaking();
  };

  return {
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
  };
}
