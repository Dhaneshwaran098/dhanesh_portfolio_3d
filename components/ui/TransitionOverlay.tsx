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
            className="px-4 py-2 rounded-full border border-line-strong hover:border-[#e2b065]/80 bg-surface/80 hover:bg-raised/90 text-body hover:text-white text-sm transition-all backdrop-blur-md active:scale-95 cursor-pointer flex items-center gap-2"
          >
            <span>Skip intro</span>
            <span className="text-gold-300" aria-hidden="true">→</span>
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
          <div className="absolute inset-0 bg-gradient-to-r from-violet-950/30 via-[#e2b065]/10 to-violet-950/30 mix-blend-screen" />
          
          {/* Anamorphic horizontal optical streak */}
          <div className="w-[100vw] h-[2px] bg-gradient-to-r from-transparent via-[#ffd9a0] to-transparent blur-[1px] opacity-75" />
        </div>
      )}
    </>
  );
}
