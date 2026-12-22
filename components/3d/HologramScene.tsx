"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- R3F refs are imperative scene handles. */

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending } from "three";
import type { Group, Mesh, Points as ThreePoints, PointLight, ShaderMaterial } from "three";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { CAMERA_FOV, HERO_CAMERA_Y, HERO_LOOK_Y, heroCameraZ } from "@/components/3d/cameraSpec";
import Floor from "@/components/3d/Floor";
import HologramPanel from "@/components/3d/HologramPanel";
import IntroTimeline from "@/components/3d/IntroTimeline";
import ParticleField from "@/components/3d/ParticleField";
import Projector from "@/components/3d/Projector";
import { useQuality } from "@/components/3d/quality";
import PortfolioPage from "@/components/ui/PortfolioPage";
import TransitionOverlay from "@/components/ui/TransitionOverlay";

function useIntroRefs(): IntroRefs {
  const projector = useRef<Group>(null);
  const outerRing = useRef<Group>(null);
  const innerRing = useRef<Group>(null);
  const liftOuter = useRef<Group>(null);
  const liftInner = useRef<Group>(null);
  const energyCore = useRef<Mesh>(null);
  const beam = useRef<Group>(null);
  const panelRig = useRef<Group>(null);
  const panel = useRef<Group>(null);
  const panelShader = useRef<ShaderMaterial>(null);
  const beamLight = useRef<PointLight>(null);
  const rimLight = useRef<PointLight>(null);
  const ambient = useRef<ThreePoints>(null);
  const rising = useRef<ThreePoints>(null);
  const burst = useRef<ThreePoints>(null);
  const flash = useRef<Group>(null);
  const flashMaterial = useRef<ShaderMaterial>(null);
  const controls = useRef({
    interactive: false,
    burst: 0,
    particleSpeed: 1,
    swirl: 0,
    studio: 0,
    power: 0,
    reveal: 0,
    lookY: HERO_LOOK_Y,
    time: 0,
    duration: 8.9,
    phase: "void",
    panelRotX: -0.11,
    panelRotY: -0.38,
    panelRotZ: 0.025,
    panelPosX: 0,
    panelPosY: 0.58,
    panelPosZ: -0.15,
    camPosX: 0,
    camPosY: 0.42,
    camPosZ: 9.5,
    camFov: 38,
  });

  return useMemo(
    () => ({
      projector,
      outerRing,
      innerRing,
      liftOuter,
      liftInner,
      energyCore,
      beam,
      panelRig,
      panel,
      panelShader,
      beamLight,
      rimLight,
      ambient,
      rising,
      burst,
      flash,
      flashMaterial,
      controls,
    }),
    [],
  );
}

function FlashShader({ refs }: { refs: IntroRefs }) {
  const material = useRef<ShaderMaterial>(null);
  const { camera } = useThree();

  useFrame(() => {
    if (!refs.flash.current) return;
    refs.flash.current.position.copy(camera.position);
    refs.flash.current.quaternion.copy(camera.quaternion);
    refs.flash.current.translateZ(-1.1);
  });

  return (
    <group ref={refs.flash} scale={0.001}>
      <mesh>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={(current) => {
            material.current = current;
            refs.flashMaterial.current = current;
          }}
          vertexShader="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }"
          fragmentShader={`uniform float uOpacity; varying vec2 vUv; void main(){ float d=distance(vUv,vec2(0.5)); float glow=1.0-smoothstep(0.12,0.68,d); vec3 violet=vec3(0.52,0.18,0.98); vec3 cyan=vec3(0.25,0.85,1.0); vec3 white=vec3(0.95,0.92,1.0); vec3 tint=mix(violet,cyan,smoothstep(0.2,0.6,d)); vec3 color=mix(tint,white,glow*0.82); gl_FragColor=vec4(color,uOpacity*(0.55+glow*0.45)); }`}
          uniforms={{ uOpacity: { value: 0 } }}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

type StudioLight = { position: [number, number, number]; intensity: number; distance: number; color: string };

const STUDIO_LIGHTS: StudioLight[] = [
  // Violet fill from the front, low.
  { position: [-1.2, -1.3, 2.9], intensity: 1.3, distance: 5.5, color: "#a855f7" },
  // Warm rim pair: low and wide, so gold edges light up against the violet without washing it out.
  { position: [-3.4, -0.5, 1.8], intensity: 6, distance: 6, color: "#ffe0b8" },
  { position: [3.2, -0.6, 0.6], intensity: 5, distance: 5, color: "#ffe6c6" },
  // Upper fill: violet from behind, champagne from the key side.
  { position: [-3, 2.6, -2], intensity: 2.6, distance: 9, color: "#6a3dff" },
  { position: [3.6, 2.4, 1.8], intensity: 5, distance: 8, color: "#ffeace" },
];

/** Everything that lights the metal, faded up together by the timeline. Also carries the beam's light up to the panel. */
function StudioLights({ refs }: { refs: IntroRefs }) {
  const scene = useThree((state) => state.scene);
  const lights = useRef<Array<PointLight | null>>([]);
  const uplight = useRef<PointLight>(null);
  useFrame(() => {
    const studio = refs.controls.current.studio;
    scene.environmentIntensity = 0.8 * studio;
    lights.current.forEach((light, index) => {
      if (light) light.intensity = STUDIO_LIGHTS[index].intensity * studio;
    });
    if (uplight.current) uplight.current.intensity = (refs.beamLight.current?.intensity ?? 0) * 0.24;
  });
  return (
    <>
      {STUDIO_LIGHTS.map((light, index) => (
        <pointLight key={index} ref={(current) => { lights.current[index] = current; }} position={light.position} intensity={0} distance={light.distance} color={light.color} />
      ))}
      {/* Where the beam meets the panel: lights the underside of the frame and the raised rings. */}
      <pointLight ref={uplight} position={[0, -1.02, 0.55]} intensity={0} distance={3.2} color="#8a45ff" />
    </>
  );
}

function SceneContents({ refs, ready, onComplete }: { refs: IntroRefs; ready: boolean; onComplete: () => void }) {
  const quality = useQuality();

  useFrame(({ pointer }, delta) => {
    const rim = refs.rimLight.current;
    if (!refs.controls.current.interactive || !rim) return;
    rim.position.x += (pointer.x * 2.8 - rim.position.x) * Math.min(delta * 1.2, 1);
    rim.position.y += (pointer.y * 1.8 + 1.2 - rim.position.y) * Math.min(delta * 1.2, 1);
  });

  return (
    <>
      <color attach="background" args={["#030207"]} />
      <fog attach="fog" args={["#05030b", 11, 24]} />
      {/* Hologram Panel Top Key Light */}
      <pointLight ref={refs.rimLight} position={[0, 1.2, 2]} intensity={4.8} distance={8.5} color="#ffd3a0" />
      {/* Optical Core Light */}
      <pointLight ref={refs.beamLight} position={[0, -1.62, 0]} intensity={0} distance={5} color="#7747c9" />
      <StudioLights refs={refs} />

      {/* Procedural studio lighting: gives the metals something to reflect without downloading an HDR. */}
      <Environment resolution={256} frames={1} environmentIntensity={0}>
        <color attach="background" args={["#020106"]} />
        <Lightformer form="rect" intensity={4} color="#8a4dff" position={[-5, 3, -3]} scale={[8, 1.2, 1]} rotation-y={Math.PI / 3} />
        {/* Warm softboxes. Metals only look like gold when they have warm, hard-edged light to reflect. */}
        <Lightformer form="rect" intensity={4.2} color="#fff0da" position={[5, 1.6, 2]} scale={[6, 0.9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#fff3e2" position={[-4.5, 0.6, 4]} scale={[1.1, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#fff6ec" position={[1.6, 2.2, 6]} scale={[7, 0.7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#ffe4c0" position={[-1, -2.2, 5.5]} scale={[7, 0.9, 1]} target={[0, 0, 0]} />
        {/* Thin strips from behind on both sides: they draw the long edge highlights on the black chrome. */}
        <Lightformer form="rect" intensity={5} color="#fff4e6" position={[-6, -0.6, -3]} scale={[0.35, 5, 1]} target={[0, -1, 0]} />
        <Lightformer form="rect" intensity={5} color="#efe6ff" position={[6, -0.4, -2.5]} scale={[0.35, 5, 1]} target={[0, -1, 0]} />
        <Lightformer form="ring" intensity={2.6} color="#8f63ff" position={[0, 6, -1]} scale={4} target={[0, 0, 0]} />
      </Environment>

      <Floor refs={refs} quality={quality} />
      <Projector refs={refs} />
      <HologramPanel refs={refs} />
      <ParticleField refs={refs} />
      <FlashShader refs={refs} />
      <IntroTimeline refs={refs} ready={ready} onComplete={onComplete} />

      {/* Renderer tone mapping is off (Canvas `flat`); it happens once, after bloom, so emissive HDR values survive. */}
      <EffectComposer multisampling={quality.msaa} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.32} luminanceThreshold={1.15} luminanceSmoothing={0.2} radius={0.62} />
        <Vignette offset={0.28} darkness={0.55} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        {/* After tone mapping: MSAA alone cannot smooth edges between very bright and very dark HDR values. */}
        <SMAA />
      </EffectComposer>
    </>
  );
}

const radToDeg = (r: number) => (r * (180 / Math.PI)).toFixed(1);

function DebugOverlay({ refs }: { refs: IntroRefs }) {
  const [, setTick] = useState(0);
  const [manualX, setManualX] = useState(-3.5);
  const [manualY, setManualY] = useState(88);
  const [manualZ, setManualZ] = useState(1.0);
  const [mode, setMode] = useState<"timeline" | "rotationTest">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.has("rotationTest")) return "rotationTest";
    }
    return "timeline";
  });

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => (t + 1) % 1000), 40);
    return () => clearInterval(interval);
  }, []);

  const c = refs.controls.current;
  const t = c.time || 0;
  const dur = c.duration || 7.2;

  const jumpTo = (time: number) => {
    if (c.seekTime) c.seekTime(time);
  };

  const applyManualRotation = (x: number, y: number, z: number) => {
    setManualX(x);
    setManualY(y);
    setManualZ(z);
    if (c.setManualRot) c.setManualRot(x, y, z);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 14,
        left: 14,
        zIndex: 9999,
        background: "rgba(10, 7, 18, 0.92)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(185, 130, 255, 0.4)",
        borderRadius: "10px",
        padding: "14px 16px",
        color: "#f0e6ff",
        fontFamily: "var(--font-geist-mono, monospace)",
        fontSize: "11px",
        lineHeight: "1.5",
        boxShadow: "0 10px 40px rgba(0,0,0,0.8), inset 0 0 20px rgba(160,90,255,0.1)",
        maxWidth: "min(94vw, 420px)",
        pointerEvents: "auto",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px", borderBottom: "1px solid rgba(255,255,255,0.12)", paddingBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: mode === "rotationTest" ? "#38bdf8" : "#a855f7", boxShadow: `0 0 10px ${mode === "rotationTest" ? "#38bdf8" : "#a855f7"}` }} />
          <strong style={{ letterSpacing: "0.08em", color: "#e9d5ff", fontSize: "12px" }}>
            {mode === "rotationTest" ? "DIAGNOSTIC: 3D ROTATION TEST" : "STAGE 4: TIMELINE HUD"}
          </strong>
        </div>
        <button
          type="button"
          onClick={() => {
            if (mode === "timeline") {
              setMode("rotationTest");
              applyManualRotation(manualX, manualY, manualZ);
            } else {
              setMode("timeline");
              jumpTo(3.6);
            }
          }}
          style={{
            fontSize: "9px",
            padding: "3px 8px",
            borderRadius: "4px",
            background: mode === "rotationTest" ? "rgba(56,189,248,0.25)" : "rgba(168,85,247,0.25)",
            border: `1px solid ${mode === "rotationTest" ? "rgba(56,189,248,0.6)" : "rgba(168,85,247,0.6)"}`,
            color: mode === "rotationTest" ? "#7dd3fc" : "#e9d5ff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {mode === "rotationTest" ? "Switch to Timeline" : "Switch to 3D Sliders"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 10px", marginBottom: "10px" }}>
        <span style={{ color: "rgba(230,215,255,0.6)" }}>Active Phase:</span>
        <span style={{ color: "#d8b4fe", textTransform: "uppercase", fontWeight: 600 }}>{c.manualOverride ? "MANUAL 3D TEST" : (c.phase || "VOID")}</span>

        <span style={{ color: "rgba(230,215,255,0.6)" }}>Panel Rot (deg):</span>
        <span>X: {radToDeg(c.panelRotX)}° | Y: <strong style={{ color: Math.abs(parseFloat(radToDeg(c.panelRotY))) >= 85 ? "#38bdf8" : "#f472b6" }}>{radToDeg(c.panelRotY)}°</strong> | Z: {radToDeg(c.panelRotZ)}°</span>

        <span style={{ color: "rgba(230,215,255,0.6)" }}>3D Depth / Bevels:</span>
        <span style={{ color: "#34d399" }}>0.35 units (Front: +0.14, Rear: -0.14)</span>

        <span style={{ color: "rgba(230,215,255,0.6)" }}>Depth Layers:</span>
        <span style={{ color: "rgba(216,180,254,0.85)" }}>Rear (-0.14) → Grid (-0.08) → UI (+0.07) → Text (+0.13) → Globe (+0.26)</span>
      </div>

      {mode === "rotationTest" ? (
        /* Diagnostic Sliders for ?rotationTest */
        <div style={{ marginTop: "10px", paddingTop: "10px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ marginBottom: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
              <span style={{ color: "#7dd3fc", fontWeight: 600 }}>Y Rotation (Turn): {manualY}°</span>
              <span style={{ color: "rgba(255,255,255,0.5)" }}>-180° to +180°</span>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={manualY}
              onChange={(e) => applyManualRotation(manualX, parseFloat(e.target.value), manualZ)}
              style={{ width: "100%", accentColor: "#38bdf8", cursor: "pointer" }}
            />
          </div>

          <div style={{ marginBottom: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
              <span style={{ color: "#f472b6" }}>X Rotation (Pitch): {manualX}°</span>
              <span style={{ color: "rgba(255,255,255,0.5)" }}>-45° to +45°</span>
            </div>
            <input
              type="range"
              min="-45"
              max="45"
              step="0.5"
              value={manualX}
              onChange={(e) => applyManualRotation(parseFloat(e.target.value), manualY, manualZ)}
              style={{ width: "100%", accentColor: "#f472b6", cursor: "pointer" }}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
              <span style={{ color: "#c084fc" }}>Z Rotation (Roll): {manualZ}°</span>
              <span style={{ color: "rgba(255,255,255,0.5)" }}>-45° to +45°</span>
            </div>
            <input
              type="range"
              min="-45"
              max="45"
              step="0.5"
              value={manualZ}
              onChange={(e) => applyManualRotation(manualX, manualY, parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: "#c084fc", cursor: "pointer" }}
            />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            <button type="button" onClick={() => applyManualRotation(-5, -25, 1.5)} style={{ padding: "4px 6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}>
              -25° Form
            </button>
            <button type="button" onClick={() => applyManualRotation(0, 0, 0)} style={{ padding: "4px 6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}>
              0° Flat
            </button>
            <button type="button" onClick={() => applyManualRotation(-3.5, 22, 1.0)} style={{ padding: "4px 6px", background: "rgba(168,85,247,0.3)", border: "1px solid rgba(168,85,247,0.6)", color: "#e9d5ff", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}>
              +22° Hero 3/4
            </button>
            <button type="button" onClick={() => applyManualRotation(4.5, 70, -1.2)} style={{ padding: "4px 6px", background: "rgba(56,189,248,0.2)", border: "1px solid rgba(56,189,248,0.5)", color: "#7dd3fc", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}>
              +70° Turn
            </button>
            <button type="button" onClick={() => applyManualRotation(1.5, 88, -0.5)} style={{ padding: "4px 6px", background: "rgba(56,189,248,0.35)", border: "1px solid rgba(56,189,248,0.8)", color: "#38bdf8", borderRadius: "4px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}>
              +88° Side Hold
            </button>
            <button type="button" onClick={() => applyManualRotation(0, 90, 0)} style={{ padding: "4px 6px", background: "rgba(56,189,248,0.45)", border: "1px solid rgba(56,189,248,0.9)", color: "#fff", borderRadius: "4px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}>
              +90° Edge-On
            </button>
            <button type="button" onClick={() => applyManualRotation(0, 180, 0)} style={{ padding: "4px 6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}>
              +180° Rear
            </button>
          </div>
        </div>
      ) : (
        /* Timeline Scrubber Controls */
        <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
            <span style={{ color: "#c084fc", fontWeight: 600 }}>Timeline Time: {t.toFixed(2)}s / {dur.toFixed(2)}s</span>
            <span style={{ color: "rgba(255,255,255,0.5)" }}>{c.isPlaying ? "Playing" : "Paused"}</span>
          </div>
          <input
            type="range"
            min="0"
            max={dur}
            step="0.02"
            value={t}
            onChange={(e) => jumpTo(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: "#c084fc", cursor: "pointer", marginBottom: "8px" }}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            <button
              type="button"
              onClick={() => c.togglePlay?.()}
              style={{
                padding: "4px 8px",
                background: "rgba(168,85,247,0.3)",
                border: "1px solid rgba(168,85,247,0.6)",
                color: "#fff",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "10px",
              }}
            >
              {c.isPlaying ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => jumpTo(Math.max(0, t - 0.1))}
              style={{ padding: "4px 6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              -0.1s
            </button>
            <button
              type="button"
              onClick={() => jumpTo(Math.min(dur, t + 0.1))}
              style={{ padding: "4px 6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              +0.1s
            </button>
            <button
              type="button"
              onClick={() => jumpTo(2.4)}
              style={{ padding: "4px 6px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.15)", color: "#ddd", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              0° Form
            </button>
            <button
              type="button"
              onClick={() => jumpTo(3.35)}
              style={{ padding: "4px 6px", background: "rgba(56,189,248,0.25)", border: "1px solid rgba(56,189,248,0.5)", color: "#7dd3fc", borderRadius: "4px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}
            >
              60° Side
            </button>
            <button
              type="button"
              onClick={() => jumpTo(4.05)}
              style={{ padding: "4px 6px", background: "rgba(168,85,247,0.25)", border: "1px solid rgba(168,85,247,0.5)", color: "#d8b4fe", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              280° Rear
            </button>
            <button
              type="button"
              onClick={() => jumpTo(5.35)}
              style={{ padding: "4px 6px", background: "rgba(52,211,153,0.25)", border: "1px solid rgba(52,211,153,0.5)", color: "#6ee7b7", borderRadius: "4px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}
            >
              360° Hero
            </button>
            <button
              type="button"
              onClick={() => jumpTo(5.85)}
              style={{ padding: "4px 6px", background: "rgba(244,114,182,0.25)", border: "1px solid rgba(244,114,182,0.5)", color: "#f472b6", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              Destabilize
            </button>
            <button
              type="button"
              onClick={() => jumpTo(6.20)}
              style={{ padding: "4px 6px", background: "rgba(244,114,182,0.35)", border: "1px solid rgba(244,114,182,0.7)", color: "#f472b6", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              Disintegrate
            </button>
            <button
              type="button"
              onClick={() => jumpTo(6.80)}
              style={{ padding: "4px 6px", background: "rgba(168,85,247,0.25)", border: "1px solid rgba(168,85,247,0.5)", color: "#d8b4fe", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              Particle Pass
            </button>
            <button
              type="button"
              onClick={() => jumpTo(7.50)}
              style={{ padding: "4px 6px", background: "rgba(56,189,248,0.25)", border: "1px solid rgba(56,189,248,0.5)", color: "#7dd3fc", borderRadius: "4px", cursor: "pointer", fontSize: "10px" }}
            >
              Reorganize
            </button>
            <button
              type="button"
              onClick={() => jumpTo(8.10)}
              style={{ padding: "4px 6px", background: "rgba(52,211,153,0.35)", border: "1px solid rgba(52,211,153,0.7)", color: "#6ee7b7", borderRadius: "4px", cursor: "pointer", fontSize: "10px", fontWeight: "bold" }}
            >
              Typography
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HologramScene() {
  const [sceneReady, setSceneReady] = useState(false);
  const [introStage, setIntroStage] = useState<"intro" | "transitioning" | "completed">("intro");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const refs = useIntroRefs();

  useEffect(() => {
    if (introStage === "intro") {
      document.body.style.overflow = "hidden";
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [introStage]);

  const handleStartTransition = useCallback(() => {
    if (introStage === "completed" || isTransitioning) return;
    setIsTransitioning(true);
    setIntroStage("transitioning");
    setTimeout(() => {
      setIntroStage("completed");
      setIsTransitioning(false);
    }, 500);
  }, [introStage, isTransitioning]);

  const handleReplay = useCallback(() => {
    setIsTransitioning(true);
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => {
      setIntroStage("intro");
      setIsTransitioning(false);
      if (refs.controls.current.seekTime) {
        refs.controls.current.seekTime(0);
      }
    }, 450);
  }, [refs]);

  const [manualDebug, setManualDebug] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "d" || e.key === "D") {
        setManualDebug((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const urlDebug = typeof window !== "undefined" && Boolean(
    new URLSearchParams(window.location.search).has("debug") ||
    new URLSearchParams(window.location.search).has("t") ||
    new URLSearchParams(window.location.search).has("rotationTest")
  );

  const debugActive = manualDebug || urlDebug;

  return (
    <>
      {/* 3D WebGL Hologram Experience */}
      {introStage !== "completed" && (
        <div
          className={`hologram-experience ${
            introStage === "transitioning" ? "hologram-experience--fading" : ""
          }`}
          aria-label="Dhaneshwaran 3D Hologram Introduction"
        >
          <Canvas
            camera={{ position: [0, HERO_CAMERA_Y, heroCameraZ(false)], fov: CAMERA_FOV, near: 0.05, far: 80 }}
            dpr={[1, 1.5]}
            flat
            gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
            onCreated={() => setSceneReady(true)}
          >
            <SceneContents refs={refs} ready={sceneReady} onComplete={handleStartTransition} />
          </Canvas>

          {debugActive && <DebugOverlay refs={refs} />}

          {!sceneReady && (
            <div className="intro-loading" role="status" aria-live="polite">
              <span className="intro-loading__mark" aria-hidden="true" />
              <span>INITIALIZING SYSTEM...</span>
            </div>
          )}
        </div>
      )}

      {/* Optical Chromatic Transition Overlay & Skip Intro */}
      <TransitionOverlay
        isTransitioning={isTransitioning}
        onSkip={handleStartTransition}
        showSkipButton={introStage === "intro" && sceneReady}
      />

      {/* Full Original Detailed Portfolio Page (Completely visually hidden during intro for a true-black opening, mounted for SEO & accessibility) */}
      <div
        className={
          introStage === "intro"
            ? "opacity-0 pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
            : introStage === "transitioning"
            ? "opacity-80 pointer-events-none scale-100 blur-0 relative z-10 transition-all duration-700 ease-out"
            : "opacity-100 pointer-events-auto relative z-10"
        }
        style={{
          visibility: introStage === "intro" ? "hidden" : "visible",
        }}
        aria-hidden={introStage === "intro"}
      >
        <PortfolioPage onReplayIntro={handleReplay} />
      </div>
    </>
  );
}


