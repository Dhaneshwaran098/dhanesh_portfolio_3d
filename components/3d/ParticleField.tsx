"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- dynamic BufferAttributes are updated in useFrame. */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, BufferAttribute, Color, DynamicDrawUsage, Euler, ShaderMaterial, Vector3 } from "three";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { PANEL_HEIGHT, PANEL_WIDTH, panelScaleFor } from "@/components/3d/panelSpec";
import { releaseAt } from "@/components/3d/motionCurves";
import { CAMERA_FOV, HERO_CAMERA_Y, HERO_LOOK_Y, heroCameraZ } from "@/components/3d/cameraSpec";
import { generateAllHeroTargets, sampleHeroFromPage } from "@/components/3d/heroTargets";
import type { LandingTargets } from "@/components/3d/heroTargets";

function randomSeed(index: number, offset: number) {
  const value = Math.sin((index + offset) * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function makeAttribute(positions: Float32Array) {
  const attribute = new BufferAttribute(positions, 3);
  attribute.setUsage(DynamicDrawUsage);
  return attribute;
}

/** The panel's resting pose at the moment it breaks up (see IntroTimeline). Particles start on its surface. */
const HOLD_POSE = new Euler(-0.058, 0.384, 0.015);

/** When a point on the panel comes loose, 0..1. Same ordering as the shader's erosion front in materials.ts. */
function erosionOrder(x: number, y: number, random: number) {
  return Math.min(Math.hypot(x, y + 1.45) / 2.9 / 1.42, 1) * 0.62 + random * 0.38;
}

/** Vertical travel of the beam sparks: from the lens to the underside of the panel. */
const RISE_FROM = -1.86;
const RISE_TO = -0.72;

/** Convergence per text category, in `burst` units: when it starts, how far arrivals are spread, how long each takes. */
const ARRIVALS = [
  [1.42, 0.4, 1.08],
  [1.54, 0.36, 1.05],
  [1.62, 0.34, 1.02],
  [1.64, 0.3, 1.02],
] as const;

type ParticleFieldProps = { refs: IntroRefs };

// Custom Shader for Layered Background Stars with Organic Twinkling
const ambientVertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uPixel;
  uniform float uFocus;

  void main() {
    vColor = aColor;
    
    // Subtle organic twinkling modulation on alpha and size
    float twinkle = 0.76 + 0.24 * sin(uTime * (aSpeed * 2.8 + 1.2) + aPhase);
    vAlpha = uOpacity * twinkle;
    
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    float dist = -mvPosition.z;
    float dynamicSize = aSize * (0.86 + 0.14 * twinkle);
    // Shallow depth of field on the dust only: away from the hologram, points grow and thin out like lens bokeh.
    float size = max(dynamicSize * 620.0 / max(dist, 1.0), 1.0);
    float blur = min(abs(dist - uFocus) / max(dist, 1.0) * 2.0, 5.5);
    vAlpha *= pow(size / (size + blur), 1.25) * 1.25 * smoothstep(0.5, 1.8, dist);
    gl_PointSize = (size + blur) * uPixel;
  }
`;

const ambientFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;
    
    float glow = exp(-dist * dist * 14.0);
    float core = smoothstep(0.46, 0.0, dist);
    vec3 color = mix(vColor, vec3(1.0), core * 0.2);
    
    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;

// Custom Shader for Hero Typography with 1.85x Targeted Luminance & Violet Glow
const burstVertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aCategory;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vCategory;
  attribute float aGold;
  varying float vGold;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uPixel;
  uniform float uSettle;
  uniform float uFocus;
  uniform float uBurst;
  uniform float uDpr;
  attribute float aRelease;
  attribute float aLanded;

  void main() {
    vColor = aColor;
    vCategory = aCategory;
    vGold = aGold;
    // Gold flakes tumble: each flashes briefly as it catches the light, then settles to a steady shine.
    float glint = pow(0.5 + 0.5 * sin(uTime * (3.0 + aSize * 90.0) + aSize * 9000.0), 6.0);
    float metal = mix(0.55 + 1.5 * glint, 1.0, uSettle);
    vAlpha = uOpacity * mix(1.0, metal, aGold);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    float dist = -mvPosition.z;
    float size = min(aSize * 1000.0 / max(dist, 0.6), 14.0);
    float blur = min(abs(dist - uFocus) / max(dist, 0.6) * 5.0, 16.0) * (1.0 - uSettle);
    float flight = (size + blur) * uPixel;
    vAlpha *= mix(pow(size / (size + blur), 1.3), 1.0, uSettle);
    gl_PointSize = mix(flight, aLanded * uDpr, uSettle);
    // Particles passing right by the lens soften away instead of popping.
    vAlpha *= smoothstep(0.4, 2.4, dist);
    // Nothing is visible until the erosion front reaches it, then it fades up as the surface beneath it goes.
    vAlpha *= smoothstep(aRelease, aRelease + 0.05, uBurst);
  }
`;

const burstFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vCategory;
  varying float vGold;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;
    
    // Smooth Gaussian core and aura
    float glow = exp(-dist * dist * 12.0);
    float core = smoothstep(0.44, 0.0, dist);
    
    vec3 hot = mix(vec3(0.95, 0.9, 1.0), vec3(1.0, 0.9, 0.7), vGold);
    vec3 color = mix(vColor, hot, core * core * 0.22);
    
    // DHANESHWARAN (Cat 0): 1.85x luminous brightness boost with soft violet/white core & aura
    if (vCategory < 0.5) {
      color *= 0.95;
    } else if (vCategory < 1.5) {
      // FULL STACK DEVELOPER (Cat 1): 1.35x brightness
      color *= 0.62;
    }
    
    if (vCategory > 1.5) color *= 0.6;

    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;

export default function ParticleField({ refs }: ParticleFieldProps) {
  const { size, camera } = useThree();
  const isMobile = size.width < 700;

  // 1. Layered Background Star Volumes
  const farCount = isMobile ? 220 : 540;
  const midCount = isMobile ? 120 : 320;
  const foreCount = isMobile ? 35 : 95;
  const totalAmbient = farCount + midCount + foreCount;

  // 2. Projector Rising Beam Sparks
  const risingCount = isMobile ? 65 : 140;

  // 3. Disintegration & Morphing Hero Typography System
  const burstCount = isMobile ? 2600 : 5200;

  const panelScale = panelScaleFor(size.width / size.height);
  const panelHalfW = PANEL_WIDTH / 2;
  const panelHalfH = PANEL_HEIGHT / 2;

  // Custom Shader Material for Twinkling Background Stars
  const ambientShader = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: ambientVertexShader,
        fragmentShader: ambientFragmentShader,
        uniforms: {
          uOpacity: { value: 0 },
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uSettle: { value: 0 },
          uFocus: { value: 9.5 },
          uBurst: { value: 0 },
          uDpr: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  // Custom Shader Material for High-Luminance Typography Particles
  const burstShader = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: burstVertexShader,
        fragmentShader: burstFragmentShader,
        uniforms: {
          uOpacity: { value: 0 },
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uSettle: { value: 0 },
          uFocus: { value: 9.5 },
          uBurst: { value: 0 },
          uDpr: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(
    () => () => {
      ambientShader.dispose();
      burstShader.dispose();
    },
    [ambientShader, burstShader],
  );

  // Background layered 3D stars setup (violet/indigo dominant with subtle twinkling)
  const ambientData = useMemo(() => {
    const positions = new Float32Array(totalAmbient * 3);
    const colors = new Float32Array(totalAmbient * 3);
    const sizes = new Float32Array(totalAmbient);
    const phases = new Float32Array(totalAmbient);
    const speeds = new Float32Array(totalAmbient);

    const violet = new Color("#b366ff");
    const indigo = new Color("#7c66f8");
    const deep = new Color("#5b3fd6");
    const gold = new Color("#e6b469");

    for (let i = 0; i < totalAmbient; i += 1) {
      const offset = i * 3;
      let x = 0;
      let y = 0;
      let z = 0;
      let col = violet;
      let pSize = 0.02;

      if (i < farCount) {
        // Far Background: small dim stars across deep volume
        x = (randomSeed(i, 4) - 0.5) * 44;
        y = (randomSeed(i, 9) - 0.5) * 26;
        z = -36 + randomSeed(i, 2) * 22; // -36 to -14
        
        const colChoice = randomSeed(i, 11);
        if (colChoice < 0.52) col = indigo;
        else if (colChoice < 0.86) col = violet;
        else if (colChoice < 0.92) col = deep;
        else col = gold;

        pSize = 0.016 + randomSeed(i, 15) * 0.010;
      } else if (i < farCount + midCount) {
        // Midground: medium violet/indigo/blue particles with subtle parallax
        x = (randomSeed(i, 21) - 0.5) * 32;
        y = (randomSeed(i, 27) - 0.5) * 18;
        z = -14 + randomSeed(i, 33) * 16; // -14 to +2
        col = randomSeed(i, 37) < 0.16 ? gold : randomSeed(i, 38) > 0.4 ? violet : indigo;
        pSize = 0.024 + randomSeed(i, 41) * 0.012;
      } else {
        // Foreground: soft glowing particles floating near camera
        x = (randomSeed(i, 51) - 0.5) * 18;
        y = (randomSeed(i, 57) - 0.5) * 12;
        z = 2.0 + randomSeed(i, 63) * 6.5; // +2 to +8.5
        col = randomSeed(i, 67) < 0.3 ? gold : violet;
        pSize = 0.026 + randomSeed(i, 71) * 0.016;
      }

      positions[offset] = x;
      positions[offset + 1] = y;
      positions[offset + 2] = z;

      colors[offset] = col.r;
      colors[offset + 1] = col.g;
      colors[offset + 2] = col.b;

      sizes[i] = pSize;
      phases[i] = randomSeed(i, 79) * Math.PI * 2;
      speeds[i] = 0.3 + randomSeed(i, 83) * 0.7;
    }

    return {
      // The attribute's array is rewritten every frame, so motion is always computed from this untouched copy.
      base: positions.slice(),
      colors,
      sizes,
      phases,
      speeds,
      posAttr: makeAttribute(positions),
      colAttr: new BufferAttribute(colors, 3),
      sizeAttr: new BufferAttribute(sizes, 1),
      phaseAttr: new BufferAttribute(phases, 1),
      speedAttr: new BufferAttribute(speeds, 1),
    };
  }, [farCount, midCount, totalAmbient]);

  // Rising beam particles setup
  const risingData = useMemo(() => {
    const positions = new Float32Array(risingCount * 3);
    const speeds = new Float32Array(risingCount);
    const colors = new Float32Array(risingCount * 3);
    const violet = new Color("#b98aff");
    const gold = new Color("#f2bf74");
    for (let i = 0; i < risingCount; i += 1) {
      const offset = i * 3;
      positions[offset + 1] = RISE_FROM + randomSeed(i, 11) * (RISE_TO - RISE_FROM);
      speeds[i] = 0.16 + randomSeed(i, 7) * 0.34;
      (randomSeed(i, 31) < 0.36 ? gold : violet).toArray(colors, offset);
    }
    return { speeds, posAttr: makeAttribute(positions), colAttr: new BufferAttribute(colors, 3) };
  }, [risingCount]);

  // Where the particles land: the page's own heading, once its font is ready. Re-read if the window changes size.
  const [landing, setLanding] = useState<LandingTargets | null>(null);
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      setLanding(
        sampleHeroFromPage(burstCount, {
          width: Math.round(size.width),
          height: Math.round(size.height),
          fov: CAMERA_FOV,
          cameraY: HERO_CAMERA_Y,
          cameraZ: heroCameraZ(isMobile),
          lookY: HERO_LOOK_Y,
        }),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [burstCount, isMobile, size.height, size.width]);

  // Full 3D Disintegration and Staged Morphing Typography Particles
  const burstData = useMemo(() => {
    const positions = new Float32Array(burstCount * 3);
    const origins = new Float32Array(burstCount * 3);
    const velocities = new Float32Array(burstCount * 3);
    const colors = new Float32Array(burstCount * 3);
    const sizes = new Float32Array(burstCount);
    const categoriesFloat = new Float32Array(burstCount);

    const fallback = landing ? null : generateAllHeroTargets(burstCount, isMobile);
    const targets = landing?.targets ?? fallback!.targets;
    const categories = landing?.categories ?? fallback!.categories;
    const landed = new Float32Array(burstCount);
    const releases = new Float32Array(burstCount);
    const arcs = new Float32Array(burstCount);
    const arrivals = new Float32Array(burstCount);
    // The cloud is shaped to the frame: a phone is a tall, narrow window, so it spreads up rather than out.
    const reach = isMobile ? { x: 0.3, y: 0.62, z: 0.4 } : { x: 0.66, y: 0.62, z: 0.5 };
    let left = Infinity;
    let right = -Infinity;
    for (let i = 0; i < burstCount; i += 1) {
      left = Math.min(left, targets[i * 3]);
      right = Math.max(right, targets[i * 3]);
    }
    const point = new Vector3();

    const whiteViolet = [0.72, 0.62, 0.95];
    const softViolet = [0.5, 0.18, 1.0];
    const deepViolet = [0.32, 0.12, 0.95];
    const gold = [1.0, 0.47, 0.1];
    const golds = new Float32Array(burstCount);
    const nameHalfWidth = isMobile ? 1.34 : 2.6;

    for (let i = 0; i < burstCount; i += 1) {
      const offset = i * 3;
      const typeChoice = randomSeed(i, 89);
      let ox = 0;
      let oy = 0;
      let oz = 0;

      if (typeChoice < 0.28) {
        // 1. Chassis Outer Bevel Frame & Perimeter
        const edge = Math.floor(randomSeed(i, 97) * 4);
        const along = randomSeed(i, 101) * 2 - 1;
        ox = (edge < 2 ? along * panelHalfW : (edge === 2 ? -1 : 1) * panelHalfW) * panelScale;
        oy = (0.72 + (edge < 2 ? (edge === 0 ? -1 : 1) * panelHalfH : along * panelHalfH)) * panelScale;
        oz = (randomSeed(i, 103) - 0.5) * 0.28;
      } else if (typeChoice < 0.56) {
        // 2. Glass Core Interior Volume
        ox = (randomSeed(i, 107) - 0.5) * PANEL_WIDTH * panelScale;
        oy = (0.72 + (randomSeed(i, 109) - 0.5) * PANEL_HEIGHT) * panelScale;
        oz = (randomSeed(i, 113) - 0.5) * 0.26;
      } else if (typeChoice < 0.78) {
        // 3. The cards and the globe, where they sit on the panel (see panelUI)
        const cardArea = randomSeed(i, 127);
        if (cardArea < 0.85) {
          const side = cardArea < 0.45 ? -1 : 1;
          ox = side * (2.08 + (randomSeed(i, 131) - 0.5) * 0.95) * panelScale;
          oy = (0.72 + (randomSeed(i, 137) - 0.5) * 2.2) * panelScale;
          oz = 0.08 + (randomSeed(i, 139) - 0.5) * 0.06;
        } else {
          const v = randomSeed(i, 151) * Math.PI * 2;
          const r = 0.19 * Math.sqrt(randomSeed(i, 149));
          ox = (2.11 + r * Math.sin(v)) * panelScale;
          oy = (0.72 + 0.43 + r * Math.cos(v)) * panelScale;
          oz = 0.18 + (randomSeed(i, 157) - 0.5) * 0.12;
        }
      } else {
        // 4. The centre column: densest across the name, thinning out through the role, buttons and stats
        const down = randomSeed(i, 167);
        ox = (-0.02 + (randomSeed(i, 163) - 0.5) * 2.8) * panelScale;
        oy = (0.72 + 0.86 - down * down * 1.9) * panelScale;
        oz = 0.12 + (randomSeed(i, 173) - 0.5) * 0.04;
      }

      // Release order is read on the flat panel, then the point is carried into the panel's held pose.
      releases[i] = releaseAt(erosionOrder(ox / panelScale, oy / panelScale - 0.72, randomSeed(i, 241)));
      arcs[i] = 0.35 + randomSeed(i, 251) * 0.65;
      arrivals[i] = ((targets[offset] - left) / Math.max(right - left, 0.001)) * 0.6 + randomSeed(i, 257) * 0.4;
      point.set(ox / panelScale, oy / panelScale - 0.72, oz).applyEuler(HOLD_POSE);
      ox = point.x * panelScale;
      oy = (point.y + 0.72) * panelScale;
      oz = (point.z + 0.02) * panelScale;

      positions[offset] = ox;
      positions[offset + 1] = oy;
      positions[offset + 2] = oz;

      origins[offset] = ox;
      origins[offset + 1] = oy;
      origins[offset + 2] = oz;

      // 3D Explosion Velocity: Forward toward/past camera, outward radial, and upward
      const vChoice = randomSeed(i, 179);
      let vx = (ox / (panelHalfW * panelScale || 1)) * (1.8 + randomSeed(i, 181) * 2.2);
      let vy = ((oy - 0.72) / (panelHalfH * panelScale || 1)) * (1.5 + randomSeed(i, 183) * 2.5);
      let vz = 0;

      if (vChoice < 0.42) {
        // High-speed forward camera pass
        vz = 3.5 + randomSeed(i, 191) * 5.5;
        vx *= 0.65;
        vy *= 0.65;
      } else if (vChoice < 0.72) {
        // Sideways radial explosion
        vz = 0.8 + randomSeed(i, 193) * 2.2;
        vx *= 1.8;
      } else if (vChoice < 0.90) {
        // Upward energetic lift
        vy += 2.8 + randomSeed(i, 197) * 2.5;
        vz = 1.2 + randomSeed(i, 199) * 1.8;
      } else {
        // Projector aura linger
        vx *= 0.35;
        vy = -1.2 + (randomSeed(i, 211) - 0.5) * 0.8;
        vz = -0.5 + randomSeed(i, 223) * 1.5;
      }

      velocities[offset] = vx * reach.x;
      velocities[offset + 1] = vy * reach.y;
      velocities[offset + 2] = vz * reach.z;

      // Color & size distribution: soft violet/white core with subtle violet glow & cyan/magenta touches
      const cat = categories[i];
      categoriesFloat[i] = cat;
      let c = softViolet;
      let pSize = 0.024;

      if (cat === 0) {
        // Category 0: DHANESHWARAN (High visibility centerpiece)
        const colRand = randomSeed(i, 227);
        // The name resolves from silver-violet on the left to gold on the right, matching the panel and the page heading.
        const across = landing ? landing.tints[i] : Math.min(Math.max(targets[offset] / nameHalfWidth / 2 + 0.5, 0), 1);
        if (colRand < 0.05 + across * 0.85) c = gold;
        else if (colRand < 0.3) c = softViolet;
        else c = whiteViolet;
        pSize = 0.032 + randomSeed(i, 233) * 0.012;
      } else if (cat === 1) {
        // Category 1: FULL STACK DEVELOPER (High clarity cyan/violet)
        const colRand = randomSeed(i, 227);
        if (colRand < 0.12) c = gold;
        else if (colRand < 0.7) c = softViolet;
        else c = whiteViolet;
        pSize = 0.024 + randomSeed(i, 233) * 0.008;
      } else if (cat === 2) {
        // Category 2: Mission Statement (Subtle ambient readability)
        const colRand = randomSeed(i, 227);
        if (colRand < 0.70) c = softViolet;
        else c = deepViolet;
        pSize = 0.018 + randomSeed(i, 233) * 0.006;
      } else {
        // Category 3: Frame accents
        c = gold;
        pSize = 0.020 + randomSeed(i, 233) * 0.006;
      }

      if (c === gold) {
        golds[i] = 1;
        arcs[i] *= -1;
        // Metal is heavier than light: gold flies slower and stays closer to the frame it came from.
        velocities[offset] *= 0.72;
        velocities[offset + 1] *= 0.72;
        velocities[offset + 2] *= 0.72;
      }

      colors[offset] = c[0];
      colors[offset + 1] = c[1];
      colors[offset + 2] = c[2];

      // A few larger flakes and many fine ones give the cloud scale.
      const grade = randomSeed(i, 263);
      sizes[i] = pSize * (0.55 + grade * grade * grade * 1.9);
      landed[i] = landing ? landing.sizes[i] : cat === 0 ? 5 : 2.4;
    }

    return {
      positions,
      releases,
      arrivals,
      arcs,
      landedAttr: new BufferAttribute(landed, 1),
      releaseAttr: new BufferAttribute(releases, 1),
      origins,
      velocities,
      golds,
      goldAttr: new BufferAttribute(golds, 1),
      targets,
      categories,
      categoriesFloat,
      colors,
      sizes,
      posAttr: makeAttribute(positions),
      colAttr: new BufferAttribute(colors, 3),
      sizeAttr: new BufferAttribute(sizes, 1),
      catAttr: new BufferAttribute(categoriesFloat, 1),
    };
  }, [burstCount, isMobile, landing, panelHalfH, panelHalfW, panelScale]);

  const swirlAngle = useRef(0);

  useFrame(({ clock, gl }, delta) => {
    const time = clock.elapsedTime;
    // Sprite sizes are authored for a 720px-high view; scale them so the look holds at any size or pixel density.
    const pixel = (size.height * gl.getPixelRatio()) / 720;
    ambientShader.uniforms.uPixel.value = pixel;
    burstShader.uniforms.uPixel.value = pixel;
    const swirl = refs.controls.current.swirl || 0;
    const amount = refs.controls.current.burst || 0;

    ambientShader.uniforms.uTime.value = time;
    burstShader.uniforms.uTime.value = time;

    const settle = Math.min(Math.max((amount - 2.3) / 0.65, 0), 1);
    burstShader.uniforms.uSettle.value = settle * settle * (3 - 2 * settle);
    burstShader.uniforms.uBurst.value = amount;
    burstShader.uniforms.uDpr.value = gl.getPixelRatio();
    burstShader.uniforms.uFocus.value = camera.position.z;
    ambientShader.uniforms.uFocus.value = camera.position.z;
    swirlAngle.current += swirl * delta * 0.35;

    // 1. Animate Layered Background Stars with Parallax
    const ambPos = refs.ambient.current?.geometry.getAttribute("position");
    if (ambPos) {
      for (let i = 0; i < totalAmbient; i += 1) {
        const offset = i * 3;
        const phase = ambientData.phases[i];
        const spd = ambientData.speeds[i];
        const bx = ambientData.base[offset];
        const by = ambientData.base[offset + 1];
        const bz = ambientData.base[offset + 2];

        let x = bx + Math.sin(time * 0.25 * spd + phase) * 0.15;
        let y = by + Math.cos(time * 0.22 * spd + phase) * 0.12;
        let z = bz + Math.sin(time * 0.35 * spd + phase) * 0.25;

        // Camera parallax reaction
        x -= camera.position.x * 0.04 * (1.0 + (bz + 30) / 35);
        y -= (camera.position.y - 0.42) * 0.03 * (1.0 + (bz + 30) / 35);

        if (swirlAngle.current > 0) {
          const dist = Math.hypot(x, z);
          if (dist < 6.0) {
            const angle = Math.atan2(z, x) + swirlAngle.current * (1.0 - dist / 6.0);
            x = Math.cos(angle) * dist;
            z = Math.sin(angle) * dist;
          }
        }

        ambPos.setXYZ(i, x, y, z);
      }
      ambPos.needsUpdate = true;
    }

    // 2. Animate Rising Beam Sparks
    const risePos = refs.rising.current?.geometry.getAttribute("position");
    if (risePos) {
      for (let i = 0; i < risingCount; i += 1) {
        let y = risePos.getY(i) + risingData.speeds[i] * delta * refs.controls.current.particleSpeed;
        if (y > RISE_TO) y = RISE_FROM;
        // Each spark climbs its own helix, opening out with the beam. Gold and violet turn opposite ways.
        const p = (y - RISE_FROM) / (RISE_TO - RISE_FROM);
        const radius = (0.1 + randomSeed(i, 26) * 0.4) * (0.7 + p * 2.1);
        const turn = randomSeed(i, 14) * Math.PI * 2 + (randomSeed(i, 31) < 0.36 ? -1 : 1) * (time * 0.35 + p * 1.6);
        risePos.setXYZ(i, Math.cos(turn) * radius, y, Math.sin(turn) * radius * 0.7);
      }
      risePos.needsUpdate = true;
    }

    // 3. Staged Magnetic Typography Reorganization Physics
    const burstPos = refs.burst.current?.geometry.getAttribute("position");

    if (burstPos && amount > 0.01) {
      // Phase 1 (0.01 to 1.0): Hologram surface jitter and detachment
      // Phase 2 (1.0 to 2.0): 3D camera pass explosion
      // Phase 3 (2.0 to 3.0): Staged magnetic convergence into Hero typography

      for (let i = 0; i < burstCount; i += 1) {
        const offset = i * 3;
        // Each particle's own clock starts when it is released. It lifts off gently and is slowed by the air, so
        // it never stops dead: the pull towards the page takes over while it is still drifting.
        const release = burstData.releases[i];
        const flight = Math.min(Math.max((amount - release) / (2.5 - release), 0), 1);
        const flown = flight * (0.7 + flight * (1.6 - flight * 1.3)) * 2;
        const ox = burstData.origins[offset];
        const oy = burstData.origins[offset + 1];
        const oz = burstData.origins[offset + 2];

        // A slow, large-scale current. Neighbours feel the same push, so the cloud moves in sheets rather than as static.
        const current = flown * 0.17;
        const flownX = ox + burstData.velocities[offset] * flown + Math.sin(oy * 2.1 + oz * 5 + time * 0.9) * current;
        const scatteredY = oy + burstData.velocities[offset + 1] * flown + Math.sin(ox * 1.6 - time * 0.75) * current;
        const flownZ = oz + burstData.velocities[offset + 2] * flown;
        // Gold and violet wind around the beam axis in opposite directions, so the two streams cross and weave.
        const wind = (burstData.golds[i] ? -0.3 : 0.2) * flown;
        const windCos = Math.cos(wind);
        const windSin = Math.sin(wind);
        const scatteredX = flownX * windCos - flownZ * windSin;
        const scatteredZ = flownX * windSin + flownZ * windCos;

        // Target Typography coordinates (centered in front of camera at Z=0)
        const tx = burstData.targets[offset];
        const ty = burstData.targets[offset + 1];
        const tz = burstData.targets[offset + 2];

        // Staged convergence: the name first, then the role, then the quote. Within a line, arrival sweeps across like
        // handwriting. Every line is home by amount 3.
        const [from, spread, length] = ARRIVALS[burstData.categories[i]] ?? ARRIVALS[3];
        const stage = Math.min(Math.max((amount - from - burstData.arrivals[i] * spread) / length, 0), 1);
        const home = stage * stage * stage * (stage * (stage * 6 - 15) + 10);

        // They come home along shallow arcs, all curling the same way within a colour, and arrive with no speed left.
        const bow = Math.sin(home * Math.PI) * burstData.arcs[i] * 0.3;
        const curX = scatteredX + (tx - scatteredX) * home - (ty - scatteredY) * bow;
        const curY = scatteredY + (ty - scatteredY) * home + (tx - scatteredX) * bow;
        const curZ = scatteredZ + (tz - scatteredZ) * home;

        burstPos.setXYZ(i, curX, curY, curZ);
      }
      burstPos.needsUpdate = true;
    }
  });

  return (
    <>
      {/* 1. Layered 3D Background Star Field with Twinkling */}
      <points ref={refs.ambient} frustumCulled={false}>
        <bufferGeometry>
          <primitive object={ambientData.posAttr} attach="attributes-position" />
          <primitive object={ambientData.colAttr} attach="attributes-aColor" />
          <primitive object={ambientData.sizeAttr} attach="attributes-aSize" />
          <primitive object={ambientData.phaseAttr} attach="attributes-aPhase" />
          <primitive object={ambientData.speedAttr} attach="attributes-aSpeed" />
        </bufferGeometry>
        <primitive object={ambientShader} attach="material" />
      </points>

      {/* 2. Rising Optical Beam Data Sparks */}
      <points ref={refs.rising} frustumCulled={false}>
        <bufferGeometry>
          <primitive object={risingData.posAttr} attach="attributes-position" />
          <primitive object={risingData.colAttr} attach="attributes-color" />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.026}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>

      {/* 3. Hologram Disintegration -> Particle Cloud -> High-Luminance Hero Typography */}
      <points ref={refs.burst} position={[0, 0, 0]} frustumCulled={false}>
        <bufferGeometry>
          <primitive object={burstData.posAttr} attach="attributes-position" />
          <primitive object={burstData.colAttr} attach="attributes-aColor" />
          <primitive object={burstData.sizeAttr} attach="attributes-aSize" />
          <primitive object={burstData.releaseAttr} attach="attributes-aRelease" />
          <primitive object={burstData.landedAttr} attach="attributes-aLanded" />
          <primitive object={burstData.goldAttr} attach="attributes-aGold" />
          <primitive object={burstData.catAttr} attach="attributes-aCategory" />
        </bufferGeometry>
        <primitive object={burstShader} attach="material" />
      </points>
    </>
  );
}
