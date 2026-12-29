"use client";

import { useEffect, useRef, useState } from "react";
import { attachSphere, SPHERE_MARGIN } from "./novaSphere";

export type NovaState = "idle" | "thinking" | "responding" | "listening" | "speaking" | "error";

interface NovaCoreProps {
  state?: NovaState;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = { sm: "h-8 w-8", md: "h-[68px] w-[68px]", lg: "h-32 w-32" };
const CANVAS_STYLE = { inset: `${(1 - SPHERE_MARGIN) * 50}%`, width: `${SPHERE_MARGIN * 100}%`, height: `${SPHERE_MARGIN * 100}%` };

/** NOVA's sphere. The CSS version underneath shows until the live one is drawn, and stays if WebGL is unavailable. */
export default function NovaCore({ state = "idle", size = "md", className = "" }: NovaCoreProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sphere = useRef<ReturnType<typeof attachSphere> | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    const attached = attachSphere(canvas.current, "idle", setIsLive);
    sphere.current = attached;
    return () => attached.detach();
  }, []);

  useEffect(() => sphere.current?.setState(state), [state]);

  return (
    <div
      className={`nova-sphere relative shrink-0 select-none ${SIZES[size]} ${className}`}
      data-state={state}
      data-live={isLive}
      aria-hidden="true"
    >
      <span className="nova-sphere__glass" />
      <canvas ref={canvas} className="nova-sphere__canvas" style={CANVAS_STYLE} />
    </div>
  );
}
