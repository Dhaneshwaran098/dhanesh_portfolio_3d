"use client";

import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useState } from "react";
import PortfolioPage from "@/components/ui/PortfolioPage";
import TransitionOverlay from "@/components/ui/TransitionOverlay";
import { useReducedMotion } from "@/components/ui/useReducedMotion";

// Loaded on demand, so visitors who get no intro never download the 3D code.
const HologramScene = dynamic(() => import("@/components/3d/HologramScene"), { ssr: false });

/** Runs the 3D intro, then hands over to the portfolio page laid out behind it. */
export default function PortfolioExperience() {
  const reducedMotion = useReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  const [introStage, setIntroStage] = useState<"intro" | "transitioning" | "completed">("intro");
  const [isTransitioning, setIsTransitioning] = useState(false);
  // With reduced motion the intro is skipped outright, and does not start later if the setting is turned off mid-visit.
  if (reducedMotion && introStage !== "completed") setIntroStage("completed");
  const stage = reducedMotion ? "completed" : introStage;

  // During the intro the page is out of the flow, so there is nothing to scroll. Showing the (empty) scrollbar anyway
  // gives the hidden page its final width, so its heading is already exactly where the particles will land.
  useLayoutEffect(() => {
    if (stage === "intro") {
      document.body.style.overflowY = "scroll";
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflowY = "";
    }
    return () => {
      document.body.style.overflowY = "";
    };
  }, [stage]);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  const handleStartTransition = useCallback(() => {
    if (introStage === "completed" || isTransitioning) return;
    setIsTransitioning(true);
    setIntroStage("transitioning");
    setTimeout(() => {
      setIntroStage("completed");
      setIsTransitioning(false);
    }, 500);
  }, [introStage, isTransitioning]);

  const handleReplay = useCallback(() => {
    setIsTransitioning(true);
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => {
      setIntroStage("intro");
      setIsTransitioning(false);
    }, 450);
  }, []);

  return (
    <>
      {/* 3D WebGL Hologram Experience */}
      {stage !== "completed" && (
        <div
          className={`hologram-experience ${stage === "transitioning" ? "hologram-experience--fading" : ""}`}
          aria-label="Dhaneshwaran 3D Hologram Introduction"
        >
          <HologramScene ready={sceneReady} onReady={handleSceneReady} onComplete={handleStartTransition} />
          {!sceneReady && (
            <div className="intro-loading" role="status" aria-live="polite">
              <span className="intro-loading__mark" aria-hidden="true" />
              <span>Loading</span>
            </div>
          )}
        </div>
      )}

      {/* Skip Intro, and the fade into a replay */}
      <TransitionOverlay
        darken={isTransitioning && stage === "completed"}
        onSkip={handleStartTransition}
        showSkipButton={stage === "intro"}
      />

      {/* Laid out but hidden during the intro: the particles read the hero's text positions, and crawlers its content */}
      <div
        className={
          stage === "intro"
            ? "opacity-0 pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
            : stage === "transitioning"
            ? "opacity-80 pointer-events-none scale-100 blur-0 relative z-10 transition-all duration-700 ease-out"
            : "opacity-100 pointer-events-auto relative z-10"
        }
        style={{ visibility: stage === "intro" ? "hidden" : "visible" }}
        aria-hidden={stage === "intro"}
      >
        <PortfolioPage onReplayIntro={reducedMotion ? undefined : handleReplay} smoothScroll={stage === "completed" && !reducedMotion} />
      </div>
    </>
  );
}
