import type { MouseEvent } from "react";

const MAX_TILT = 2; // degrees

function track(event: MouseEvent<HTMLElement>) {
  if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
  const { style } = event.currentTarget;
  const box = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  style.setProperty("--glow-x", `${x}px`);
  style.setProperty("--glow-y", `${y}px`);
  // Pointer position from -0.5 to 0.5, for layers that shift by their own distance
  style.setProperty("--pointer-x", (x / box.width - 0.5).toFixed(3));
  style.setProperty("--pointer-y", (y / box.height - 0.5).toFixed(3));
  style.setProperty("--tilt-x", `${((0.5 - y / box.height) * 2 * MAX_TILT).toFixed(2)}deg`);
  style.setProperty("--tilt-y", `${((x / box.width - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
}

function release(event: MouseEvent<HTMLElement>) {
  for (const name of ["--tilt-x", "--tilt-y", "--pointer-x", "--pointer-y"]) {
    event.currentTarget.style.removeProperty(name);
  }
}

/** Spread onto a `.glow-card`. Writes CSS variables directly, so moving the pointer never re-renders React. */
export const pointerGlow = { onMouseMove: track, onMouseLeave: release };
