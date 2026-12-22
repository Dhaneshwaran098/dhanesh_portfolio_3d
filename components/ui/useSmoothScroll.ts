import Lenis from "lenis";
import { useEffect } from "react";

/** Eased wheel scrolling. Frames are requested only while a scroll is easing out, never while the page is still. */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let frame = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      frame = lenis.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      // Lenis measures from its last frame, so an idle gap would otherwise skip the whole ease.
      lenis.time = performance.now();
      frame = requestAnimationFrame(tick);
    };
    lenis.on("virtual-scroll", wake);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [enabled]);
}
