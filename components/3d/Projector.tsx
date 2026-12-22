"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- Three.js materials are animated imperatively inside the R3F frame loop. */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, DoubleSide, ShaderMaterial } from "three";
import type { Color, Mesh, MeshBasicMaterial } from "three";
import { FLOOR_Y } from "@/components/3d/Floor";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import OrbitalRings from "@/components/3d/OrbitalRings";
import { DeckRings, OpticalStack, ProjectorBody } from "@/components/3d/ProjectorParts";
import { PANEL_HEIGHT, panelScaleFor, projectorScaleFor } from "@/components/3d/panelSpec";

type ProjectorProps = { refs: IntroRefs };

const beamVertexShader = /* glsl */ `
  varying vec3 vPos;
  varying float vUp;
  varying vec3 vNormalView;
  varying vec3 vView;
  void main() {
    vPos = position;
    vUp = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * One shell of the beam. A cone seen edge-on contains less lit air than one seen face-on, so opacity follows
 * the facing angle: the silhouette melts away and nested shells read as a single volume.
 */
const beamFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  uniform float uShafts;
  uniform float uGold;
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying vec3 vPos;
  varying float vUp;
  varying vec3 vNormalView;
  varying vec3 vView;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }

  void main() {
    // Interpolation at shared edges can step just outside 0..1, which pow() turns into NaN.
    float up = clamp(vUp, 0.0, 1.0);
    float facing = pow(clamp(abs(dot(normalize(vNormalView), normalize(vView))), 0.0, 1.0), 1.7);

    // Shafts are keyed to direction around the axis, so they are straight, continuous and turn with the optics.
    vec2 dir = normalize(vPos.xz);
    float shaft = noise(dir * 7.0 + uTime * 0.05) * 0.55 + noise(dir * 19.0 - uTime * 0.07) * 0.45;
    float shafts = mix(1.0, smoothstep(0.28, 0.82, shaft) * 1.6, uShafts);

    // Fine dust drifting up through the light.
    float dust = 0.82 + 0.36 * noise(vec2(atan(dir.y, dir.x) * 5.0, vUp * 7.0 - uTime * 0.5));

    // Energy spreads over a growing area with height, then hands over to the panel.
    float falloff = mix(1.0, 0.24, pow(up, 0.7)) * smoothstep(0.0, 0.04, up) * (1.0 - smoothstep(0.8, 1.0, up));

    vec3 color = mix(uColor, uHot, pow(1.0 - up, 3.0));
    float glint = smoothstep(0.7, 0.86, noise(dir * 11.0 + 9.0 + uTime * 0.04));
    color = mix(color, vec3(1.05, 0.72, 0.4), glint * uGold);

    gl_FragColor = vec4(color, facing * shafts * dust * falloff * uStrength);
  }
`;

const BEAM_BASE = -1.86;

/** Outer spill, structured shafts, bright core. Radii are at the lens and at the panel. */
const BEAM_SHELLS = [
  { from: 0.56, to: 2.05, strength: 0.17, shafts: 0.55, gold: 0.0, color: [0.3, 0.09, 0.95], hot: [0.5, 0.24, 1.1] },
  { from: 0.42, to: 1.2, strength: 0.27, shafts: 1.0, gold: 0.6, color: [0.42, 0.15, 1.05], hot: [0.7, 0.45, 1.2] },
  { from: 0.13, to: 0.34, strength: 0.3, shafts: 0.25, gold: 0.15, color: [0.52, 0.26, 1.1], hot: [0.8, 0.62, 1.15] },
] as const;

/** Brightness of the beam, 0..1. The timeline narrows it when the panel is gone, and it fades out as it does. */
const beamLevel = (refs: IntroRefs) => Math.min(Math.max(((refs.beam.current?.scale.x ?? 1) - 0.32) / 0.6, 0), 1);

function BeamVolume({ refs, height }: { refs: IntroRefs; height: number }) {
  const materials = useMemo(
    () =>
      BEAM_SHELLS.map(
        (shell) =>
          new ShaderMaterial({
            vertexShader: beamVertexShader,
            fragmentShader: beamFragmentShader,
            uniforms: {
              uTime: { value: 0 },
              uStrength: { value: shell.strength },
              uShafts: { value: shell.shafts },
              uGold: { value: shell.gold },
              uColor: { value: [...shell.color] },
              uHot: { value: [...shell.hot] },
            },
            transparent: true,
            depthWrite: false,
            side: DoubleSide,
            blending: AdditiveBlending,
            toneMapped: false,
          }),
      ),
    [],
  );
  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useFrame(({ clock }) => {
    // A tall, narrow beam (phones) is seen through more lit air, so it is dimmed to the same overall brightness.
    const level = beamLevel(refs) * Math.min(1, (1.35 / height) ** 1.5);
    materials.forEach((material, index) => {
      material.uniforms.uTime.value = clock.elapsedTime;
      material.uniforms.uStrength.value = BEAM_SHELLS[index].strength * level;
    });
  });

  return (
    <>
      {BEAM_SHELLS.map((shell, index) => (
        <mesh key={index} position={[0, height / 2, 0]} material={materials[index]}>
          <cylinderGeometry args={[shell.to, shell.from, height, 96, 1, true]} />
        </mesh>
      ))}
    </>
  );
}

/** Drives every projector light source from the timeline's single power value. */
function useIgnition(refs: IntroRefs) {
  const emitters = useRef<MeshBasicMaterial[]>([]);
  useFrame(() => {
    const group = refs.projector.current;
    if (!group) return;
    if (emitters.current.length === 0) {
      const found = new Set<MeshBasicMaterial>();
      group.traverse((object) => {
        const material = (object as Mesh).material as MeshBasicMaterial | undefined;
        if (material?.userData?.emitter) found.add(material);
      });
      emitters.current = [...found];
    }
    const power = refs.controls.current.power;
    for (const material of emitters.current) {
      const { base, delay } = material.userData.emitter as { base: Color; delay: number };
      const t = Math.min(Math.max((power - delay) / 0.28, 0), 1);
      material.color.copy(base).multiplyScalar(t * t * (3 - 2 * t));
    }
  });
}

/** A fine ring of light climbs the beam and passes through the raised gold rings. */
function BeamPulse({ refs, height }: { refs: IntroRefs; height: number }) {
  const ring = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const p = (clock.elapsedTime * 0.55) % 1;
    ring.current.position.y = p * height;
    ring.current.scale.setScalar(0.55 + p * 1.1);
    (ring.current.material as MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * 0.14 * beamLevel(refs);
  });
  return (
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.62, 0.0025, 6, 96]} />
      <meshBasicMaterial color="#c9a2ff" transparent opacity={0} blending={AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

/** The housing was modelled as a low disc; this gives it the height of a real instrument while its foot stays on the floor. */
const HOUSING_SCALE: [number, number, number] = [1.22, 1.7, 1.22];
const HOUSING_LIFT = 2.5 * (HOUSING_SCALE[1] - 1);

export default function Projector({ refs }: ProjectorProps) {
  useIgnition(refs);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const fit = projectorScaleFor(aspect);
  const lens = FLOOR_Y + (BEAM_BASE - FLOOR_Y) * fit;
  // Bottom edge of the panel frame at rest, so the fan always ends where the glass begins.
  const beamHeight = (0.72 - PANEL_HEIGHT / 2 - 0.06) * panelScaleFor(aspect) - lens;

  return (
    <group ref={refs.projector} position={[0, 0, 0]} scale={0.001}>
      <group position={[0, FLOOR_Y * (1 - fit), 0]} scale={fit}>
        <group position={[0, HOUSING_LIFT, 0]} scale={HOUSING_SCALE}>
          <ProjectorBody />
          <DeckRings refs={refs} />
          <OpticalStack refs={refs} />
        </group>
        <OrbitalRings refs={refs} />
      </group>
      <group ref={refs.beam} position={[0, lens, 0]} scale={[1, 0.001, 1]}>
        <group scale={[fit, 1, fit]}>
          <BeamVolume refs={refs} height={beamHeight} />
          <BeamPulse refs={refs} height={beamHeight} />
        </group>
      </group>
    </group>
  );
}
