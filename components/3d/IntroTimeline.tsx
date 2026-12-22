"use client";

/* eslint react-hooks/refs: "off", react-hooks/immutability: "off" -- GSAP and R3F animate Three.js handles outside React rendering. */

import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { useEffect, useMemo, useRef } from "react";
import type { PerspectiveCamera } from "three";
import type { IntroRefs } from "@/components/3d/IntroRefs";
import { LIFT } from "@/components/3d/OrbitalRings";
import { CAMERA_FOV, HERO_CAMERA_Y, HERO_LOOK_Y, heroCameraZ } from "@/components/3d/cameraSpec";
import { curve, erosionAt } from "@/components/3d/motionCurves";

type IntroTimelineProps = {
  refs: IntroRefs;
  ready: boolean;
  onComplete: () => void;
};

/**
 * One uninterrupted camera move. It creeps in on the waking machine, cranes up and back as the beam fires, drifts
 * around the turning panel, leans into the particle flight, and settles on the exact framing the page is drawn for.
 */
function cameraPath(mobile: boolean) {
  const hero = heroCameraZ(mobile);
  const open = mobile ? { x: -0.3, y: -0.75, z: 8.6, look: -1.5 } : { x: -1.05, y: -0.72, z: 6.3, look: -1.72 };
  const drift = mobile ? 0.5 : 1;
  const near = mobile ? 9.9 : 9.3;
  return {
    x: curve([[0, open.x], [1.5, open.x * 0.5], [2.8, 0.04 * drift], [3.8, 0.3 * drift], [5.6, -0.16 * drift], [8, 0]]),
    y: curve([[0, open.y], [1.5, open.y + 0.17], [2.8, HERO_CAMERA_Y - 0.02], [3.9, 0.54], [5.6, 0.45], [8, HERO_CAMERA_Y]]),
    z: curve([[0, open.z], [1.25, open.z - 0.16], [2.95, hero], [4.2, near + 0.05], [5.85, near - 0.1], [7.2, hero - 0.7], [8, hero]]),
    look: curve([[0, open.look], [1.3, open.look + 0.04], [2.9, HERO_LOOK_Y]]),
  };
}

/** Panel break-up (0..1), flight (1..2) and convergence (2..3) as one accelerating, then settling, motion. */
const burstPath = curve([[5.85, 0], [6.2, 0.28], [6.5, 0.6], [6.8, 1.02], [7.4, 1.95], [8, 3]]);

/** The studio lights travel slowly around the set, so highlights glide over the chrome even when it stands still. */
const sweepPath = curve([[0, -0.75], [2.4, 0], [5.85, 0.3], [8.5, 0.42]]);

export default function IntroTimeline({ refs, ready, onComplete }: IntroTimelineProps) {
  const { camera, pointer, size } = useThree();
  const isMobile = size.width < 700;
  // The parent recreates this callback as its state changes. Held in a ref so that never restarts the timeline mid-fade.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const path = useMemo(() => cameraPath(isMobile), [isMobile]);

  useFrame((_, delta) => {
    const persCamera = camera as PerspectiveCamera;
    const panel = refs.panel.current;
    const panelShader = refs.panelShader.current;

    // Camera, break-up and light sweep follow continuous curves, read at the timeline's own time so seeking still works.
    if (timelineRef.current && !refs.controls.current.interactive) {
      const at = timelineRef.current.time();
      camera.position.set(path.x(at), path.y(at), path.z(at));
      refs.controls.current.lookY = path.look(at);
      refs.controls.current.sweep = sweepPath(at);
      refs.controls.current.burst = burstPath(at);
      if (panelShader?.uniforms.uDisintegrate) panelShader.uniforms.uDisintegrate.value = erosionAt(refs.controls.current.burst);
    }

    // Handle manual diagnostic override from ?rotationTest
    if (refs.controls.current.manualOverride && panel) {
      if (refs.controls.current.manualRotX !== undefined) panel.rotation.x = (refs.controls.current.manualRotX * Math.PI) / 180;
      if (refs.controls.current.manualRotY !== undefined) panel.rotation.y = (refs.controls.current.manualRotY * Math.PI) / 180;
      if (refs.controls.current.manualRotZ !== undefined) panel.rotation.z = (refs.controls.current.manualRotZ * Math.PI) / 180;
      panel.scale.set(1, 1, 1);
      panel.position.set(0, 0.72, 0);
      if (panelShader) panelShader.uniforms.uPower.value = 1.15;
      refs.controls.current.reveal = 1;
      refs.controls.current.studio = 1;
    }

    // Track live telemetry for debugger
    if (timelineRef.current) {
      const t = timelineRef.current.time();
      refs.controls.current.time = t;
      refs.controls.current.duration = timelineRef.current.duration();
      refs.controls.current.isPlaying = timelineRef.current.isActive();

      // Determine active phase
      if (t < 0.82) refs.controls.current.phase = "void";
      else if (t < 2.00) refs.controls.current.phase = "projector";
      else if (t < 2.40) refs.controls.current.phase = "form";
      else if (t < 5.35) refs.controls.current.phase = "3D-rotation";
      else if (t < 5.85) refs.controls.current.phase = "hero-hold";
      else if (t < 6.20) refs.controls.current.phase = "destabilize";
      else if (t < 6.80) refs.controls.current.phase = "disintegrate";
      else if (t < 7.40) refs.controls.current.phase = "particle-pass";
      else if (t < 8.00) refs.controls.current.phase = "reorganize";
      else if (t < 8.50) refs.controls.current.phase = "typography";
      else refs.controls.current.phase = "handoff";
    }

    if (panel) {
      refs.controls.current.panelRotX = panel.rotation.x;
      refs.controls.current.panelRotY = panel.rotation.y;
      refs.controls.current.panelRotZ = panel.rotation.z;
      refs.controls.current.panelPosX = panel.position.x;
      refs.controls.current.panelPosY = panel.position.y;
      refs.controls.current.panelPosZ = panel.position.z;
    }

    refs.controls.current.camPosX = persCamera.position.x;
    refs.controls.current.camPosY = persCamera.position.y;
    refs.controls.current.camPosZ = persCamera.position.z;
    refs.controls.current.camFov = persCamera.fov;

    // Camera lookAt and subtle pointer follow when interactive
    if (refs.controls.current.interactive) {
      const targetX = pointer.x * 0.13;
      const targetY = HERO_CAMERA_Y + pointer.y * 0.055;
      camera.position.x += (targetX - camera.position.x) * Math.min(delta * 0.7, 1);
      camera.position.y += (targetY - camera.position.y) * Math.min(delta * 0.7, 1);
    }
    camera.lookAt(0, refs.controls.current.lookY, 0);
    // Runs before the rest of the scene, so everything drawn in a frame agrees on the same moment.
  }, -1);

  useEffect(() => {
    if (!ready) return;
    const finish = () => onCompleteRef.current();

    const projector = refs.projector.current;
    const outerRing = refs.outerRing.current;
    const innerRing = refs.innerRing.current;
    const liftOuter = refs.liftOuter.current;
    const liftInner = refs.liftInner.current;
    const energyCore = refs.energyCore.current;
    const beam = refs.beam.current;
    const panel = refs.panel.current;
    const flash = refs.flash.current;
    const ambientMaterial = refs.ambient.current?.material;
    const risingMaterial = refs.rising.current?.material;
    const burstMaterial = refs.burst.current?.material;
    const panelShader = refs.panelShader.current;
    const beamLight = refs.beamLight.current;
    const rimLight = refs.rimLight.current;
    const flashMaterial = refs.flashMaterial.current;
    const persCamera = camera as PerspectiveCamera;

    if (!projector || !outerRing || !innerRing || !liftOuter || !liftInner || !energyCore || !beam || !panel || !flash) {
      finish();
      return;
    }

    const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const timeParam = searchParams?.get("t");
    const isRotationTest = searchParams?.has("rotationTest") ?? false;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      const reducedTimeline = gsap.timeline({ onComplete: finish });
      reducedTimeline.to({}, { duration: 0.55 });
      return () => reducedTimeline.kill();
    }

    const timeline = gsap.timeline({
      onComplete: finish,
      defaults: { overwrite: "auto" },
    });
    timelineRef.current = timeline;

    // Helper to safely tween opacity across standard materials and custom ShaderMaterials
    const setMatOpacity = (target: unknown, val: number, dur: number, ease = "power2.out", atPos?: number) => {
      if (!target) return;
      const sh = target as { uniforms?: { uOpacity?: { value: number } } };
      if (sh.uniforms?.uOpacity) {
        if (atPos !== undefined) timeline.to(sh.uniforms.uOpacity, { value: val, duration: dur, ease }, atPos);
        else timeline.to(sh.uniforms.uOpacity, { value: val, duration: dur, ease });
      } else {
        if (atPos !== undefined) timeline.to(target as object, { opacity: val, duration: dur, ease }, atPos);
        else timeline.to(target as object, { opacity: val, duration: dur, ease });
      }
    };

    // Connect timeline hooks to refs for debug scrubber HUD
    refs.controls.current.seekTime = (time: number) => {
      refs.controls.current.manualOverride = false;
      timeline.pause(time);
    };
    refs.controls.current.togglePlay = () => {
      refs.controls.current.manualOverride = false;
      if (timeline.isActive()) timeline.pause();
      else timeline.play();
    };

    // Diagnostic hook for ?rotationTest
    refs.controls.current.setManualRot = (xDeg: number, yDeg: number, zDeg: number) => {
      refs.controls.current.manualOverride = true;
      refs.controls.current.manualRotX = xDeg;
      refs.controls.current.manualRotY = yDeg;
      refs.controls.current.manualRotZ = zDeg;
      timeline.pause();
    };

    // Initial State (Phase: void)
    refs.controls.current.interactive = false;
    refs.controls.current.burst = 0;
    refs.controls.current.particleSpeed = 1;
    refs.controls.current.swirl = 0;
    refs.controls.current.studio = 0;
    refs.controls.current.power = 0;
    refs.controls.current.reveal = 0;

    // The projector is there from the start, in the dark. Light reveals it.
    timeline.set(projector.scale, { x: 1, y: 1, z: 1 }, 0);
    timeline.set(outerRing.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
    timeline.set(innerRing.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
    timeline.set([liftOuter.rotation, liftInner.rotation], { x: 0 }, 0);
    timeline.set(liftOuter.position, { y: LIFT.outer.docked }, 0);
    timeline.set(liftInner.position, { y: LIFT.inner.docked }, 0);
    timeline.set(energyCore.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
    timeline.set(beam.scale, { x: 1, y: 0.001, z: 1 }, 0);

    // Initial tilted orientation before formation (centered at Y = 0)
    timeline.set(
      panel.scale,
      { x: 0.001, y: 0.001, z: 0.001 },
      0,
    );
    timeline.set(
      panel.position,
      { x: 0, y: 0.6, z: 0 },
      0,
    );
    timeline.set(
      panel.rotation,
      { x: -0.052, y: 0, z: 0 },
      0,
    );

    timeline.set(flash.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
    setMatOpacity(ambientMaterial, 0, 0.01);
    setMatOpacity(risingMaterial, 0, 0.01);
    setMatOpacity(burstMaterial, 0, 0.01);
    if (flashMaterial) gsap.set(flashMaterial.uniforms.uOpacity, { value: 0 });
    if (panelShader) {
      gsap.set(panelShader.uniforms.uPower, { value: 0 });
      if (panelShader.uniforms.uDisintegrate) gsap.set(panelShader.uniforms.uDisintegrate, { value: 0 });
    }
    if (beamLight) gsap.set(beamLight, { intensity: 0 });
    if (rimLight) gsap.set(rimLight, { intensity: 5.5 });
    // Opens close and low on the optics, slightly off-axis (see cameraPath).
    camera.position.set(path.x(0), path.y(0), path.z(0));
    refs.controls.current.lookY = path.look(0);
    persCamera.fov = CAMERA_FOV;
    persCamera.updateProjectionMatrix();

    // =========================================================================
    // 0.0s – 2.0s : PHASE 1 — VOID & PROJECTOR POWER UP (TRUE BLACK OPENING)
    // =========================================================================
    timeline.addLabel("void", 0);
    // Subtle twinkling cosmic stars awaken smoothly in near-black void
    setMatOpacity(ambientMaterial, 0.78, 1.25, "sine.out", 0);
    timeline.to(refs.controls.current, { studio: 1, duration: 1.5, ease: "sine.inOut", overwrite: false }, 0.2);

    timeline.addLabel("projector", 0.82);
    // Light sources ignite from the base inward: plates, collar, deck rings, optics.
    timeline.to(refs.controls.current, { power: 1, duration: 1.35, ease: "sine.inOut", overwrite: false }, 0.7);
    // Deck rings are seated from the start and turn to their stops, one after the other.
    timeline.to(outerRing.scale, { x: 1, y: 1, z: 1, duration: 0.01 }, 0);
    timeline.to(outerRing.rotation, { z: Math.PI * 0.75, duration: 1.35, ease: "power3.inOut" }, 0.95);
    timeline.to(innerRing.scale, { x: 1, y: 1, z: 1, duration: 0.01 }, 0);
    timeline.to(innerRing.rotation, { z: -Math.PI * 0.6, duration: 1.2, ease: "power3.inOut" }, 1.15);
    // The gold optical rings undock one after the other, rise, and only then tilt into alignment.
    timeline.to(liftOuter.position, { y: LIFT.outer.raised, duration: 0.95, ease: "power3.inOut" }, 1.3);
    timeline.to(liftInner.position, { y: LIFT.inner.raised, duration: 0.95, ease: "power3.inOut" }, 1.46);
    timeline.to(liftOuter.rotation, { x: LIFT.outer.tilt, duration: 0.7, ease: "power2.inOut" }, 2.2);
    timeline.to(liftInner.rotation, { x: LIFT.inner.tilt, duration: 0.7, ease: "power2.inOut" }, 2.36);
    timeline.to(energyCore.scale, { x: 1.22, y: 1.22, z: 1.22, duration: 0.42, ease: "power3.out" }, 2.00);
    timeline.to(energyCore.scale, { x: 1, y: 1, z: 1, duration: 0.26, ease: "sine.out" }, 2.42);

    // =========================================================================
    // 2.0s – 2.40s : PHASE 2 — ENERGY BEAM & HOLOGRAM FORMATION
    // =========================================================================
    timeline.addLabel("power", 2.00);
    timeline.to(beam.scale, { y: 1, duration: 0.78, ease: "power2.out" }, 2.00);
    setMatOpacity(risingMaterial, 0.78, 0.48, "sine.out", 2.08);
    if (beamLight) timeline.to(beamLight, { intensity: 12.5, duration: 0.72, ease: "power2.out" }, 2.00);

    timeline.addLabel("form", 2.00);
    // The beam prints the panel: it builds outward from where the light enters, at full size, while rising into place.
    timeline.set(panel.scale, { x: 1, y: 1, z: 1 }, 2.08);
    timeline.to(refs.controls.current, { reveal: 1, duration: 1.0, ease: "sine.inOut", overwrite: false }, 2.12);
    timeline.to(panel.position, { y: 0.72, duration: 0.5, ease: "sine.out" }, 2.08);
    if (panelShader) timeline.to(panelShader.uniforms.uPower, { value: 1.15, duration: 0.85, ease: "power2.out" }, 2.05);

    // =========================================================================
    // 2.40s – 5.35s : PHASE 3 — CINEMATIC 3D ROTATION CHOREOGRAPHY
    // =========================================================================
    timeline.addLabel("rotate", 2.40);

    // One uninterrupted turn: gathers speed to 100 degrees, sweeps quickly past the back, and spends most of
    // its time easing into the hero angle, so the front is readable for nearly the whole move.
    timeline.to(
      panel.rotation,
      {
        y: 1.745, // +100°
        duration: 0.95,
        ease: "power2.in",
      },
      2.60,
    );
    timeline.to(
      panel.rotation,
      {
        y: Math.PI * 2 + 0.384, // 382° (360° + 22° hero settle)
        duration: 1.80, // starts at the speed the first half ends on, so the join is invisible
        ease: "power1.out",
      },
      3.55,
    );

    // Continuous Pitch Undulation (X-Axis) across the revolution:
    timeline.to(panel.rotation, { x: 0.052, duration: 1.00, ease: "sine.inOut" }, 2.40);
    timeline.to(panel.rotation, { x: -0.045, duration: 0.90, ease: "sine.inOut" }, 3.40);
    timeline.to(panel.rotation, { x: -0.058, duration: 1.05, ease: "power2.out" }, 4.30);

    // Subtle Z-Axis Dynamic Cant across revolution:
    timeline.to(panel.rotation, { z: -0.024, duration: 1.30, ease: "sine.inOut" }, 2.40);
    timeline.to(panel.rotation, { z: 0.015, duration: 1.65, ease: "sine.out" }, 3.70);

    // Secondary Floating Translation (Lifts to 0.75 during turn, settles to 0.72)
    timeline.to(
      panel.position,
      {
        y: 0.75,
        z: 0.06,
        x: 0,
        duration: 1.40,
        ease: "power2.out",
      },
      2.40,
    );
    timeline.to(
      panel.position,
      {
        y: 0.72,
        z: 0.02,
        x: 0,
        duration: 1.55,
        ease: "sine.inOut",
      },
      3.80,
    );

    // Surrounding Particle Swirl reaction throughout the turn
    timeline.to(
      refs.controls.current,
      {
        swirl: 1.5,
        overwrite: false,
        duration: 1.40,
        ease: "power2.inOut",
      },
      2.40,
    );
    timeline.to(
      refs.controls.current,
      {
        swirl: 0,
        overwrite: false,
        duration: 1.55,
        ease: "sine.out",
      },
      3.80,
    );

    // Specular rim light sweeps with the rotation to catch all bevels and side rails
    if (rimLight) {
      timeline.to(
        rimLight,
        {
          intensity: 8.5,
          duration: 1.30,
          ease: "power2.out",
        },
        2.50,
      );
      timeline.to(
        rimLight,
        {
          intensity: 5.5,
          duration: 1.55,
          ease: "sine.out",
        },
        3.80,
      );
    }

    // =========================================================================
    // 5.35s – 5.85s : PHASE 4 — 3/4 HERO ANGLE HOLD
    // =========================================================================
    timeline.addLabel("hold", 5.35);
    setMatOpacity(risingMaterial, 0.52, 0.5, "sine.inOut", 5.35);

    // =========================================================================
    // 5.85s – 6.20s : PHASE 5 — DESTABILIZATION & SURFACE JITTER
    // =========================================================================
    timeline.addLabel("destabilize", 5.85);
    // Frame vibration begins; particles detach directly from hologram surfaces
    setMatOpacity(burstMaterial, 0.95, 0.30, "power2.out", 5.85);

    // =========================================================================
    // 6.20s – 6.80s : PHASE 6 — PHYSICAL DISINTEGRATION ACCELERATION
    // =========================================================================
    timeline.addLabel("disintegrate", 6.20);
    // UI elements & glass shred into thousands of luminous particles
    // The panel erodes in place (see uDisintegrate) instead of shrinking away; it is only hidden once nothing is left.
    timeline.set(panel.scale, { x: 0.001, y: 0.001, z: 0.001 }, 6.78);
    // The beam narrows a little and dims out (see BeamVolume); it never closes to a hard line.
    timeline.to(beam.scale, { x: 0.3, z: 0.3, duration: 0.55, ease: "power2.inOut" }, 6.25);
    timeline.set(beam.scale, { y: 0.001 }, 6.82);
    if (beamLight) timeline.to(beamLight, { intensity: 0, duration: 0.45, ease: "power2.out" }, 6.30);

    // =========================================================================
    // 6.80s – 7.40s : PHASE 7 — PARTICLE EXPLOSION & 3D CAMERA FLYTHROUGH
    // =========================================================================
    timeline.addLabel("particle-pass", 6.80);
    // Particles expand rapidly through 3D space as camera flies through

    // Their work done, the gold rings level out and return to the housing, clearing the frame for the typography.
    timeline.to([liftOuter.rotation, liftInner.rotation], { x: 0, duration: 0.4, ease: "power2.inOut" }, 6.6);
    timeline.to(liftInner.position, { y: LIFT.inner.docked, duration: 0.8, ease: "power3.inOut" }, 6.75);
    timeline.to(liftOuter.position, { y: LIFT.outer.docked, duration: 0.8, ease: "power3.inOut" }, 6.88);

    // =========================================================================
    // 7.40s – 8.00s : PHASE 8 — STAGED MAGNETIC CONVERGENCE INTO TYPOGRAPHY
    // =========================================================================
    timeline.addLabel("reorganize", 7.40);
    // Particles magnetically converge: DHANESHWARAN -> FULL STACK DEVELOPER -> Mission

    // =========================================================================
    // 8.00s – 8.50s : PHASE 9 — STABLE HERO TYPOGRAPHY HOLD (0.50s recognizable hold)
    // =========================================================================
    timeline.addLabel("typography", 8.00);
    setMatOpacity(burstMaterial, 1.0, 0.50, "sine.inOut", 8.00);

    // =========================================================================
    // 8.50s – 9.00s : PHASE 10 — REAL DOM TYPOGRAPHY CROSSFADE & PARTICLE DISSOLVE
    // =========================================================================
    timeline.addLabel("handoff", 8.50);
    // The particles now sit exactly on the page's own heading. They hold while the page fades in beneath them.
    setMatOpacity(burstMaterial, 0.9, 0.50, "sine.out", 8.50);
    timeline.to(refs.controls.current, { studio: 0.25, power: 0.2, duration: 0.5, ease: "sine.in", overwrite: false }, 8.50);
    timeline.to(energyCore.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.5, ease: "sine.in" }, 8.50);
    setMatOpacity(ambientMaterial, 0.32, 0.50, "power2.out", 8.50);
    setMatOpacity(risingMaterial, 0, 0.4, "power2.out", 6.35);

    // Auto-setup for ?rotationTest
    if (isRotationTest) {
      refs.controls.current.manualOverride = true;
      refs.controls.current.manualRotX = -3.5;
      refs.controls.current.manualRotY = 88;
      refs.controls.current.manualRotZ = 1.0;
      timeline.pause();
    } else if (timeParam !== null && timeParam !== undefined) {
      const parsedTime = parseFloat(timeParam);
      if (!Number.isNaN(parsedTime)) {
        timeline.pause(Math.max(0, parsedTime));
      }
    }

    return () => {
      timeline.kill();
      gsap.killTweensOf([
        projector.scale,
        outerRing.scale,
        outerRing.rotation,
        innerRing.scale,
        innerRing.rotation,
        liftOuter.position,
        liftOuter.rotation,
        liftInner.position,
        liftInner.rotation,
        energyCore.scale,
        beam.scale,
        panel.scale,
        panel.position,
        panel.rotation,
        flash.scale,
        beamLight,
        rimLight,
      ]);
    };
  }, [camera, path, ready, refs]);

  return null;
}

