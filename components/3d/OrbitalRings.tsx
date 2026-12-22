"use client";

/* eslint react-hooks/refs: "off" -- R3F refs are imperative scene handles. */

import type { IntroRefs } from "@/components/3d/IntroRefs";
import { ArcGlow, Indexer, NotchedRing, Spinner } from "@/components/3d/ProjectorParts";

/** Heights the timeline moves the rings between: docked on the housing, and raised around the beam. */
export const LIFT = {
  outer: { docked: -2.2, raised: -1.44, tilt: 0.085 },
  inner: { docked: -1.98, raised: -1.14, tilt: -0.12 },
} as const;

const UPRIGHT: [number, number, number] = [-Math.PI / 2, 0, 0];

/**
 * Two gold optical rings. They sit on the housing until the timeline lifts them (position.y) and levels
 * them into the beam (rotation.x); their own turning is separate so the two motions never fight.
 */
export default function OrbitalRings({ refs }: { refs: IntroRefs }) {
  return (
    <>
      <group ref={refs.liftOuter} position={[0, LIFT.outer.docked, 0]}>
        <group rotation={UPRIGHT}>
          <Indexer divisions={24} period={1.9}>
            <NotchedRing inner={1.42} outer={1.5} depth={0.04} finish="gold" ticks={{ inner: 1.472, outer: 1.498, count: 180 }} />
            <ArcGlow radius={1.445} z={0.029} tube={0.0035} delay={0.72} arcs={[{ start: 0.3, length: 1.2 }, { start: 3.44, length: 1.2 }]} />
          </Indexer>
        </group>
      </group>
      <group ref={refs.liftInner} position={[0, LIFT.inner.docked, 0]}>
        <group rotation={UPRIGHT}>
          <Spinner speed={-0.16}>
            <NotchedRing inner={1.12} outer={1.17} depth={0.026} finish="champagne" />
          </Spinner>
        </group>
      </group>
    </>
  );
}
