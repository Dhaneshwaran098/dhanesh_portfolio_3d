"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- R3F scene refs are mutated only in its frame loop. */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, Color, DoubleSide, ExtrudeGeometry, ShaderMaterial } from "three";
import type { Group, Mesh, MeshBasicMaterial } from "three";
import HoloGlobe from "@/components/3d/HoloGlobe";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { EROSION_GLSL, HOT_GOLD, HOT_VIOLET, erodeBasic, hdr, makeMetal } from "@/components/3d/materials";
import { PANEL_HEIGHT, PANEL_WIDTH, panelBand, panelCorners, panelScaleFor, panelShape } from "@/components/3d/panelSpec";
import { GLOBE_GRID, createPanelTextures, gridToPanel } from "@/components/3d/panelUI";
import type { PanelFonts, PanelTextures } from "@/components/3d/panelUI";

/* Depth layers, back to front of the 3D hologram chassis (z, panel-local).
   With 0.34 units of physical depth, rotation produces deep, unmistakable 3D parallax
   between rear frame, rear laser grid, glass core, UI cards, text typography, and the HoloGlobe. */
const Z = {
  rearFrame: -0.14,
  rearGrid: -0.075,
  surface: 0.01,
  content: 0.13,
  scan: 0.165,
  frontFrame: 0.14,
  globe: 0.13,
} as const;

const GLOBE_POS = gridToPanel(GLOBE_GRID.x, GLOBE_GRID.y);

const glassVertex = /* glsl */ `
  uniform float uTime;
  uniform float uDisintegrate;
  varying vec3 vPos;
  varying vec2 vRest;
  varying vec3 vNormalObj;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec3 displaced = position;
    if (uDisintegrate > 0.0) {
      // 1. High-frequency structural vibration and edge tearing
      float jitter = sin(dot(position.xy, vec2(18.5, 62.3)) * 12.0 + uTime * 24.0);
      displaced += normal * jitter * uDisintegrate * 0.03;
      displaced.x += sin(position.y * 28.0 + uTime * 17.0) * uDisintegrate * 0.02;
      displaced.y += cos(position.x * 24.0 + uTime * 19.0) * uDisintegrate * 0.016;
    }
    vPos = displaced;
    vRest = position.xy;
    vNormalObj = normal;
    vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * Volumetric glass shader engineered for unmistakable 3D depth and edge-on visibility.
 * When viewed from the front, it provides crystal transparency with iridescent sheen.
 * When disintegrating, it develops digital scanline glitches and dissolves into particles.
 */
const glassFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform float uDisintegrate;
  uniform vec2 uSize;
  varying vec3 vPos;
  varying vec2 vRest;
  varying vec3 vNormalObj;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${EROSION_GLSL}

  vec3 iridescence(float t) {
    vec3 violet = vec3(0.52, 0.22, 0.95);
    vec3 magenta = vec3(0.92, 0.28, 0.88);
    vec3 champagne = vec3(0.98, 0.72, 0.38);
    float a = 0.5 + 0.5 * sin(6.2831 * t);
    float b = 0.5 + 0.5 * sin(6.2831 * (t + 0.37));
    return mix(mix(violet, magenta, a * 0.55), champagne, b * 0.16);
  }

  // Analytic studio matching the scene's light cards: warm strips above and to the sides, violet from below.
  vec3 studio(vec3 d) {
    float strip = exp(-pow((d.y - 0.42) * 7.0, 2.0)) * smoothstep(-0.7, 0.5, d.x);
    float side = exp(-pow((d.x + 0.62) * 6.0, 2.0));
    float under = smoothstep(0.1, -0.8, d.y);
    return vec3(1.0, 0.93, 0.84) * (strip * 1.3 + side * 0.8) + vec3(0.42, 0.20, 0.95) * under * 0.6;
  }

  void main() {
    vec2 uv = vPos.xy / uSize + 0.5;
    float left = erosionLeft(vRest);
    if (left < 0.0) discard;

    vec3 n = normalize(vNormalView);
    vec3 v = normalize(vViewDir);
    float ndv = min(abs(dot(n, v)), 1.0);
    float fres = pow(1.0 - ndv, 2.2);
    
    // Faces versus the slab's thickness and bevels
    float isFace = step(0.55, abs(vNormalObj.z));

    vec2 p = vPos.xy;
    float edgeDist = min(min(uv.x, 1.0 - uv.x) * uSize.x, min(uv.y, 1.0 - uv.y) * uSize.y);

    // Light arriving from the projector: strongest where the beam enters, continuing upward as faint shafts.
    vec2 fromBeam = vec2(p.x, p.y + 2.35);
    float reach = exp(-max(length(fromBeam) - 0.9, 0.0) * 1.35);
    float spread = fromBeam.x / max(fromBeam.y, 0.2);
    float shafts = 0.72 + 0.28 * sin(spread * 21.0 + sin(spread * 9.0 + uTime * 0.2) * 2.0);
    float lit = reach * shafts * exp(-spread * spread * 1.1);

    // Restrained raster and thin-film interference; both fade out before they could alias.
    float scanPhase = p.y * 150.0 - uTime * 1.6;
    float scan = (0.5 + 0.5 * sin(scanPhase)) * (1.0 - smoothstep(0.8, 2.4, fwidth(scanPhase)));
    float film = 0.5 + 0.5 * sin(length(p - vec2(1.7, 1.5)) * 9.0 + fres * 14.0 - uTime * 0.25);

    // Faces: near-black glass. Only light that has a source is added to it.
    vec3 faceLight = vec3(0.30, 0.085, 0.95) * lit * 0.085 * (0.8 + 0.4 * scan);
    faceLight += vec3(0.14, 0.09, 0.30) * scan * 0.008;
    faceLight += iridescence(film * 0.6 + uv.x * 0.4) * (0.005 + fres * 0.055) * film;
    faceLight += vec3(0.42, 0.18, 0.95) * exp(-edgeDist * 16.0) * 0.03;

    // Edge of the slab: clear, with light gathering along its two arrises as in thick optical glass.
    float arris = smoothstep(0.1, 0.172, abs(vPos.z));
    vec3 sideLight = vec3(0.17, 0.10, 0.42) * (0.02 + arris * 0.1 + reach * 0.22) + vec3(0.72, 0.68, 0.70) * arris * (0.02 + fres * 0.14);

    vec3 facing = dot(n, v) < 0.0 ? -n : n;
    // Surface reflection (Schlick, n = 1.5) of the studio lights.
    float schlick = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
    // The lights are close to a wide panel, so each point sees them at a slightly different angle. That keeps a
    // reflection to a band which slides across the glass as it turns, rather than washing over all of it at once.
    vec3 near = vec3(p.x * 0.2 + p.y * 0.08, p.y * 0.12, 0.0) * isFace;
    vec3 reflection = studio(reflect(-v, facing) + near) * schlick;
    // Light refracted through the slab. A slightly different index per channel splits it into colour at the edges.
    vec3 refraction = vec3(
      studio(refract(-v, facing, 1.0 / 1.46)).r,
      studio(refract(-v, facing, 1.0 / 1.51)).g,
      studio(refract(-v, facing, 1.0 / 1.57)).b
    ) * mix(0.035, 0.003, isFace);

    vec3 color = mix(sideLight, faceLight, isFace) + reflection * mix(1.0, 0.45, isFace) + refraction;

    // Where the glass is being built or eroded it burns violet, with gold at the very edge.
    float edge = erosionEdge(left);
    color += mix(vec3(0.5, 0.18, 1.5), vec3(1.7, 1.02, 0.46), edge * edge) * edge * 0.55;

    gl_FragColor = vec4(color * min(uPower, 1.15), 1.0);
  }
`;

/** Rear layer: a fine, faint dot matrix. It exists to give the glass something to parallax against. */
const rearGridFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform vec2 uSize;
  varying vec2 vUv;
  ${EROSION_GLSL}
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    if (erosionLeft(p) < 0.0) discard;
    vec2 cell = abs(fract(p * 10.0) - 0.5);
    float dots = 1.0 - smoothstep(0.05, 0.11, length(cell));
    vec2 border = smoothstep(vec2(0.0), vec2(0.12), vUv) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - vUv);
    float wave = 0.7 + 0.3 * sin(p.x * 1.6 - uTime * 0.9);
    vec3 color = vec3(0.30, 0.17, 0.72) * dots * 0.1;
    gl_FragColor = vec4(color * border.x * border.y * wave * min(uPower, 1.0), 1.0);
  }
`;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

function loadFonts(): Promise<PanelFonts> {
  const style = getComputedStyle(document.documentElement);
  const sans = `${style.getPropertyValue("--font-geist-sans").trim() || "Arial"}, Arial, sans-serif`;
  const mono = `${style.getPropertyValue("--font-geist-mono").trim() || "monospace"}, monospace`;
  return Promise.all([
    document.fonts.load(`600 24px ${sans}`),
    document.fonts.load(`500 14px ${sans}`),
    document.fonts.load(`500 12px ${mono}`),
  ])
    .then(() => ({ sans, mono }))
    .catch(() => ({ sans, mono }));
}

type HologramPanelProps = { refs: IntroRefs };

export default function HologramPanel({ refs }: HologramPanelProps) {
  const glassShader = useRef<ShaderMaterial>(null);
  const rearGridShader = useRef<ShaderMaterial>(null);
  const scanline = useRef<Mesh>(null);
  const surfaceMaterial = useRef<MeshBasicMaterial>(null);
  const contentMaterial = useRef<MeshBasicMaterial>(null);
  const edgeMaterials = useRef<Array<MeshBasicMaterial | null>>([]);
  const scanMaterial = useRef<MeshBasicMaterial>(null);
  const travelingPulse = useRef<Mesh>(null);
  const secondPulse = useRef<Mesh>(null);
  const globePower = useRef(0);
  const globe = useRef<Group>(null);
  const { size, pointer, gl } = useThree();
  const mobile = size.width < 700;
  const [textures, setTextures] = useState<PanelTextures | null>(null);

  const geometries = useMemo(() => {
    // 1. Thick solid volumetric glass slab (depth 0.28, total 0.35 with bevels)
    const slab = new ExtrudeGeometry(panelShape(0), {
      depth: 0.28,
      curveSegments: 1,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.024,
      bevelSegments: 3,
    });
    slab.translate(0, 0, -0.14);

    // 2. Front and Rear Machined Chassis Frames (depth 0.04 each)
    const frameOptions = {
      depth: 0.04,
      curveSegments: 1,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 2,
    };
    const rimFront = new ExtrudeGeometry(panelBand(0.088, 0.024), frameOptions);
    rimFront.translate(0, 0, Z.frontFrame);

    const rimRear = new ExtrudeGeometry(panelBand(0.095, 0.02), frameOptions);
    rimRear.translate(0, 0, Z.rearFrame - 0.04);

    // The thin gold perimeter, standing just proud of the black chrome that carries it.
    const goldLine = new ExtrudeGeometry(panelBand(0.07, 0.046), { ...frameOptions, bevelThickness: 0.006, bevelSize: 0.004 });
    goldLine.translate(0, 0, Z.frontFrame + 0.016);
    const goldLineRear = new ExtrudeGeometry(panelBand(0.07, 0.046), { ...frameOptions, bevelThickness: 0.006, bevelSize: 0.004 });
    goldLineRear.translate(0, 0, Z.rearFrame - 0.056);

    // 3. Flat rim light lines for front and rear
    const flat = { depth: 0.012, curveSegments: 1, bevelEnabled: false } as const;
    const innerLineFront = new ExtrudeGeometry(panelBand(0.022, 0.016), flat);
    innerLineFront.translate(0, 0, Z.frontFrame + 0.042);

    const outerLineFront = new ExtrudeGeometry(panelBand(0.094, 0.089), flat);
    outerLineFront.translate(0, 0, Z.frontFrame + 0.042);

    const innerLineRear = new ExtrudeGeometry(panelBand(0.022, 0.016), flat);
    innerLineRear.translate(0, 0, Z.rearFrame - 0.042);

    const outerLineRear = new ExtrudeGeometry(panelBand(0.095, 0.086), flat);
    outerLineRear.translate(0, 0, Z.rearFrame - 0.042);

    // 4. Slim corner plates
    const cornersFront = panelCorners(0.094, 0.036).map((shape) => {
      const corner = new ExtrudeGeometry(shape, { ...frameOptions, depth: 0.05 });
      corner.translate(0, 0, Z.frontFrame + 0.014);
      return corner;
    });

    // 5. Side Structural Pillars / Struts spanning the Z thickness (-0.14 to +0.14)
    const halfW = PANEL_WIDTH / 2 + 0.06;
    const halfH = PANEL_HEIGHT / 2 + 0.06;
    const pillarPositions: Array<[number, number]> = [
      [-halfW + 0.35, halfH],
      [halfW - 0.35, halfH],
      [-halfW + 0.35, -halfH],
      [halfW - 0.35, -halfH],
    ];

    return {
      slab,
      rimFront,
      rimRear,
      goldLine,
      goldLineRear,
      innerLineFront,
      outerLineFront,
      innerLineRear,
      outerLineRear,
      cornersFront,
      pillarPositions,
    };
  }, []);

  useEffect(
    () => () => {
      geometries.slab.dispose();
      geometries.rimFront.dispose();
      geometries.rimRear.dispose();
      geometries.goldLine.dispose();
      geometries.goldLineRear.dispose();
      geometries.innerLineFront.dispose();
      geometries.outerLineFront.dispose();
      geometries.innerLineRear.dispose();
      geometries.outerLineRear.dispose();
      for (const corner of geometries.cornersFront) corner.dispose();
    },
    [geometries],
  );

  useEffect(() => {
    let cancelled = false;
    let built: PanelTextures | null = null;
    loadFonts().then((fonts) => {
      if (cancelled) return;
      const pixelWidth = mobile ? 1536 : 2304;
      built = createPanelTextures(fonts, pixelWidth, Math.min(8, gl.capabilities.getMaxAnisotropy()));
      setTextures(built);
      refs.controls.current.artworkReady = true;
    });
    return () => {
      cancelled = true;
      built?.surface.dispose();
      built?.content.dispose();
    };
  }, [gl, mobile, refs]);

  const metals = useMemo(() => {
    const erosion = { uDissolve: { value: 0 }, uReveal: { value: 0 } };
    return {
      erosion,
      erode: erodeBasic(erosion),
      gold: makeMetal("gold", { grain: "frame", envMapIntensity: 1.25, erosion }),
      chrome: makeMetal("body", { grain: "frame", envMapIntensity: 1.6, erosion }),
    };
  }, []);
  useEffect(
    () => () => {
      metals.gold.dispose();
      metals.chrome.dispose();
    },
    [metals],
  );

  const lightColors = useMemo(() => [hdr("#a07ee8", 0.5), hdr("#7f62d8", 0.2)], []);
  // Held stable: the timeline animates these values, and a re-render must never put them back to zero.
  const glassUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0 },
      uDisintegrate: { value: 0 },
      uSize: { value: [PANEL_WIDTH, PANEL_HEIGHT] },
      uReveal: { value: 0 },
      uDissolve: { value: 0 },
    }),
    [],
  );
  const contentTint = useMemo(() => new Color(), []);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const glass = glassShader.current;
    if (glass) glass.uniforms.uTime.value = time;
    if (rearGridShader.current) rearGridShader.current.uniforms.uTime.value = time;

    // One value (the timeline's uPower) stages every layer: glass, cards, text, grid, globe.
    const power = glass ? glass.uniforms.uPower.value : 0;
    const disintegrate = glass?.uniforms.uDisintegrate ? glass.uniforms.uDisintegrate.value : 0;
    if (rearGridShader.current) {
      rearGridShader.current.uniforms.uPower.value = power;
    }

    const disCohesion = clamp01(1.0 - disintegrate * 1.35) * clamp01((refs.controls.current.reveal - 0.75) * 4);
    metals.erosion.uDissolve.value = disintegrate;
    metals.erosion.uReveal.value = refs.controls.current.reveal;
    // R3F copies a material's uniforms on creation, so these two shaders are fed by value.
    for (const shader of [glass, rearGridShader.current]) {
      if (!shader) continue;
      shader.uniforms.uDissolve.value = disintegrate;
      shader.uniforms.uReveal.value = refs.controls.current.reveal;
    }
    globe.current?.scale.setScalar(Math.max(disCohesion, 0.001));
    travelingPulse.current?.scale.setScalar(Math.max(disCohesion, 0.001));
    secondPulse.current?.scale.setScalar(Math.max(disCohesion, 0.001));

    const flicker = 0.98 + Math.sin(time * 18) * 0.02;
    if (surfaceMaterial.current) surfaceMaterial.current.opacity = clamp01((power - 0.2) / 0.55) * 0.88;
    if (contentMaterial.current) {
      contentMaterial.current.opacity = clamp01((power - 0.45) / 0.5) * flicker;
      contentMaterial.current.color.copy(contentTint.setScalar(0.96 + Math.max(power - 1.0, 0) * 0.28));
    }
    for (const material of edgeMaterials.current) if (material) material.opacity = clamp01((power - 0.05) / 0.4);
    if (scanMaterial.current) scanMaterial.current.opacity = clamp01((power - 0.5) / 0.5) * 0.16 * disCohesion;
    globePower.current = clamp01((power - 0.62) / 0.5) * disCohesion;

    if (scanline.current) scanline.current.position.y = Math.sin(time * 0.32) * (PANEL_HEIGHT / 2 - 0.14);

    const inset = 0.05;
    const w = PANEL_WIDTH + inset * 2;
    const h = PANEL_HEIGHT + inset * 2;
    const perimeter = 2 * (w + h);
    const travel = ((time * 0.14) % 1) * perimeter;
    const place = (marker: Mesh | null, at: number, zOffset: number) => {
      if (!marker) return;
      let d = at;
      if (d < w) marker.position.set(-w / 2 + d, h / 2, zOffset);
      else if ((d -= w) < h) marker.position.set(w / 2, h / 2 - d, zOffset);
      else if ((d -= h) < w) marker.position.set(w / 2 - d, -h / 2, zOffset);
      else marker.position.set(-w / 2, -h / 2 + (d - w), zOffset);
    };
    place(travelingPulse.current, travel, Z.frontFrame + 0.045);
    place(secondPulse.current, (travel + perimeter / 2) % perimeter, Z.frontFrame + 0.045);

    const rig = refs.panelRig.current;
    if (!rig) return;

    rig.scale.setScalar(panelScaleFor(size.width / size.height));
    const floatOffset = Math.sin(time * 0.78) * 0.024;

    // During disintegration phase (5.85s+), add physical chassis vibration jitter
    const pMesh = refs.panel.current;
    if (pMesh && disintegrate > 0.01 && disintegrate < 0.96) {
      pMesh.position.x = (Math.sin(time * 27) * 0.006 + Math.cos(time * 34) * 0.004) * disintegrate;
      pMesh.position.y = 0.72 + floatOffset + Math.sin(time * 31) * 0.005 * disintegrate;
    }

    // In interactive mode (after intro finishes), pointer smoothly tilts rig
    if (refs.controls.current.interactive) {
      rig.position.x += (pointer.x * 0.16 - rig.position.x) * Math.min(delta * 1.6, 1);
      rig.position.y += (pointer.y * -0.06 + floatOffset - rig.position.y) * Math.min(delta * 1.2, 1);
      rig.rotation.y += (pointer.x * 0.075 - rig.rotation.y) * Math.min(delta * 1.5, 1);
      rig.rotation.x += (-pointer.y * 0.045 - rig.rotation.x) * Math.min(delta * 1.5, 1);
    } else {
      // During intro rotation sequence, pointer parallax is STRICTLY locked to prevent jitter
      rig.position.x += (0 - rig.position.x) * Math.min(delta * 1.5, 1);
      rig.position.y = floatOffset;
      rig.rotation.y += (0 - rig.rotation.y) * Math.min(delta * 1.5, 1);
      rig.rotation.x += (0 - rig.rotation.x) * Math.min(delta * 1.5, 1);
    }
  });

  return (
    <group ref={refs.panelRig}>
      <group ref={refs.panel} position={[0, 0.72, 0]} scale={0.001}>
        {/* 1. Volumetric Glass Core: 0.35 unit extruded slab with beveled edges */}
        <mesh geometry={geometries.slab} renderOrder={1}>
          <shaderMaterial
            ref={(material) => {
              glassShader.current = material;
              refs.panelShader.current = material;
            }}
            vertexShader={glassVertex}
            fragmentShader={glassFragment}
            uniforms={glassUniforms}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
            side={DoubleSide}
          />
        </mesh>

        {/* 2. Rear Holographic Laser Matrix (z = -0.075) */}
        <mesh position={[0, 0, Z.rearGrid]} renderOrder={2}>
          <planeGeometry args={[PANEL_WIDTH - 0.2, PANEL_HEIGHT - 0.2]} />
          <shaderMaterial
            ref={rearGridShader}
            vertexShader="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }"
            fragmentShader={rearGridFragment}
            uniforms={{
              uTime: { value: 0 },
              uPower: { value: 0 },
              uSize: { value: [PANEL_WIDTH - 0.2, PANEL_HEIGHT - 0.2] },
              uReveal: { value: 0 },
              uDissolve: { value: 0 },
            }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
            side={DoubleSide}
          />
        </mesh>

        {/* 3. Front Machined Chassis Frame (z = +0.14) */}
        <mesh geometry={geometries.rimFront} material={metals.chrome} />
        <mesh geometry={geometries.goldLine} material={metals.gold} />
        <mesh geometry={geometries.goldLineRear} material={metals.gold} />
        {geometries.cornersFront.map((geometry, index) => (
          <mesh key={`corner-front-${index}`} geometry={geometry} material={metals.chrome} />
        ))}

        {/* 4. Rear Machined Chassis Frame (z = -0.14) */}
        <mesh geometry={geometries.rimRear} material={metals.chrome} />

        {/* 5. Side Structural Pillars spanning across Z depth (from -0.14 to +0.14) */}
        {geometries.pillarPositions.map((pos, idx) => (
          <mesh key={`pillar-${idx}`} position={[pos[0], pos[1], 0]} material={metals.chrome}>
            <boxGeometry args={[0.03, 0.03, 0.28]} />
          </mesh>
        ))}

        {/* 6. Front Light Strips (Inner and Outer Rim) */}
        <mesh geometry={geometries.innerLineFront} renderOrder={5}>
          <meshBasicMaterial onBeforeCompile={metals.erode} ref={(m) => { edgeMaterials.current[0] = m; }} color={lightColors[0]} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh geometry={geometries.outerLineFront} renderOrder={5}>
          <meshBasicMaterial onBeforeCompile={metals.erode} ref={(m) => { edgeMaterials.current[1] = m; }} color={lightColors[1]} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>

        {/* 7. Rear Light Strips (Inner and Outer Rim) */}
        <mesh geometry={geometries.innerLineRear} renderOrder={5}>
          <meshBasicMaterial onBeforeCompile={metals.erode} ref={(m) => { edgeMaterials.current[2] = m; }} color={lightColors[1]} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh geometry={geometries.outerLineRear} renderOrder={5}>
          <meshBasicMaterial onBeforeCompile={metals.erode} ref={(m) => { edgeMaterials.current[3] = m; }} color={lightColors[1]} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>

        {/* 8. UI Artwork Layers (Cards at z = +0.065, Typography at z = +0.125) */}
        {textures && (
          <>
            <mesh position={[0, 0, Z.surface]} renderOrder={3}>
              <planeGeometry args={[PANEL_WIDTH, PANEL_HEIGHT]} />
              <meshBasicMaterial onBeforeCompile={metals.erode} ref={surfaceMaterial} map={textures.surface} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={DoubleSide} />
            </mesh>
            <mesh position={[0, 0, Z.content]} renderOrder={4}>
              <planeGeometry args={[PANEL_WIDTH, PANEL_HEIGHT]} />
              <meshBasicMaterial onBeforeCompile={metals.erode} ref={contentMaterial} map={textures.content} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
            </mesh>
          </>
        )}

        {/* 9. Floating Laser Scanline (z = +0.165) */}
        <mesh ref={scanline} position={[0, 0, Z.scan]} renderOrder={4}>
          <planeGeometry args={[PANEL_WIDTH - 0.24, 0.007]} />
          <meshBasicMaterial ref={scanMaterial} color={HOT_VIOLET} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={DoubleSide} />
        </mesh>

        {/* 10. True 3D HoloGlobe Floating at Front (z = +0.26) */}
        <group position={[GLOBE_POS[0], GLOBE_POS[1], Z.globe]}>
          <group ref={globe}>
            <HoloGlobe power={globePower} radius={0.17} />
          </group>
        </group>

        {/* 11. Light Travelling Around the Rim */}
        <mesh ref={travelingPulse}>
          <sphereGeometry args={[0.011, 12, 12]} />
          <meshBasicMaterial color={HOT_GOLD} toneMapped={false} />
        </mesh>
        <mesh ref={secondPulse}>
          <sphereGeometry args={[0.009, 10, 10]} />
          <meshBasicMaterial color={HOT_VIOLET} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

