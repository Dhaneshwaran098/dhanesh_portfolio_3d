"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import PortfolioPage from "@/components/ui/PortfolioPage";
import TransitionOverlay from "@/components/ui/TransitionOverlay";
import { useReducedMotion } from "@/components/ui/useReducedMotion";

// Loaded on demand, so visitors who get no intro never download the 3D code.
const HologramScene = dynamic(() => import("@/components/3d/HologramScene"), { ssr: false });

/** Seconds of looking at the loader before the intro is given up. Time in a background tab does not count. */
const LOADING_LIMIT = 15;

let webglAvailable: boolean | undefined;

/** Tried once, on a throwaway canvas: the 3D library throws if it cannot get a WebGL 2 context. */
function canUseWebGL() {
  if (webglAvailable === undefined) {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      webglAvailable = context !== null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglAvailable = false;
    }
  }
  return webglAvailable;
}

const neverChanges = () => () => {};
const assumeAvailable = () => true;

function SceneFailed({ onFail }: { onFail: () => void }) {
  useEffect(onFail, [onFail]);
  return null;
}

/** Catches a scene that fails to download, start or render, so it can never take the page down with it. */
const SceneBoundary = catchError(({ onFail }: { onFail: () => void }) => <SceneFailed onFail={onFail} />);

/** Runs the 3D intro, then hands over to the portfolio page laid out behind it. */
export default function PortfolioExperience() {
  const reducedMotion = useReducedMotion();
  const webgl = useSyncExternalStore(neverChanges, canUseWebGL, assumeAvailable);
  const [sceneFailed, setSceneFailed] = useState(false);
  const introElement = useRef<HTMLDivElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [introStage, setIntroStage] = useState<"intro" | "transitioning" | "completed">("intro");
  const [isTransitioning, setIsTransitioning] = useState(false);
  // With reduced motion the intro is skipped outright, and does not start later if the setting is turned off mid-visit.
  // The same goes for a browser that cannot draw it.
  const noIntro = reducedMotion || !webgl || sceneFailed;
  if (noIntro && introStage !== "completed") setIntroStage("completed");
  const stage = noIntro ? "completed" : introStage;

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
  const handleSceneFailed = useCallback(() => setSceneFailed(true), []);

  const handleStartTransition = useCallback(() => {
    if (introStage === "completed" || isTransitioning) return;
    setIsTransitioning(true);
    setIntroStage("transitioning");
    setTimeout(() => {
      setIntroStage("completed");
      setIsTransitioning(false);
    }, 500);
  }, [introStage, isTransitioning]);

  // Graphics lost part-way would leave the rest of the intro black, so the page takes over at once.
  useEffect(() => {
    const element = introElement.current;
    if (stage !== "intro" || !element) return;
    // This event does not bubble, but it can be caught on its way down to the canvas.
    element.addEventListener("webglcontextlost", handleStartTransition, true);
    return () => element.removeEventListener("webglcontextlost", handleStartTransition, true);
  }, [stage, handleStartTransition]);

  // A scene that neither starts nor fails must not hold the loader up forever.
  useEffect(() => {
    if (stage !== "intro" || sceneReady) return;
    let waited = 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") waited += 1;
      if (waited >= LOADING_LIMIT) handleSceneFailed();
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, sceneReady, handleSceneFailed]);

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
          ref={introElement}
          className={`hologram-experience ${stage === "transitioning" ? "hologram-experience--fading" : ""}`}
          aria-label="Dhaneshwaran 3D Hologram Introduction"
        >
          <SceneBoundary onFail={handleSceneFailed}>
            <HologramScene ready={sceneReady} onReady={handleSceneReady} onComplete={handleStartTransition} />
          </SceneBoundary>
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
        <PortfolioPage onReplayIntro={noIntro ? undefined : handleReplay} smoothScroll={stage === "completed" && !reducedMotion} />
      </div>
    </>
  );
}
