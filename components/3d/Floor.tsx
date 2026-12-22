"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- shader uniforms are driven from the R3F frame loop. */

import { MeshReflectorMaterial } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending } from "three";
import type { ShaderMaterial } from "three";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { projectorScaleFor } from "@/components/3d/panelSpec";
import type { Quality } from "@/components/3d/quality";

export const FLOOR_Y = -2.5;

const ringVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFragment = /* glsl */ `
  uniform float uPower;
  uniform float uTime;
  varying vec2 vUv;

  float line(float r, float radius, float width) {
    return exp(-pow((r - radius) / width, 2.0));
  }

  void main() {
    // World units: the plane is 10 across, so r is in scene units from the projector axis.
    float r = length(vUv - 0.5) * 10.0;
    float fade = 1.0 - smoothstep(3.2, 4.9, r);

    float angle = atan(vUv.y - 0.5, vUv.x - 0.5);
    float violet = line(r, 2.1, 0.008) * 0.4
                 + line(r, 3.05, 0.007) * 0.2;

    // Gold inlays are broken into arcs, like metal set into the floor and catching the light.
    float arcA = smoothstep(-0.15, 0.35, sin(angle * 2.0 + 0.6));
    float arcB = smoothstep(0.1, 0.5, sin(angle * 3.0 - 1.1));
    float gold = line(r, 2.36, 0.009) * (0.16 + 0.84 * arcA) * 0.85
               + line(r, 3.62, 0.008) * (0.12 + 0.88 * arcB) * 0.5;

    // A pulse leaves the base every few seconds and dissolves outward.
    float phase = fract(uTime * 0.2);
    float pulseRadius = 1.9 + phase * 2.9;
    float pulse = line(r, pulseRadius, 0.055) * (1.0 - phase) * (1.0 - phase) * smoothstep(0.02, 0.22, phase);

    // Light spilled on the floor right under the base.
    // Light from the beam grazes the floor. The housing shades the strip right beside it.
    float shade = smoothstep(1.72, 2.5, r);
    float spill = exp(-pow(max(r - 1.7, 0.0) * 0.95, 2.0)) * shade * 0.085;

    vec3 light = vec3(0.5, 0.22, 1.2) * (violet + pulse * 0.2 + spill) + vec3(1.2, 0.82, 0.44) * gold;
    gl_FragColor = vec4(light * fade * uPower, 1.0);
  }
`;

/** Concentric light lines and pulses on the floor, powered by the same value that drives the beam light. */
function FloorRings({ refs }: { refs: IntroRefs }) {
  const material = useRef<ShaderMaterial>(null);
  const fit = useThree((state) => projectorScaleFor(state.size.width / state.size.height));
  useFrame(({ clock }) => {
    if (!material.current) return;
    const light = refs.beamLight.current;
    const power = light ? Math.min(light.intensity / 12, 1.5) : 0;
    material.current.uniforms.uPower.value = power;
    material.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh position={[0, FLOOR_Y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={fit} renderOrder={1}>
      <planeGeometry args={[10, 10]} />
      <shaderMaterial
        ref={material}
        vertexShader={ringVertex}
        fragmentShader={ringFragment}
        uniforms={{ uPower: { value: 0 }, uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

const shadowFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 6.0;
    // Dense where the plates meet the floor, opening out softly: contact shadow plus ambient occlusion.
    float contact = 1.0 - smoothstep(1.8, 2.02, r);
    float ambient = 1.0 - smoothstep(1.8, 2.25, r);
    gl_FragColor = vec4(0.0, 0.0, 0.0, max(contact * 0.95, ambient * ambient * 0.6));
  }
`;

/** Grounds the projector: darkens the floor and its reflections where the housing blocks the light. */
function ContactShadow() {
  const fit = useThree((state) => projectorScaleFor(state.size.width / state.size.height));
  return (
    <mesh position={[0, FLOOR_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={fit}>
      <planeGeometry args={[6, 6]} />
      <shaderMaterial vertexShader={ringVertex} fragmentShader={shadowFragment} transparent depthWrite={false} />
    </mesh>
  );
}

export default function Floor({ refs, quality }: { refs: IntroRefs; quality: Quality }) {
  return (
    <>
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        {quality.reflector ? (
          <MeshReflectorMaterial
            color="#16161a"
            metalness={0.6}
            roughness={0.85}
            resolution={1024}
            blur={[420, 140]}
            mixBlur={1}
            mixStrength={190}
            mixContrast={1}
            depthScale={0.6}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.5}
            mirror={0.92}
          />
        ) : (
          <meshStandardMaterial color="#040405" metalness={0.2} roughness={0.78} />
        )}
      </mesh>
      <ContactShadow />
      <FloorRings refs={refs} />
    </>
  );
}
