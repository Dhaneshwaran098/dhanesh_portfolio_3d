"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- Three.js objects are animated imperatively in the R3F frame loop. */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from "three";
import type { Group, MeshBasicMaterial } from "three";
import { HOT_GOLD, HOT_VIOLET, hdr } from "@/components/3d/materials";

const ORBIT_GOLD = hdr("#e8b566", 0.95);
const ORBIT_VIOLET = hdr("#a068ff", 1.0);

const vertexShader = /* glsl */ `
  attribute float aLand;
  attribute float aSeed;
  uniform float uScale;
  uniform float uSize;
  uniform float uPower;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Points sit on a unit sphere, so the position is also the outward normal.
    vec3 n = normalize(mat3(modelViewMatrix) * position);
    float facing = dot(n, normalize(-mv.xyz));
    float front = smoothstep(-0.3, 0.65, facing);
    float twinkle = 0.8 + 0.2 * sin(uTime * 2.1 + aSeed * 40.0);

    // Model scale is part of modelViewMatrix, so sprites shrink with the panel while it materialises.
    float modelScale = length(modelViewMatrix[0].xyz);
    float size = uSize * mix(0.55, 1.0, aLand) * (0.7 + aSeed * 0.6);
    gl_PointSize = max(size * modelScale * uScale / -mv.z, 1.0);

    vec3 ocean = vec3(0.30, 0.20, 1.0);
    vec3 land = mix(vec3(0.62, 0.36, 1.5), vec3(1.5, 0.78, 1.7), aSeed);
    vColor = mix(ocean, land, aLand) * (0.55 + 0.75 * front);
    vAlpha = (0.2 + 0.8 * front) * mix(0.42, 1.0, aLand) * twinkle * uPower;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

/** Loose continent-like mask. Not geographic; it just gives the dots believable landmasses. */
function land(x: number, y: number, z: number) {
  return Math.sin(x * 3.1 + Math.sin(y * 2.3) * 1.4) + Math.sin(z * 2.7 + x * 1.9) + Math.sin(y * 3.6 - z * 1.7 + Math.sin(x * 2.1));
}

function buildGlobe(count: number) {
  const positions: number[] = [];
  const lands: number[] = [];
  const seeds: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const phi = i * golden;
    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r;
    const isLand = land(x, y, z) > 0.55;
    // Ocean is thinned so continents read clearly. Deterministic hash keeps it stable across renders.
    const keep = isLand || (Math.sin(i * 12.9898) * 43758.5453) % 1 < 0.3;
    if (!keep) continue;
    positions.push(x, y, z);
    lands.push(isLand ? 1 : 0);
    seeds.push(Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("aLand", new BufferAttribute(new Float32Array(lands), 1));
  geometry.setAttribute("aSeed", new BufferAttribute(new Float32Array(seeds), 1));
  return geometry;
}

type HoloGlobeProps = {
  radius?: number;
  /** 0..1 reveal, written by the panel each frame. */
  power: MutableRefObject<number>;
};

export default function HoloGlobe({ radius = 0.44, power }: HoloGlobeProps) {
  const { size, viewport } = useThree();
  const mobile = size.width < 700;
  const geometry = useMemo(() => buildGlobe(mobile ? 1500 : 3400), [mobile]);
  const material = useRef<ShaderMaterial>(null);
  const spin = useRef<Group>(null);
  const ringA = useRef<Group>(null);
  const ringB = useRef<Group>(null);
  const ringMaterials = useRef<Array<MeshBasicMaterial | null>>([]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }, delta) => {
    const p = power.current;
    if (material.current) {
      material.current.uniforms.uTime.value = clock.elapsedTime;
      material.current.uniforms.uPower.value = p;
      material.current.uniforms.uScale.value = size.height * viewport.dpr * 0.5;
    }
    if (spin.current) spin.current.rotation.y += delta * 0.16;
    // Independent speeds and axes so the rings never look locked together.
    if (ringA.current) ringA.current.rotation.z += delta * 0.34;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.22;
    for (const ring of ringMaterials.current) if (ring) ring.opacity = p;
  });

  return (
    <group>
      <group rotation={[0.32, 0, 0.1]}>
        <group ref={spin} scale={radius}>
          <points geometry={geometry} renderOrder={4}>
            <shaderMaterial
              ref={material}
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              uniforms={{ uScale: { value: 500 }, uSize: { value: 0.08 }, uPower: { value: 0 }, uTime: { value: 0 } }}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </points>
        </group>
      </group>

      {/* Orbit rings, tilted differently and turning at different speeds. */}
      <group rotation={[1.22, 0.18, 0]}>
        <group ref={ringA}>
          <mesh renderOrder={5}>
            <torusGeometry args={[radius * 1.48, 0.0042, 6, 160]} />
            <meshBasicMaterial ref={(m) => { ringMaterials.current[0] = m; }} color={ORBIT_VIOLET} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
          </mesh>
          <mesh position={[radius * 1.48, 0, 0]} renderOrder={5}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshBasicMaterial color={HOT_GOLD} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <group rotation={[0.98, -0.55, 0.3]}>
        <group ref={ringB}>
          <mesh renderOrder={5}>
            <torusGeometry args={[radius * 1.82, 0.0032, 6, 180]} />
            <meshBasicMaterial ref={(m) => { ringMaterials.current[1] = m; }} color={ORBIT_GOLD} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
          </mesh>
          <mesh position={[-radius * 1.82, 0, 0]} renderOrder={5}>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshBasicMaterial color={HOT_VIOLET} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
