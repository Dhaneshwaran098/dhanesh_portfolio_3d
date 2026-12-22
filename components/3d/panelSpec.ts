import { Path, Shape, Vector2 } from "three";

/** World-unit size of the glass area. 2:1, matching the reference composition. */
export const PANEL_WIDTH = 5.6;
export const PANEL_HEIGHT = 2.8;

/** Two chamfer sizes: the reference cuts opposite corners deeper than the other pair. */
export const CUT_LARGE = 0.22;
export const CUT_SMALL = 0.13;

/**
 * Outline of the panel, counter-clockwise, offset outward by `inset` (negative = inward).
 * A 45-degree chamfer offset by d changes its leg by d * (2 - sqrt(2)), which keeps every
 * offset outline exactly parallel to the base one so the rim, glass and glow layers register.
 */
export function panelPoints(inset = 0): Vector2[] {
  const hw = PANEL_WIDTH / 2 + inset;
  const hh = PANEL_HEIGHT / 2 + inset;
  const k = 2 - Math.SQRT2;
  const a = Math.max(CUT_LARGE + inset * k, 0.001);
  const b = Math.max(CUT_SMALL + inset * k, 0.001);
  return [
    new Vector2(-hw + b, -hh),
    new Vector2(hw - a, -hh),
    new Vector2(hw, -hh + a),
    new Vector2(hw, hh - b),
    new Vector2(hw - b, hh),
    new Vector2(-hw + a, hh),
    new Vector2(-hw, hh - a),
    new Vector2(-hw, -hh + b),
  ];
}

export function panelShape(inset = 0) {
  return new Shape(panelPoints(inset));
}

/** A band between two offset outlines, e.g. the metal rim or a thin light strip. */
export function panelBand(outerInset: number, innerInset: number) {
  const shape = new Shape(panelPoints(outerInset));
  shape.holes.push(new Path(panelPoints(innerInset)));
  return shape;
}

/** Slim plates that wrap the four chamfered corners, following the same offset outline as the frame. */
export function panelCorners(outerInset: number, innerInset: number, reach = 0.15): Shape[] {
  const outer = panelPoints(outerInset);
  const inner = panelPoints(innerInset);
  const count = outer.length;
  return [1, 3, 5, 7].map((a) => {
    const b = (a + 1) % count;
    const before = outer[a].clone().sub(outer[a - 1]).normalize().multiplyScalar(-reach);
    const after = outer[(b + 1) % count].clone().sub(outer[b]).normalize().multiplyScalar(reach);
    return new Shape([
      outer[a].clone().add(before),
      outer[a],
      outer[b],
      outer[b].clone().add(after),
      inner[b].clone().add(after),
      inner[b],
      inner[a],
      inner[a].clone().add(before),
    ]);
  });
}

/**
 * Scale that keeps the whole panel (rim included) inside the viewport width at rest distance.
 * Shared by the panel rig and the particle system so they always agree.
 */
export function panelScaleFor(aspect: number, fovDeg = 38, distance = 9.2) {
  const visibleWidth = 2 * distance * Math.tan((fovDeg * Math.PI) / 360) * aspect;
  return Math.min(1, Math.max(0.4, (0.9 * visibleWidth) / (PANEL_WIDTH + 0.2)));
}

/** Same idea for the projector: full size on wide screens, narrowed so the base never crops on phones. */
export function projectorScaleFor(aspect: number, fovDeg = 38, distance = 9.2) {
  const visibleWidth = 2 * distance * Math.tan((fovDeg * Math.PI) / 360) * aspect;
  return Math.min(1, Math.max(0.4, (0.88 * visibleWidth) / 3.9));
}
