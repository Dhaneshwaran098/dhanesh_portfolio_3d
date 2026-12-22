"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- Three.js objects are animated imperatively in the R3F frame loop. */

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import {
  AdditiveBlending,
  BoxGeometry,
  ExtrudeGeometry,
  InstancedMesh,
  LatheGeometry,
  Object3D,
  Shape,
  Vector2,
} from "three";
import type { Group, Material, ShaderMaterial } from "three";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { DIM_VIOLET, HOT_BLUE, HOT_GOLD, HOT_MAGENTA, HOT_VIOLET, HOT_WHITE, makeEmitter, makeMetal } from "@/components/3d/materials";
import type { Finish } from "@/components/3d/materials";

/* ------------------------------------------------------------------ */
/* Layout constants. Every surface height lives here so parts stay     */
/* registered to one another.                                          */
/* ------------------------------------------------------------------ */
export const DECK = {
  baseTop: -2.36, // top face of the widest tier
  midTop: -2.22, // top face of the middle tier
  upperTop: -2.118, // top face of the narrow tier
  wellFloor: -2.205, // floor of the optical well
  wellRadius: 0.545,
} as const;

/** Rings are built on the XY plane; -90deg about X makes their axis vertical (+z -> +y). */
const UPRIGHT: [number, number, number] = [-Math.PI / 2, 0, 0];

/* Profile is (radius, y), swept around Y. Small bevel steps give real chamfers rather than hard cylinders. */
const BODY_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [0.001, -2.5],
  [1.26, -2.5],
  [1.3, -2.49],
  [1.32, -2.465],
  [1.32, -2.39],
  [1.3, -2.368],
  [1.27, -2.36],
  [1.06, -2.36],
  [1.045, -2.352],
  [1.04, -2.34],
  [1.04, -2.24],
  [1.02, -2.222],
  [0.99, -2.22],
  [0.8, -2.22],
  [0.785, -2.212],
  [0.78, -2.2],
  [0.78, -2.135],
  [0.765, -2.12],
  [0.74, -2.118],
  [0.575, -2.118],
  [0.555, -2.125],
  [0.545, -2.14],
  [0.545, -2.19],
  [0.53, -2.205],
  [0.001, -2.205],
];

export function ProjectorBody() {
  const { geometry, chrome, gold } = useMemo(
    () => ({
      geometry: new LatheGeometry(BODY_PROFILE.map(([radius, y]) => new Vector2(radius, y)), 160),
      chrome: makeMetal("body", { grain: "turnedY", envMapIntensity: 1.5 }),
      gold: makeMetal("gold", { grain: "turnedZ", envMapIntensity: 1.6 }),
    }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      chrome.dispose();
      gold.dispose();
    },
    [geometry, chrome, gold],
  );

  return (
    <>
      <mesh geometry={geometry} material={chrome} />
      <ArmourPlates />
      {/* Gold seams set into the tier walls and shoulders. */}
      <mesh position={[0, -2.29, 0]} rotation={UPRIGHT} material={gold}>
        <torusGeometry args={[1.042, 0.007, 8, 160]} />
      </mesh>
      <mesh position={[0, -2.165, 0]} rotation={UPRIGHT} material={gold}>
        <torusGeometry args={[0.782, 0.006, 8, 160]} />
      </mesh>
    </>
  );
}

const PLATE_COUNT = 12;
/** Slanted outer face of a plate, from its lower edge to its shoulder, as (radius, y). */
const PLATE_LOW = [1.53, -2.452] as const;
const PLATE_HIGH = [1.41, -2.345] as const;

/** Faceted housing around the base: black chrome plates carrying gold trim, cooling fins and small light slits. */
function ArmourPlates() {
  const meshes = useMemo(() => {
    const chrome = makeMetal("body", { grain: "drawn", envMapIntensity: 1.5 });
    const gold = makeMetal("gold", { grain: "drawn", envMapIntensity: 1.6 });
    const steel = makeMetal("light", { grain: "drawn", envMapIntensity: 1.3 });
    const slit = makeEmitter(HOT_GOLD, 0.1);

    const profile = new Shape([
      new Vector2(1.3, -2.5),
      new Vector2(1.53, -2.5),
      new Vector2(...PLATE_LOW),
      new Vector2(...PLATE_HIGH),
      new Vector2(1.3, -2.345),
    ]);
    const plate = new ExtrudeGeometry(profile, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.012, bevelSegments: 3 });
    plate.translate(0, 0, -0.3);

    const slope = Math.atan2(PLATE_HIGH[1] - PLATE_LOW[1], PLATE_HIGH[0] - PLATE_LOW[0]);
    /** Instances of a box lying on the plates' slanted face. `along` is 0 (low edge) to 1 (shoulder). */
    const onFace = (size: [number, number, number], material: Material, spots: Array<{ plate: number; along: number; side: number }>) => {
      const mesh = new InstancedMesh(new BoxGeometry(...size), material, spots.length);
      const spoke = new Object3D();
      const part = new Object3D();
      spoke.add(part);
      spots.forEach((spot, index) => {
        spoke.rotation.y = (spot.plate / PLATE_COUNT) * Math.PI * 2;
        part.position.set(
          PLATE_LOW[0] + (PLATE_HIGH[0] - PLATE_LOW[0]) * spot.along + 0.008,
          PLATE_LOW[1] + (PLATE_HIGH[1] - PLATE_LOW[1]) * spot.along + 0.008,
          spot.side,
        );
        part.rotation.z = slope;
        spoke.updateMatrixWorld(true);
        mesh.setMatrixAt(index, part.matrixWorld);
      });
      return mesh;
    };

    const plates = new InstancedMesh(plate, chrome, PLATE_COUNT);
    const spoke = new Object3D();
    const all = Array.from({ length: PLATE_COUNT }, (_, index) => index);
    for (const index of all) {
      spoke.rotation.y = (index / PLATE_COUNT) * Math.PI * 2;
      spoke.updateMatrix();
      plates.setMatrixAt(index, spoke.matrix);
    }

    const finned = all.filter((index) => index % 2 === 0);
    const lit = all.filter((index) => index % 2 === 1);
    return [
      plates,
      // Gold trim along each shoulder.
      onFace([0.009, 0.012, 0.54], gold, all.map((index) => ({ plate: index, along: 0.94, side: 0 }))),
      // Cooling fins on every other plate.
      onFace([0.075, 0.016, 0.007], steel, finned.flatMap((index) => Array.from({ length: 13 }, (_, fin) => ({ plate: index, along: 0.44, side: (fin - 6) * 0.026 })))),
      // A framed light slit on the rest.
      onFace([0.03, 0.01, 0.27], steel, lit.map((index) => ({ plate: index, along: 0.42, side: 0 }))),
      onFace([0.007, 0.015, 0.24], slit, lit.map((index) => ({ plate: index, along: 0.42, side: 0 }))),
    ];
  }, []);

  useEffect(
    () => () => {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
        mesh.dispose();
      }
    },
    [meshes],
  );

  return (
    <>
      {meshes.map((mesh, index) => (
        <primitive key={index} object={mesh} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Rings                                                               */
/* ------------------------------------------------------------------ */

/** Turned ring with chamfered edges, axis along z. A lathe keeps the walls perfectly round; the doubled points keep the flats flat. */
function makeRingGeometry(inner: number, outer: number, depth: number) {
  const c = Math.min(depth * 0.22, (outer - inner) * 0.18);
  const h = depth / 2 + c;
  const e = c * 0.12;
  const profile = [
    [inner, 0], [inner, -h + c + e], [inner, -h + c], [inner + c, -h], [inner + c + e, -h],
    [outer - c - e, -h], [outer - c, -h], [outer, -h + c], [outer, -h + c + e],
    [outer, h - c - e], [outer, h - c], [outer - c, h], [outer - c - e, h],
    [inner + c + e, h], [inner + c, h], [inner, h - c], [inner, h - c - e], [inner, 0],
  ].map(([radius, y]) => new Vector2(radius, y));
  const geometry = new LatheGeometry(profile, 192);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

type NotchedRingProps = {
  inner: number;
  outer: number;
  depth: number;
  /** Raised teeth around the outer rim. */
  teeth?: number;
  finish?: Finish;
  ticks?: { inner: number; outer: number; count: number };
};

/** Machined ring: bevelled extrusion plus an instanced tooth ring. One draw call each. */
export function NotchedRing({ inner, outer, depth, teeth = 0, finish = "ring", ticks }: NotchedRingProps) {
  const { inner: tickInner, outer: tickOuter, count: tickCount } = ticks ?? {};
  const { geometry, material, toothMesh } = useMemo(() => {
    const ringGeometry = makeRingGeometry(inner, outer, depth);
    const ringMaterial = makeMetal(finish, { grain: "turnedZ", envMapIntensity: 1.5, ticks: tickInner && tickOuter && tickCount ? { inner: tickInner, outer: tickOuter, count: tickCount } : undefined });
    let instanced: InstancedMesh | null = null;
    if (teeth > 0) {
      const tangential = ((Math.PI * 2 * outer) / teeth) * 0.42;
      instanced = new InstancedMesh(new BoxGeometry(0.016, tangential, depth * 0.6), ringMaterial, teeth);
      const dummy = new Object3D();
      for (let index = 0; index < teeth; index += 1) {
        const angle = (index / teeth) * Math.PI * 2;
        dummy.position.set(Math.cos(angle) * (outer + 0.008), Math.sin(angle) * (outer + 0.008), 0);
        dummy.rotation.set(0, 0, angle);
        dummy.updateMatrix();
        instanced.setMatrixAt(index, dummy.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
    }
    return { geometry: ringGeometry, material: ringMaterial, toothMesh: instanced };
  }, [depth, finish, inner, outer, teeth, tickInner, tickOuter, tickCount]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      toothMesh?.geometry.dispose();
      toothMesh?.dispose();
    },
    [geometry, material, toothMesh],
  );

  return (
    <>
      <mesh geometry={geometry} material={material} />
      {toothMesh && <primitive object={toothMesh} />}
    </>
  );
}

type Arc = { start: number; length: number; tone?: "violet" | "magenta" | "blue" | "gold" };
const TONES = { violet: HOT_VIOLET, magenta: HOT_MAGENTA, blue: HOT_BLUE, gold: HOT_GOLD } as const;

/** Segmented emissive inlay sitting on a ring face. */
export function ArcGlow({ radius, z, arcs, tube = 0.004, delay = 0.35 }: { radius: number; z: number; arcs: Arc[]; tube?: number; delay?: number }) {
  const materials = useMemo(
    () => ({ violet: makeEmitter(TONES.violet, delay), magenta: makeEmitter(TONES.magenta, delay), blue: makeEmitter(TONES.blue, delay), gold: makeEmitter(TONES.gold, delay) }),
    [delay],
  );
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  return (
    <group position={[0, 0, z]}>
      {arcs.map((arc, index) => (
        <mesh key={index} rotation={[0, 0, arc.start]} material={materials[arc.tone ?? "violet"]}>
          <torusGeometry args={[radius, tube, 6, 96, arc.length]} />
        </mesh>
      ))}
    </group>
  );
}

/** Idle rotation about the ring axis. Separate from the ref group so GSAP and idle motion never fight. */
export function Spinner({ speed, children }: { speed: number; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += delta * speed;
  });
  return <group ref={group}>{children}</group>;
}

/**
 * Indexed rotation: hold, then move exactly one division with a smooth start and stop, like a watch movement
 * or an instrument turret. Phase comes from the clock, so it cannot drift.
 */
export function Indexer({ divisions, period, move = 0.7, direction = 1, children }: { divisions: number; period: number; move?: number; direction?: 1 | -1; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const cycle = clock.elapsedTime / period;
    const t = Math.min(((cycle % 1) * period) / move, 1);
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    group.current.rotation.z = (direction * (Math.floor(cycle) + eased) * Math.PI * 2) / divisions;
  });
  return <group ref={group}>{children}</group>;
}

/** The three rings on the deck. Outer and inner are the GSAP-activated pair; the middle one idles alone. */
export function DeckRings({ refs }: { refs: IntroRefs }) {
  return (
    <>
      {/* Outer activation ring on the widest tier. */}
      <group position={[0, DECK.baseTop + 0.016, 0]} rotation={UPRIGHT}>
        <group ref={refs.outerRing} scale={0.001}>
          <Spinner speed={0.11}>
            <NotchedRing inner={1.09} outer={1.25} depth={0.032} teeth={180} finish="ring" ticks={{ inner: 1.196, outer: 1.244, count: 180 }} />
            <ArcGlow
              radius={1.17}
              z={0.02}
              arcs={[
                { start: 0.2, length: 1.6 },
                { start: 2.4, length: 1.1, tone: "gold" },
                { start: 4.2, length: 1.7 },
              ]}
            />
          </Spinner>
        </group>
      </group>

      {/* Inner activation ring on the narrow tier. */}
      <group position={[0, DECK.upperTop + 0.02, 0]} rotation={UPRIGHT}>
        <group ref={refs.innerRing} scale={0.001}>
          <Spinner speed={-0.19}>
            <NotchedRing inner={0.6} outer={0.73} depth={0.04} finish="gold" ticks={{ inner: 0.69, outer: 0.724, count: 96 }} />
            <ArcGlow
              radius={0.665}
              z={0.026}
              delay={0.5}
              arcs={[
                { start: 0.9, length: 1.9 },
                { start: 3.7, length: 1.3, tone: "magenta" },
              ]}
            />
          </Spinner>
        </group>
      </group>

      {/* Middle collar: always present, turning at its own pace. */}
      <group position={[0, DECK.midTop + 0.012, 0]} rotation={UPRIGHT}>
        <Spinner speed={0.32}>
          <NotchedRing inner={0.83} outer={0.96} depth={0.024} />
          <DeckDetails />
        </Spinner>
      </group>
    </>
  );
}

/** Small emissive dashes inlaid on the middle ring's top face (local z), turning with it. Instanced: one draw call. */
export function DeckDetails() {
  const mesh = useMemo(() => {
    const count = 60;
    const instanced = new InstancedMesh(new BoxGeometry(0.034, 0.008, 0.006), makeEmitter(DIM_VIOLET, 0.25), count);
    const dummy = new Object3D();
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + Math.PI / count;
      dummy.position.set(Math.cos(angle) * 0.895, Math.sin(angle) * 0.895, 0);
      dummy.rotation.set(0, 0, angle);
      dummy.updateMatrix();
      instanced.setMatrixAt(index, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    return instanced;
  }, []);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as Material).dispose();
      mesh.dispose();
    },
    [mesh],
  );

  // Middle ring is 0.024 deep plus 0.007 of bevel each side, so its face is at z ~= 0.019; dashes are 0.006 thick.
  return <primitive object={mesh} position={[0, 0, 0.0225]} />;
}

/* ------------------------------------------------------------------ */
/* Optical stack                                                       */
/* ------------------------------------------------------------------ */

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowFragment = /* glsl */ `
  uniform float uPower;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float d = length((vUv - 0.5) * 2.0);
    float halo = exp(-d * d * 4.2) * 0.2;
    float a = halo * uPower * (0.96 + 0.04 * sin(uTime * 2.6));
    gl_FragColor = vec4(vec3(0.55, 0.24, 1.25), a * (1.0 - smoothstep(0.8, 1.0, d)));
  }
`;

/**
 * The emitter seen through the front element: a nine-blade iris that opens as power rises, over a stepped
 * (Fresnel) lens lit from below. One disc, so all of the detail is sub-millimetre accurate at any size.
 */
const irisFragment = /* glsl */ `
  uniform float uPower;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;
    float px = max(fwidth(d), 0.0005);

    // Iris: a polygon whose size and twist follow the power, as real blades do.
    float open = mix(0.05, 0.7, smoothstep(0.0, 1.0, uPower));
    float sector = 6.2831853 / 9.0;
    float angle = atan(p.y, p.x) + open * 1.5;
    float blade = floor(angle / sector);
    float local = mod(angle, sector) - sector * 0.5;
    float edge = d * cos(local);
    float aperture = 1.0 - smoothstep(open - px, open + px, edge);

    // Blades: dark steel, each catching a little more or less light, with a bright ground edge.
    float shade = 0.5 + 0.5 * sin(blade * 2.4 + local * 3.0);
    vec3 steel = vec3(0.020, 0.017, 0.026) + vec3(0.05, 0.042, 0.055) * shade * smoothstep(0.2, 1.0, d);
    float ground = exp(-pow((edge - open) / 0.012, 2.0));
    vec3 blades = steel + vec3(0.85, 0.62, 0.36) * ground * 0.5 + vec3(0.34, 0.12, 0.85) * exp(-(edge - open) * 9.0) * 0.45 * uPower;

    // Lens: sawtooth rings, each brighter on the side that faces the axis.
    float groove = fract(d * 17.0);
    float relief = mix(mix(0.62, 1.18, groove), 0.9, smoothstep(0.25, 0.7, px * 17.0));
    float core = exp(-d * d * 90.0);
    float body = exp(-d * d * 5.5);
    float breath = 0.97 + 0.03 * sin(uTime * 2.1);
    vec3 light = vec3(0.40, 0.13, 1.15) * body * relief * 1.15 + vec3(1.0, 0.78, 1.5) * exp(-d * d * 26.0) * relief * 0.7 + vec3(2.0, 1.8, 2.1) * core;
    light += vec3(0.9, 0.6, 0.3) * exp(-pow((d - 0.47) / 0.012, 2.0)) * 0.6;

    gl_FragColor = vec4(mix(blades, light * uPower * breath, aperture), 1.0);
  }
`;

/** Emitter optics. Power follows the energy core, so everything lights up exactly when the timeline fires it. */
function LensGlow({ refs }: { refs: IntroRefs }) {
  const iris = useRef<ShaderMaterial>(null);
  const halo = useRef<ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (!iris.current || !halo.current) return;
    const core = refs.energyCore.current;
    const level = core ? Math.min(core.scale.x, 1.2) : 0;
    const power = level < 0.01 ? 0 : level;
    iris.current.uniforms.uPower.value = power;
    iris.current.uniforms.uTime.value = clock.elapsedTime;
    halo.current.uniforms.uPower.value = power;
    halo.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <>
      <mesh position={[0, DECK.wellFloor + 0.012, 0]} rotation={UPRIGHT}>
        <circleGeometry args={[0.53, 96]} />
        <shaderMaterial ref={iris} vertexShader={glowVertex} fragmentShader={irisFragment} uniforms={{ uPower: { value: 0 }, uTime: { value: 0 } }} toneMapped={false} />
      </mesh>
      <mesh position={[0, DECK.upperTop + 0.003, 0]} rotation={UPRIGHT}>
        <planeGeometry args={[1.9, 1.9]} />
        <shaderMaterial ref={halo} vertexShader={glowVertex} fragmentShader={glowFragment} uniforms={{ uPower: { value: 0 }, uTime: { value: 0 } }} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
    </>
  );
}

export function OpticalStack({ refs }: { refs: IntroRefs }) {
  const lip = useMemo(() => makeMetal("champagne", { envMapIntensity: 1.7 }), []);
  useEffect(() => () => lip.dispose(), [lip]);
  return (
    <group>
      {/* Barrel lip at the top of the well wall. */}
      <mesh position={[0, DECK.upperTop - 0.004, 0]} rotation={UPRIGHT} material={lip}>
        <torusGeometry args={[0.556, 0.018, 12, 128]} />
      </mesh>

      {/* Glass dome over the optics. Fresnel-style reflection comes from the environment map, not transmission. */}
      <mesh position={[0, DECK.wellFloor, 0]} scale={[1, 0.19, 1]}>
        <sphereGeometry args={[0.5, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#c9b6ff"
          transparent
          opacity={0.14}
          roughness={0.04}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.03}
          iridescence={0.5}
          iridescenceIOR={1.35}
          envMapIntensity={2.4}
          depthWrite={false}
        />
      </mesh>

      {/* Source core: the timeline scales this from nothing; bloom turns it into light. */}
      <mesh ref={refs.energyCore} position={[0, DECK.wellFloor + 0.02, 0]} scale={0.001}>
        <sphereGeometry args={[0.018, 24, 12]} />
        <meshBasicMaterial color={HOT_WHITE} toneMapped={false} />
      </mesh>

      <LensGlow refs={refs} />
    </group>
  );
}
