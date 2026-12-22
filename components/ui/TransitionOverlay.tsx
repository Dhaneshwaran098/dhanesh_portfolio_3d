"use client";

import { useEffect, useState } from "react";

type TransitionOverlayProps = {
  isTransitioning: boolean;
  onSkip: () => void;
  showSkipButton: boolean;
};

export default function TransitionOverlay({
  isTransitioning,
  onSkip,
  showSkipButton,
}: TransitionOverlayProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!isTransitioning) {
      return;
    }
    // Peak energy burst for ~140ms then dissipate
    const timer1 = setTimeout(() => {
      setFading(true);
    }, 140);
    const timer2 = setTimeout(() => {
      setFading(false);
    }, 600);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [isTransitioning]);

  const showOverlay = isTransitioning || fading;

  return (
    <>
      {/* Skip Intro Button */}
      {showSkipButton && (
        <div className="fixed top-6 right-6 z-40 animate-fade-in">
          <button
            type="button"
            onClick={onSkip}
            className="px-4 py-2 rounded-full border border-purple-500/40 hover:border-[#e2b065]/80 bg-[#0c0817]/80 hover:bg-[#150d28]/90 text-purple-200 hover:text-white font-mono text-[11px] tracking-widest uppercase transition-all backdrop-blur-md shadow-[0_0_20px_rgba(168,85,247,0.2)] active:scale-95 cursor-pointer flex items-center gap-2"
          >
            <span>SKIP INTRO</span>
            <span className="text-[#e2b065] font-bold">⏭</span>
          </button>
        </div>
      )}

      {/* Subtle Optical Flare / Anamorphic Streak at Handoff */}
      {showOverlay && (
        <div
          className={`fixed inset-0 z-50 pointer-events-none transition-all duration-500 ease-out flex items-center justify-center ${
            !fading
              ? "opacity-100"
              : "opacity-0"
          }`}
        >
          {/* Soft violet/gold energy wave */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-950/30 via-[#e2b065]/10 to-purple-950/30 mix-blend-screen" />
          
          {/* Anamorphic horizontal optical streak */}
          <div className="w-[100vw] h-[2px] bg-gradient-to-r from-transparent via-[#ffd9a0] to-transparent blur-[1px] opacity-75 shadow-[0_0_20px_#d39a48]" />
        </div>
      )}
    </>
  );
}
