"use client";

import { useThree } from "@react-three/fiber";
import { useMemo } from "react";

export type Quality = {
  /** Narrow / touch-class viewport. */
  mobile: boolean;
  /** Planar reflection on the floor (an extra scene render). */
  reflector: boolean;
  /** Bloom post-processing. */
  bloom: boolean;
  /** MSAA samples for the effect composer. */
  msaa: number;
};

/** One place that decides what a given viewport can afford. Tuned further in the optimization stage. */
export function useQuality(): Quality {
  const width = useThree((state) => state.size.width);
  return useMemo(() => {
    const mobile = width < 700;
    return { mobile, reflector: !mobile, bloom: true, msaa: mobile ? 0 : 4 };
  }, [width]);
}
